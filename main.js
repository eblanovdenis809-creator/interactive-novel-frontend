// Telegram Web App front-end: Interactive Novel
(async function() {
  const STORY_URL = 'story.json';
  const assetsBase = 'assets/';
  let STORY = null;
  let userId = null;
  let currentSceneId = null;
  // Replace with your Render API domain hosting the progress API
  const API_BASE = 'https://interactive-novel-api.onrender.com';

  async function loadStory() {
    const res = await fetch(STORY_URL);
    STORY = await res.json();
  }
  function getScene(id) {
    return STORY?.[id] ?? STORY?.start;
  }
  async function saveProgress(uid, sceneId) {
    if (!uid) return;
    try {
      await fetch(`${API_BASE}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid, scene_id: sceneId })
      });
    } catch (e) {
      console.warn('Failed to save progress', e);
    }
  }
  function renderScene(scene) {
    if (!scene) return;
    const img = document.getElementById('scene-img');
    const text = document.getElementById('scene-text');
    const choices = document.getElementById('choices');
    img.src = assetsBase + (scene.image || 'default.jpg');
    text.textContent = scene.text;
    choices.innerHTML = '';
    if (!scene.choices || scene.choices.length === 0) {
      const end = document.createElement('div');
      end.textContent = 'Конец истории. Нажмите "Начать заново"';
      choices.appendChild(end);
      return;
    }
    scene.choices.forEach(ch => {
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = ch.text;
      btn.addEventListener('click', async () => {
        currentSceneId = ch.id;
        renderScene(getScene(currentSceneId));
        await saveProgress(userId, currentSceneId);
      });
      choices.appendChild(btn);
    });
  }
  // Get user_id from Telegram Web App init data
  try {
    const initData = window?.Telegram?.WebApp?.initDataUnsafe;
    if (initData && initData.user) {
      userId = initData.user.id;
    }
  } catch (e) {
    console.warn('Cannot get Telegram user data', e);
  }
  await loadStory();
  if (userId) {
    try {
      const res = await fetch(`${API_BASE}/progress/${userId}`);
      const data = await res.json();
      currentSceneId = data?.scene_id ?? 'start';
    } catch (e) {
      currentSceneId = 'start';
    }
  } else {
    currentSceneId = 'start';
  }
  renderScene(getScene(currentSceneId));
  document.getElementById('reset').addEventListener('click', () => {
    currentSceneId = 'start';
    renderScene(getScene(currentSceneId));
  });
})();
