const $ = (id) => document.getElementById(id);
const api = window.launcher || {
  getData: async () => ({ gameName: 'Rob Run', world: 'Looty Bay', version: '0.1.0' }),
  getSettings: async () => ({ displayName: 'Player', avatar: '', closeOnPlay: true }),
  setSettings: async (s) => s, pickAvatar: async () => null,
  play: async () => ({ ok: false, error: 'Preview only.' }), minimize() {}, close() {}
};
let settings, data;

function endIntro() {
  const intro = $('intro');
  if (intro.classList.contains('fade')) return;
  intro.classList.add('fade');
  $('app').classList.remove('hidden');
  setTimeout(() => intro.remove(), 650);
}

function renderProfile() {
  const initial = (settings.displayName || '?').trim().charAt(0).toUpperCase();
  for (const [fb, img] of [['avatarFallback', 'avatarImg'], ['avatarFallback2', 'avatarImg2']]) {
    $(fb).textContent = initial;
    $(fb).classList.toggle('hidden', !!settings.avatar);
    $(img).classList.toggle('hidden', !settings.avatar);
    if (settings.avatar) $(img).src = settings.avatar;
  }
  $('who').textContent = settings.displayName;
}

async function init() {
  [data, settings] = await Promise.all([api.getData(), api.getSettings()]);
  $('worldName').textContent = data.world;
  $('gameLine').textContent = data.gameName;
  $('version').textContent = 'v' + data.version;
  $('displayName').value = settings.displayName;
  $('closeOnPlay').checked = settings.closeOnPlay;
  renderProfile();

  const v = $('introVideo');
  v.muted = false; v.volume = 0.8;
  v.addEventListener('ended', () => setTimeout(endIntro, 400));
  v.addEventListener('error', endIntro);
  $('intro').addEventListener('click', endIntro);
  v.play().catch(() => { v.muted = true; v.play().catch(endIntro); });
}

$('playBtn').onclick = async () => {
  $('error').textContent = '';
  $('playBtn').textContent = 'Entering...';
  const r = await api.play();
  if (!r.ok) { $('error').textContent = r.error; $('playBtn').textContent = 'Play'; }
};
const openSettings = () => $('settings').classList.remove('hidden');
$('settingsBtn').onclick = openSettings;
$('avatarBtn').onclick = openSettings;
$('closeSettings').onclick = () => $('settings').classList.add('hidden');
$('pickAvatar').onclick = async () => {
  $('settingsErr').textContent = '';
  const r = await api.pickAvatar();
  if (!r) return;
  if (r.error) { $('settingsErr').textContent = r.error; return; }
  settings = r; renderProfile();
};
$('displayName').oninput = async (e) => {
  const name = e.target.value.trim() || 'Player';
  settings = await api.setSettings({ displayName: name }); renderProfile();
};
$('closeOnPlay').onchange = async (e) => { settings = await api.setSettings({ closeOnPlay: e.target.checked }); };
$('minBtn').onclick = () => api.minimize();
$('closeBtn').onclick = () => api.close();

init();
