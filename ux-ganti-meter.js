// ==========================================
// MODUL UX & NAVIGASI: GANTI METER
// ==========================================

function initUXGantiMeter() {
  const wrapper = document.getElementById('menu-ganti-meter-wrapper');
  wrapper.innerHTML = `
    <div>
      <div onclick="toggleGanmet()" class="nav-item p-3 rounded-lg flex justify-between items-center">
        <span>⚡ GANTI METER</span>
        <span id="ganmet-arrow" class="text-xs">▶</span>
      </div>
      <div id="submenu-ganmet" class="hidden pl-6 mt-1 space-y-1 text-xs">
        <div id="nav-har-sbl" onclick="showMenu('har-sbl')" class="nav-item p-2 rounded">• DATA HAR SBL TE BKT</div>
        <div id="nav-ganmet-pasca" onclick="showMenu('ganmet-pasca')" class="nav-item p-2 rounded">• GANMET PASCA</div>
        <div id="nav-ganmet-pra" onclick="showMenu('ganmet-pra')" class="nav-item p-2 rounded">• GANMET PRA</div>
        <div id="nav-ganmet-tidak-mau" onclick="showMenu('ganmet-tidak-mau')" class="nav-item p-2 rounded">• GANMET TIDAK MAU</div>
        <div id="nav-anev-target-ganmet" onclick="showMenu('anev-target-ganmet')" class="nav-item p-2 rounded">• ANEV TARGET GANMET</div>
      </div>
    </div>
  `;
}

function toggleGanmet() {
  const sub = document.getElementById('submenu-ganmet');
  const arrow = document.getElementById('ganmet-arrow');
  sub.classList.toggle('hidden');
  arrow.innerText = sub.classList.contains('hidden') ? '▶' : '▼';
}

function setActiveGanmetSubmenu(id) {
  ['har-sbl', 'ganmet-pasca', 'ganmet-pra', 'ganmet-tidak-mau', 'anev-target-ganmet'].forEach(item => {
    const el = document.getElementById('nav-' + item);
    if (!el) return;
    if (item === id) el.classList.add('text-cyan-300');
    else el.classList.remove('text-cyan-300');
  });
}

initUXGantiMeter();
