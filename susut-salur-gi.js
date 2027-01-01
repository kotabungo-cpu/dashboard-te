// ==========================================
// MODUL KHUSUS: SUSUT - SALUR GI
// ==========================================

let salurGIData = [];

function initSalurGI() {
  const el = document.getElementById('sec-salur-gi');
  el.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 class="text-xl font-bold font-hud text-cyan-300">SALUR GI</h2>
          <p class="text-xs text-slate-400">Update data monitoring harian kWh Meter GI menggunakan template Excel (.xlsx)</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <label class="cursor-pointer bg-emerald-600/80 hover:bg-emerald-500 px-4 py-2 rounded-lg text-xs font-medium">
            📤 Upload Template Excel
            <input type="file" accept=".xlsx,.xls" class="hidden" onchange="handleSalurGIUpload(event)" />
          </label>
          <button onclick="downloadSalurGITemplate()" class="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-xs font-medium">
            ⬇️ Download Template
          </button>
          <button onclick="loadSalurGI()" class="bg-cyan-900/70 border border-cyan-500/40 px-4 py-2 rounded-lg text-xs font-medium">
            🔄 Refresh
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL BARIS DATA</p>
          <p id="gi-kpi-count" class="text-2xl font-bold font-hud text-cyan-300 mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL KWH TERIMA</p>
          <p id="gi-kpi-terima" class="text-2xl font-bold font-hud text-emerald-300 mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL KWH KIRIM</p>
          <p id="gi-kpi-kirim" class="text-2xl font-bold font-hud text-amber-300 mt-1">0</p>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="p-4 border-b border-cyan-500/20 flex justify-between items-center">
          <input id="gi-search" oninput="renderSalurGI()" placeholder="Cari periode / GI / penyulang..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-xs w-64">
          <span id="gi-status" class="text-xs text-slate-400">Memuat data...</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900/80 text-cyan-200 uppercase">
              <tr>
                <th class="p-3">PERIODE</th>
                <th class="p-3">TANGGAL</th>
                <th class="p-3">GI / PENYULANG</th>
                <th class="p-3 text-right">KWH TERIMA</th>
                <th class="p-3 text-right">KWH KIRIM</th>
                <th class="p-3">KETERANGAN</th>
              </tr>
            </thead>
            <tbody id="gi-tbody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
  loadSalurGI();
}

function downloadSalurGITemplate() {
  const ws = XLSX.utils.json_to_sheet([
    { PERIODE: '2027-01', TANGGAL: '2027-01-01', GI_PENYULANG: 'GI MUARA BUNGO - P1', KWH_TERIMA: 12500, KWH_KIRIM: 3200, KETERANGAN: 'Normal' }
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'SALUR GI');
  XLSX.writeFile(wb, 'TEMPLATE_SALUR_GI.xlsx');
}

async function handleSalurGIUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  document.getElementById('gi-status').innerText = 'Membaca file Excel...';
  const data = await file.arrayBuffer();
  const wb = XLSX.read(data);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws);

  const payload = rows.map(r => ({
    periode: String(r.PERIODE || r.periode || '2027-01'),
    tanggal: String(r.TANGGAL || r.tanggal || ''),
    gi_penyulang: String(r.GI_PENYULANG || r['GI / PENYULANG'] || r.gi_penyulang || ''),
    kwh_terima: parseFloat(r.KWH_TERIMA || r.kwh_terima || 0) || 0,
    kwh_kirim: parseFloat(r.KWH_KIRIM || r.kwh_kirim || 0) || 0,
    keterangan: String(r.KETERANGAN || r.keterangan || '')
  })).filter(x => x.gi_penyulang);

  if (!payload.length) return alert('Format header Excel tidak cocok. Gunakan tombol Download Template terlebih dahulu.');
  const { error } = await db.from('susut_salur_gi').insert(payload);
  if (error) return alert('Gagal upload ke Supabase: ' + error.message);
  alert(`Berhasil upload ${payload.length} baris ke SALUR GI!`);
  e.target.value = '';
  loadSalurGI();
}

async function loadSalurGI() {
  const status = document.getElementById('gi-status');
  status.innerText = 'Memuat data...';
  const { data, error } = await db.from('susut_salur_gi').select('*').order('id', { ascending: false });
  if (error) { status.innerText = 'Error: ' + error.message; return; }
  salurGIData = data || [];
  renderSalurGI();
}

function renderSalurGI() {
  const q = (document.getElementById('gi-search').value || '').toLowerCase();
  const filtered = salurGIData.filter(r =>
    (r.periode || '').toLowerCase().includes(q) ||
    (r.gi_penyulang || '').toLowerCase().includes(q)
  );
  const sumTerima = salurGIData.reduce((a, b) => a + Number(b.kwh_terima || 0), 0);
  const sumKirim = salurGIData.reduce((a, b) => a + Number(b.kwh_kirim || 0), 0);
  document.getElementById('gi-kpi-count').innerText = salurGIData.length;
  document.getElementById('gi-kpi-terima').innerText = sumTerima.toLocaleString('id-ID');
  document.getElementById('gi-kpi-kirim').innerText = sumKirim.toLocaleString('id-ID');

  document.getElementById('gi-tbody').innerHTML = filtered.map(r => `
    <tr class="hover:bg-cyan-950/30">
      <td class="p-3">${r.periode}</td>
      <td class="p-3">${r.tanggal}</td>
      <td class="p-3 font-medium text-cyan-200">${r.gi_penyulang}</td>
      <td class="p-3 text-right font-mono">${Number(r.kwh_terima || 0).toLocaleString('id-ID')}</td>
      <td class="p-3 text-right font-mono">${Number(r.kwh_kirim || 0).toLocaleString('id-ID')}</td>
      <td class="p-3 text-slate-400">${r.keterangan || '-'}</td>
    </tr>
  `).join('');
  document.getElementById('gi-status').innerText = `Menampilkan ${filtered.length} dari ${salurGIData.length} baris`;
}

initSalurGI();
