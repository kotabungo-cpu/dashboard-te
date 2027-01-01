// ==========================================
// MODUL UX & NAVIGASI: MATERIAL TE
// ==========================================

function initUXMaterialTE() {
  const wrapper = document.getElementById('menu-material-te-wrapper');
  wrapper.innerHTML = `
    <div id="nav-material-te" onclick="showMenu('material-te')" class="nav-item p-3 rounded-lg">
      📦 MATERIAL TE
    </div>
  `;
}

function setActiveMaterialMenu(id) {
  const el = document.getElementById('nav-material-te');
  if (!el) return;
  if (id === 'material-te') el.classList.add('nav-active');
  else el.classList.remove('nav-active');
}

initUXMaterialTE();
