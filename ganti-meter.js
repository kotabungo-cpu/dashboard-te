// ==========================================
// MODUL LOGIKA & DATA: GANTI METER
// ==========================================

const ganmetConfigs = [
  {
    secId: 'sec-har-sbl',
    table: 'data_har_sbl_te_bkt',
    title: 'DATA HAR SBL TE BKT',
    desc: 'Monitoring pelanggan gangguan & kWh siaga terpasang',
    cols: [
      { key: 'waktu', label: 'WAKTU' },
      { key: 'id_pelanggan', label: 'ID PEL' },
      { key: 'no_meter', label: 'NO METER' },
      { key: 'nama', label: 'NAMA' },
      { key: 'tarif', label: 'TARIF' },
      { key: 'daya', label: 'DAYA' },
      { key: 'keterangan_kasus', label: 'KETERANGAN KASUS' },
      { key: 'proses_ganti', label: 'PROSES GANTI' },
      { key: 'durasi_rusak', label: 'DURASI' },
      { key: 'petugas', label: 'PETUGAS' }
    ]
  },
  {
    secId: 'sec-ganmet-pasca',
    table: 'ganmet_pasca',
    title: 'GANMET PASCA',
    desc: 'Realisasi ganti meter Pascabayar',
    cols: [
      { key: 'waktu', label: 'WAKTU' },
      { key: 'id_pel', label: 'ID PEL' },
      { key: 'nama', label: 'NAMA' },
      { key: 'tarif', label: 'TARIF' },
      { key: 'daya', label: 'DAYA' },
      { key: 'stand_bongkar', label: 'STAND BONGKAR' },
      { key: 'nomor_meter', label: 'NO METER BARU' },
      { key: 'merk_kwh_baru', label: 'MERK' },
      { key: 'pelanggaran_sbl', label: 'PELANGGARAN/SBL' },
      { key: 'petugas', label: 'PETUGAS' }
    ]
  },
  {
    secId: 'sec-ganmet-pra',
    table: 'ganmet_pra',
    title: 'GANMET PRA',
    desc: 'Realisasi ganti meter Prabayar',
    cols: [
      { key: 'waktu', label: 'WAKTU' },
      { key: 'id_pel', label: 'ID PEL' },
      { key: 'nama', label: 'NAMA' },
      { key: 'tarif', label: 'TARIF' },
      { key: 'daya', label: 'DAYA' },
      { key: 'tegangan_41', label: '41 (V)' },
      { key: 'arus_phasa_44', label: '44 (A)' },
      { key: 'temper_08', label: '08 (TMP)' },
      { key: 'pulsa_37', label: '37 (PLS)' },
      { key: 'petugas', label: 'PETUGAS' }
    ]
  },
  {
    secId: 'sec-ganmet-tidak-mau',
    table: 'ganmet_tidak_mau',
    title: 'GANMET TIDAK MAU',
    desc: 'Pelanggan tidak bersedia ganti meter / kendala lokasi',
    cols: [
      { key: 'waktu', label: 'WAKTU' },
      { key: 'pasca_pra', label: 'PASCA/PRA' },
      { key: 'id_pel', label: 'ID PEL' },
      { key: 'nama', label: 'NAMA' },
      { key: 'tarif', label: 'TARIF' },
      { key: 'daya', label: 'DAYA' },
      { key: 'keterangan', label: 'KETERANGAN' },
      { key: 'petugas', label: 'PETUGAS' }
    ]
  }
];

let ganmetCache = {};

function initGantiMeterModules() {
  ganmetConfigs.forEach(cfg => {
    const el = document.getElementById(cfg.secId);
    if (!el) return;
    el.innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 class="text-2xl font-bold">${cfg.title}</h2>
            <p class="text-sm text-slate-400">${cfg.desc}</p>
          </div>
          <button onclick="loadGanmetTable('${cfg.table}')" class="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-medium">🔄 Refresh</button>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="card p-4">
            <p class="text-xs text-slate-400">TOTAL DATA</p>
            <p id="kpi-total-${cfg.table}" class="text-2xl font-bold mt-1">0</p>
          </div>
        </div>

        <div class="card overflow-hidden">
          <div class="p-4 border-b border-slate-800 flex justify-between items-center">
            <input id="search-${cfg.table}" oninput="renderGanmetTable('${cfg.table}')" type="text" placeholder="Cari ID PEL / Nama / Petugas..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-sm w-64">
            <span id="status-${cfg.table}" class="text-xs text-slate-400">Memuat...</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left whitespace-nowrap">
              <thead class="bg-slate-900 text-slate-300 uppercase">
                <tr>${cfg.cols.map(c => `<th class="p-3">${c.label}</th>`).join('')}</tr>
              </thead>
              <tbody id="tbody-${cfg.table}" class="divide-y divide-slate-800"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    loadGanmetTable(cfg.table);
  });
}

async function loadGanmetTable(tableName) {
  const statusEl = document.getElementById('status-' + tableName);
  statusEl.innerText = 'Memuat data dari Supabase...';
  const { data, error } = await db.from(tableName).select('*').order('id', { ascending: false });
  if (error) {
    statusEl.innerText = 'Gagal memuat: ' + error.message;
    return;
  }
  ganmetCache[tableName] = data || [];
  renderGanmetTable(tableName);
}

function renderGanmetTable(tableName) {
  const cfg = ganmetConfigs.find(c => c.table === tableName);
  const rows = ganmetCache[tableName] || [];
  const q = (document.getElementById('search-' + tableName).value || '').toLowerCase();

  const filtered = rows.filter(r =>
    Object.values(r).some(v => String(v || '').toLowerCase().includes(q))
  );

  document.getElementById('kpi-total-' + tableName).innerText = rows.length;
  document.getElementById('tbody-' + tableName).innerHTML = filtered.map(r => `
    <tr class="hover:bg-slate-800/50">
      ${cfg.cols.map(c => `<td class="p-3">${r[c.key] || '-'}</td>`).join('')}
    </tr>
  `).join('');
  document.getElementById('status-' + tableName).innerText = `Menampilkan ${filtered.length} dari ${rows.length} baris`;
}

initGantiMeterModules();
