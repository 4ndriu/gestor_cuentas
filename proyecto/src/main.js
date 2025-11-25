const passwords = [];
const list = document.getElementById('list');
let unlocked = false;

function generateMasterKey() {
  const existing = sessionStorage.getItem('masterKey');
  if (existing) return existing;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let k = '';
  for (let i = 0; i < 8; i++) k += chars.charAt(Math.floor(Math.random() * chars.length));
  sessionStorage.setItem('masterKey', k);
  return k;
}

const masterKey = generateMasterKey();
const masterText = document.getElementById('masterKeyText');
masterText.innerText = masterKey;

document.getElementById('copyMasterBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(masterKey);
    alert('Clave copiada al portapapeles');
  } catch (e) {
    alert('No se pudo copiar. Copia manualmente: ' + masterKey);
  }
});

document.getElementById('unlockBtn').addEventListener('click', () => {
  const val = document.getElementById('unlockInput').value.trim();
  if (val === masterKey) {
    unlocked = true;
    sessionStorage.setItem('unlocked', '1');
    renderList();
    alert('Gestor desbloqueado — ya puedes ver las contraseñas');
    document.getElementById('unlockInput').value = '';
  } else {
    alert('Clave incorrecta');
  }
});

document.getElementById('lockBtn').addEventListener('click', () => {
  unlocked = false;
  sessionStorage.removeItem('unlocked');
  renderList();
  alert('Gestor bloqueado');
});

if (sessionStorage.getItem('unlocked') === '1') unlocked = true;

function addPassword() {
  const site = document.getElementById('site').value.trim();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!site || !username || !password) {
    alert('Por favor completa todos los campos');
    return;
  }

  passwords.push({ site, username, password, visible: false });
  renderList();
  document.getElementById('site').value = '';
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}

function renderList() {
  list.innerHTML = '';
  passwords.forEach((item, i) => {
    const div = document.createElement('div');
    div.classList.add('password-item');

    const display = unlocked ? (item.visible ? item.password : '••••••••') : '••••••••';

    div.innerHTML = `
      <div style="flex:1; text-align:left;">
        <div style="font-weight:bold; color:#3b82f6;">${item.site}</div>
        <div class="muted">${item.username}</div>
        <div id="pass-${i}" style="margin-top:6px;">${display}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <button class="btn-small" onclick="toggleVisibility(${i})">👁️</button>
        <button class="btn-small btn-copy" onclick="copyPassword(${i})">📋</button>
      </div>`;

    list.appendChild(div);
  });
}

function toggleVisibility(index) {
  if (!unlocked) {
    alert('Debes desbloquear con la clave maestra');
    return;
  }
  passwords[index].visible = !passwords[index].visible;
  renderList();
}

function copyPassword(index) {
  if (!unlocked) {
    alert('Debes desbloquear con la clave maestra');
    return;
  }
  const txt = passwords[index].password;
  navigator.clipboard.writeText(txt).then(() => {
    alert('Contraseña copiada');
  }).catch(() => alert('No se pudo copiar'));
}

renderList();
