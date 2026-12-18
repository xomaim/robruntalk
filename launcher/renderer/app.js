const $ = (id) => document.getElementById(id);
const api = window.launcher || {
  getData: async () => ({ gameName: 'Rob Run', launcherName: 'bloom', version: '0.1.0' }),
  getSettings: async () => ({ displayName: 'Player', avatar: '', closeOnPlay: true, windowMode: 'fullscreen', resolution: 'native', directx: 'auto' }),
  setSettings: async (s) => s, pickAvatar: async () => null,
  play: async () => ({ ok: false, error: 'Preview only.' }), minimize() {}, maximize() {}, close() {}
};
let settings, data;

function endIntro() {
  const intro = $('intro');
  if (intro.classList.contains('fade')) return;
  intro.classList.add('fade');
  $('app').classList.remove('hidden');
  setTimeout(() => intro.remove(), 350);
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
  $('title').textContent = data.launcherName || 'bloom';
  $('gameLine').textContent = data.gameName;
  $('version').textContent = 'v' + data.version;
  $('displayName').value = settings.displayName;
  $('closeOnPlay').checked = settings.closeOnPlay;
  for (const k of ['windowMode', 'resolution', 'directx']) $(k).value = settings[k];
  renderProfile();

  const v = $('introVideo');
  v.muted = false; v.volume = 0.8; v.playbackRate = 2;
  v.addEventListener('ended', endIntro);
  v.addEventListener('error', endIntro);
  $('intro').addEventListener('click', endIntro);
  v.play().catch(() => { v.muted = true; v.play().catch(endIntro); });
}

const showSettings = (on) => $('views').classList.toggle('settings', on);

$('playBtn').onclick = async () => {
  $('error').textContent = '';
  $('playBtn').textContent = 'Starting...';
  const r = await api.play();
  if (!r.ok) { $('error').textContent = r.error; $('playBtn').textContent = 'Play'; }
};
$('settingsBtn').onclick = () => showSettings(true);
$('avatarBtn').onclick = () => showSettings(true);
$('backBtn').onclick = () => showSettings(false);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showSettings(false); });
$('pickAvatar').onclick = async () => {
  $('settingsErr').textContent = '';
  const r = await api.pickAvatar();
  if (!r) return;
  if (r.error) { $('settingsErr').textContent = r.error; return; }
  settings = r; renderProfile();
};
$('displayName').oninput = async (e) => {
  settings = await api.setSettings({ displayName: e.target.value.trim() || 'Player' }); renderProfile();
};
$('closeOnPlay').onchange = async (e) => { settings = await api.setSettings({ closeOnPlay: e.target.checked }); };
for (const k of ['windowMode', 'resolution', 'directx']) $(k).onchange = async (e) => { settings = await api.setSettings({ [k]: e.target.value }); };
$('minBtn').onclick = () => api.minimize();
$('maxBtn').onclick = () => api.maximize();
$('closeBtn').onclick = () => api.close();

init();
