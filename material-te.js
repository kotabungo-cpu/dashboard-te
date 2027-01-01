// ==========================================
// MODUL LOGIKA & DATA: MATERIAL TE
// ==========================================

let materialData = [];

function initMaterialTE() {
  const el = document.getElementById('sec-material-te');
  el.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-bold">MATERIAL TE</h2>
          <p class="text-sm text-slate-400">Monitoring keluar-masuk kWh meter, barcode, dan pemakaian lapangan</p>
        </div>
        <div class="flex gap-2">
          <button onclick="materialLoadData()" class="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-medium">🔄 Refresh</button>
          <button onclick="materialOpenModal()" class="bg-sky-600 hover:bg-sky-500 px-4 py-2 rounded-lg text-sm font-medium">➕ Input Material</button>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL MATERIAL</p>
          <p id="mat-kpi-total" class="text-2xl font-bold mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">PASCABAYAR / PRABAYAR</p>
          <p class="text-sm mt-2">Pasca: <span id="mat-kpi-pasca" class="font-bold text-sky-400">0</span> | Pra: <span id="mat-kpi-pra" class="font-bold text-indigo-400">0</span></p>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="p-4 border-b border-slate-800 flex justify-between items-center">
          <input id="mat-searchBox" oninput="materialRenderTable()" type="text" placeholder="Cari No Meter / Barcode / KAJA..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-sm w-64">
          <span id="mat-statusText" class="text-xs text-slate-400">Memuat...</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900 text-slate-300 uppercase">
              <tr>
                <th class="p-3">TANGGAL</th>
                <th class="p-3">JENIS KWH</th>
                <th class="p-3">NO METER</th>
                <th class="p-3">SCAN BARCODE</th>
                <th class="p-3">KAJA</th>
                <th class="p-3">PETUGAS</th>
                <th class="p-3">ID PEL DIGANTI</th>
              </tr>
            </thead>
            <tbody id="mat-tableBody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL INPUT MATERIAL TE -->
    <div id="mat-modal" class="hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="card w-full max-w-lg p-6">
        <h3 class="text-lg font-bold mb-4">Input MATERIAL TE</h3>
        <form onsubmit="materialSave(event)" class="grid grid-cols-1 gap-3 text-sm">
          <input name="tanggal" type="date" class="bg-slate-900 border border-slate-700 p-2 rounded" required>
          <select name="jenis_kwh" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="PASCABAYAR">PASCABAYAR</option>
            <option value="PRABAYAR">PRABAYAR</option>
          </select>
          <input name="no_meter" placeholder="No Meter" class="bg-slate-900 border border-slate-700 p-2 rounded" required>
          <input name="scan_barcode" placeholder="Scan Barcode" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="kaja" placeholder="KAJA (cth: TEAM HARMET)" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="petugas" placeholder="Petugas" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="id_pel_diganti" placeholder="ID PEL / No Meter yg Diganti" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <div class="flex justify-end gap-2 mt-4">
            <button type="button" onclick="materialCloseModal()" class="px-4 py-2 rounded bg-slate-700">Batal</button>
            <button type="submit" class="px-4 py-2 rounded bg-sky-600 font-medium">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  materialLoadData();
}

function materialOpenModal() { document.getElementById('mat-modal').classList.remove('hidden'); }
function materialCloseModal() { document.getElementById('mat-modal').classList.add('hidden'); }

async function materialLoadData() {
  document.getElementById('mat-statusText').innerText = 'Memuat data dari Supabase...';
  const { data, error } = await db.from('material_te').select('*').order('id', { ascending: false });
  if (error) {
    document.getElementById('mat-statusText').innerText = 'Gagal memuat: ' + error.message;
    return;
  }
  materialData = data || [];
  materialRenderTable();
}

function materialRenderTable() {
  const q = document.getElementById('mat-searchBox').value.toLowerCase();
  const filtered = materialData.filter(r =>
    (r.no_meter || '').toLowerCase().includes(q) ||
    (r.scan_barcode || '').toLowerCase().includes(q) ||
    (r.kaja || '').toLowerCase().includes(q) ||
    (r.petugas || '').toLowerCase().includes(q)
  );

  document.getElementById('mat-kpi-total').innerText = materialData.length;
  document.getElementById('mat-kpi-pasca').innerText = materialData.filter(r => (r.jenis_kwh || '').toUpperCase().includes('PASCA')).length;
  document.getElementById('mat-kpi-pra').innerText = materialData.filter(r => (r.jenis_kwh || '').toUpperCase().includes('PRA')).length;

  document.getElementById('mat-tableBody').innerHTML = filtered.map(r => `
    <tr class="hover:bg-slate-800/50">
      <td class="p-3">${r.tanggal || '-'}</td>
      <td class="p-3">${r.jenis_kwh || '-'}</td>
      <td class="p-3 font-mono text-sky-300">${r.no_meter || '-'}</td>
      <td class="p-3">${r.scan_barcode || '-'}</td>
      <td class="p-3">${r.kaja || '-'}</td>
      <td class="p-3">${r.petugas || '-'}</td>
      <td class="p-3">${r.id_pel_diganti || '-'}</td>
    </tr>
  `).join('');
  document.getElementById('mat-statusText').innerText = `Menampilkan ${filtered.length} dari ${materialData.length} baris`;
}

async function materialSave(e) {
  e.preventDefault();
  const row = Object.fromEntries(new FormData(e.target).entries());
  row.sumber_data = 'MANUAL';
  const { error } = await db.from('material_te').insert([row]);
  if (error) return alert('Error: ' + error.message);
  materialCloseModal();
  e.target.reset();
  materialLoadData();
}

initMaterialTE();
