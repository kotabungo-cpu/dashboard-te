// ==========================================
// MODUL UX & NAVIGASI KHUSUS: P2TL
// ==========================================

function initUXP2TL() {
  const wrapper = document.getElementById('menu-p2tl-wrapper');
  wrapper.innerHTML = `
    <div>
      <div onclick="toggleP2TL()" class="nav-item nav-active p-3 rounded-lg flex justify-between items-center">
        <span>🔍 P2TL</span>
        <span id="p2tl-arrow" class="text-xs">▼</span>
      </div>
      <div id="submenu-p2tl" class="pl-6 mt-1 space-y-1">
        <div id="nav-progres-p2tl" onclick="showMenu('progres-p2tl')" class="nav-item p-2 rounded text-sky-400">• PROGRES P2TL</div>
        <div id="nav-progres-surat" onclick="showMenu('progres-surat')" class="nav-item p-2 rounded">• PROGRES SURAT</div>
        <div id="nav-anev-target" onclick="showMenu('anev-target')" class="nav-item p-2 rounded">• ANEV TARGET</div>
      </div>
    </div>
  `;
}

function toggleP2TL() {
  const sub = document.getElementById('submenu-p2tl');
  const arrow = document.getElementById('p2tl-arrow');
  sub.classList.toggle('hidden');
  arrow.innerText = sub.classList.contains('hidden') ? '▶' : '▼';
}

function setActiveP2TLSubmenu(id) {
  ['progres-p2tl', 'progres-surat', 'anev-target'].forEach(item => {
    const el = document.getElementById('nav-' + item);
    if (!el) return;
    if (item === id) {
      el.classList.add('text-sky-400');
    } else {
      el.classList.remove('text-sky-400');
    }
  });
}

initUXP2TL();
