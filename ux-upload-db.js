// ==========================================
// MODUL UX & NAVIGASI: UPLOAD DATABASE
// ==========================================

function initUXUploadDB() {
  const wrapper = document.getElementById('menu-upload-db-wrapper');
  wrapper.innerHTML = `
    <div>
      <div onclick="toggleUploadDB()" class="nav-item p-3 rounded-lg flex justify-between items-center">
        <span>📤 UPLOAD DATABASE</span>
        <span id="upload-db-arrow" class="text-xs">▶</span>
      </div>
      <div id="submenu-upload-db" class="hidden pl-6 mt-1 space-y-1 text-xs">
        <div id="nav-upload-dil" onclick="showMenu('upload-dil')" class="nav-item p-2 rounded">• TEMPLATE DIL</div>
        <div id="nav-upload-309-lpb" onclick="showMenu('upload-309-lpb')" class="nav-item p-2 rounded">• TEMPLATE 309 LAP 1 LPB</div>
        <div id="nav-upload-309-pasca" onclick="showMenu('upload-309-pasca')" class="nav-item p-2 rounded">• TEMPLATE 309 LAP 1 PASCA</div>
        <div id="nav-upload-309-total" onclick="showMenu('upload-309-total')" class="nav-item p-2 rounded">• TEMPLATE 309 LAP TOTAL</div>
      </div>
    </div>
  `;
}

function toggleUploadDB() {
  const sub = document.getElementById('submenu-upload-db');
  const arrow = document.getElementById('upload-db-arrow');
  sub.classList.toggle('hidden');
  arrow.innerText = sub.classList.contains('hidden') ? '▶' : '▼';
}

function setActiveUploadDbSubmenu(id) {
  ['upload-dil', 'upload-309-lpb', 'upload-309-pasca', 'upload-309-total'].forEach(item => {
    const el = document.getElementById('nav-' + item);
    if (!el) return;
    if (item === id) el.classList.add('text-cyan-300');
    else el.classList.remove('text-cyan-300');
  });
}

initUXUploadDB();
