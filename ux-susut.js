// ==========================================
// MODUL UX & NAVIGASI: SUSUT
// ==========================================

function initUXSusut() {
  const wrapper = document.getElementById('menu-susut-wrapper');
  wrapper.innerHTML = `
    <div>
      <div onclick="toggleSusutMenu()" class="nav-item p-3 rounded-lg flex justify-between items-center">
        <span>📉 SUSUT</span>
        <span id="susut-arrow" class="text-xs">▶</span>
      </div>
      <div id="submenu-susut" class="hidden pl-6 mt-1 space-y-1 text-xs">
        <div id="nav-salur-gi" onclick="showMenu('salur-gi')" class="nav-item p-2 rounded">• SALUR GI</div>
        <div id="nav-simpel-s" onclick="showMenu('simpel-s')" class="nav-item p-2 rounded">• SIMPEL-S</div>
        <div id="nav-dokter-susut" onclick="showMenu('dokter-susut')" class="nav-item p-2 rounded">• DOKTER SUSUT</div>
      </div>
    </div>
  `;
}

function toggleSusutMenu() {
  const sub = document.getElementById('submenu-susut');
  const arrow = document.getElementById('susut-arrow');
  sub.classList.toggle('hidden');
  arrow.innerText = sub.classList.contains('hidden') ? '▶' : '▼';
}

function setActiveSusutSubmenu(id) {
  ['salur-gi', 'simpel-s', 'dokter-susut'].forEach(item => {
    const el = document.getElementById('nav-' + item);
    if (!el) return;
    if (item === id) el.classList.add('text-cyan-300');
    else el.classList.remove('text-cyan-300');
  });
}

initUXSusut();
