// ==========================================
// MODUL LOGIKA & DATA: UPLOAD DATABASE
// ==========================================

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAFTAR_TAHUN = [2026, 2027, 2028, 2029, 2030];

const CONFIG_309 = [
  { id: 'upload-309-lpb', table: 'template_309_lpb', title: 'TEMPLATE 309 LAPORAN 1 LPB' },
  { id: 'upload-309-pasca', table: 'template_309_pasca', title: 'TEMPLATE 309 LAPORAN 1 PASCA' },
  { id: 'upload-309-total', table: 'template_309_total', title: 'TEMPLATE 309 LAPORAN TOTAL' }
];

// ==========================================
// BAGIAN 1: TEMPLATE DIL (UPSERT - TANPA HAPUS DATA LAMA)
// ==========================================

let dilData = [];

function initUploadDIL() {
  const el = document.getElementById('sec-upload-dil');
  el.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 class="text-xl font-bold font-hud text-cyan-300">TEMPLATE DIL</h2>
          <p class="text-xs text-slate-400">
            Update bersifat <b>UPSERT</b>: ID PEL yang sama akan diperbarui, ID PEL baru akan ditambahkan, <b>tanpa menghapus 1 pun data lama</b>.
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="downloadTemplateDIL()" class="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-xs font-medium">
            ⬇️ Download Template DIL
          </button>
          <label class="cursor-pointer bg-emerald-600/80 hover:bg-emerald-500 px-4 py-2 rounded-lg text-xs font-medium">
            📤 Upload & Perbarui DIL
            <input type="file" accept=".xlsx,.xls" class="hidden" onchange="handleUploadDIL(event)" />
          </label>
          <button onclick="loadDILData()" class="bg-cyan-900/70 border border-cyan-500/40 px-4 py-2 rounded-lg text-xs font-medium">
            🔄 Refresh
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL MASTER DIL</p>
          <p id="dil-kpi-total" class="text-2xl font-bold font-hud text-cyan-300 mt-1">0</p>
        </div>
        <div class="card p-4 md:col-span-2 flex items-center text-xs text-cyan-200/80">
          Status terakhir: <span id="dil-status" class="ml-2 font-mono text-amber-300">Siap digunakan</span>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="p-4 border-b border-cyan-500/20 flex justify-between items-center">
          <input id="dil-search" oninput="renderDILTable()" type="text" placeholder="Cari ID PEL / Nama / Nomor Meter / Gardu..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-xs w-72">
          <span id="dil-count-text" class="text-xs text-slate-400">-</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900/80 text-cyan-200 uppercase">
              <tr>
                <th class="p-3">ID PEL</th>
                <th class="p-3">NAMA</th>
                <th class="p-3">ALAMAT</th>
                <th class="p-3">TARIF / DAYA</th>
                <th class="p-3">NO METER</th>
                <th class="p-3">MERK</th>
                <th class="p-3">GARDU</th>
                <th class="p-3">UPDATED AT</th>
              </tr>
            </thead>
            <tbody id="dil-tbody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
  loadDILData();
}

function downloadTemplateDIL() {
  const ws = XLSX.utils.json_to_sheet([
    {
      ID_PEL: '144000123456',
      NAMA: 'CONTOH PELANGGAN',
      ALAMAT: 'JL. JEND. SUDIRMAN NO 1',
      TARIF: 'R1',
      DAYA: '1300',
      NOMOR_METER: '45450899001',
      MERK_METER: 'SANXING',
      GARDU: 'GD001',
      KOORDINAT: '-1.4912, 102.1095',
      KETERANGAN: 'Aktif'
    }
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'TEMPLATE_DIL');
  XLSX.writeFile(wb, 'TEMPLATE_DIL.xlsx');
}

async function handleUploadDIL(e) {
  const file = e.target.files[0];
  if (!file) return;
  const statusEl = document.getElementById('dil-status');
  statusEl.innerText = 'Membaca file Excel DIL...';

  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf);
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);

  const payload = rows.map(r => ({
    id_pel: String(r.ID_PEL || r['ID PEL'] || r.IDPEL || r.id_pel || '').trim(),
    nama: String(r.NAMA || r.nama || '').trim(),
    alamat: String(r.ALAMAT || r.alamat || '').trim(),
    tarif: String(r.TARIF || r.tarif || '').trim(),
    daya: String(r.DAYA || r.daya || '').trim(),
    nomor_meter: String(r.NOMOR_METER || r['NOMOR METER'] || r.nomor_meter || '').trim(),
    merk_meter: String(r.MERK_METER || r['MERK METER'] || r.merk_meter || '').trim(),
    gardu: String(r.GARDU || r.gardu || '').trim(),
    koordinat: String(r.KOORDINAT || r.koordinat || '').trim(),
    keterangan: String(r.KETERANGAN || r.keterangan || '').trim(),
    updated_at: new Date().toISOString()
  })).filter(x => x.id_pel);

  if (!payload.length) {
    statusEl.innerText = 'Gagal: Kolom ID_PEL tidak ditemukan.';
    return alert('Format kolom Excel tidak sesuai. Gunakan tombol Download Template DIL terlebih dahulu.');
  }

  // UPSERT bertahap per 200 baris berdasarkan primary key id_pel
  for (let i = 0; i < payload.length; i += 200) {
    const chunk = payload.slice(i, i + 200);
    statusEl.innerText = `Memperbarui ${Math.min(i + 200, payload.length)} / ${payload.length} data DIL...`;
    const { error } = await db.from('template_dil').upsert(chunk, { onConflict: 'id_pel' });
    if (error) {
      statusEl.innerText = 'Error: ' + error.message;
      return alert('Gagal upsert ke Supabase: ' + error.message);
    }
  }

  statusEl.innerText = `Berhasil memperbarui/menambahkan ${payload.length} baris DIL (data lama tetap aman)!`;
  alert(`Selesai! ${payload.length} data DIL berhasil di-upsert tanpa menghapus data lama.`);
  e.target.value = '';
  loadDILData();
}

async function loadDILData() {
  const { count } = await db.from('template_dil').select('*', { count: 'exact', head: true });
  document.getElementById('dil-kpi-total').innerText = (count || 0).toLocaleString('id-ID');

  const { data, error } = await db.from('template_dil').select('*').order('updated_at', { ascending: false }).limit(500);
  if (error) {
    document.getElementById('dil-count-text').innerText = 'Error: ' + error.message;
    return;
  }
  dilData = data || [];
  renderDILTable();
}

function renderDILTable() {
  const q = (document.getElementById('dil-search').value || '').toLowerCase();
  const filtered = dilData.filter(r =>
    (r.id_pel || '').toLowerCase().includes(q) ||
    (r.nama || '').toLowerCase().includes(q) ||
    (r.nomor_meter || '').toLowerCase().includes(q) ||
    (r.gardu || '').toLowerCase().includes(q)
  );
  document.getElementById('dil-tbody').innerHTML = filtered.slice(0, 200).map(r => `
    <tr class="hover:bg-cyan-950/30">
      <td class="p-3 font-mono text-cyan-300">${r.id_pel}</td>
      <td class="p-3">${r.nama || '-'}</td>
      <td class="p-3">${r.alamat || '-'}</td>
      <td class="p-3">${r.tarif || '-'} / ${r.daya || '-'}</td>
      <td class="p-3 font-mono">${r.nomor_meter || '-'}</td>
      <td class="p-3">${r.merk_meter || '-'}</td>
      <td class="p-3">${r.gardu || '-'}</td>
      <td class="p-3 text-slate-400">${r.updated_at ? new Date(r.updated_at).toLocaleDateString('id-ID') : '-'}</td>
    </tr>
  `).join('');
  document.getElementById('dil-count-text').innerText = `Menampilkan ${Math.min(filtered.length, 200)} dari ${filtered.length} baris`;
}

// ==========================================
// BAGIAN 2: TEMPLATE 309 (BULANAN + NOTIF CEKLIS)
// ==========================================

function initUpload309Modules() {
  CONFIG_309.forEach(cfg => {
    const el = document.getElementById('sec-' + cfg.id);
    if (!el) return;
    el.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 class="text-xl font-bold font-hud text-cyan-300">${cfg.title}</h2>
            <p class="text-xs text-slate-400">Upload laporan bulanan (2026, 2027, dst). Bulan yang sudah di-upload otomatis bertanda <b>ceklis hijau ✅</b>.</p>
          </div>
          <button onclick="downloadTemplate309('${cfg.title}')" class="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-xs font-medium">
            ⬇️ Download Template Excel
          </button>
        </div>

        <!-- PANEL PILIH TAHUN & BULAN + UPLOAD -->
        <div class="card p-4 flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label class="text-slate-400 block mb-1">Pilih Tahun</label>
            <select id="tahun-${cfg.id}" onchange="load309Status('${cfg.id}')" class="bg-slate-900 border border-cyan-500/40 px-3 py-2 rounded text-cyan-200 font-bold">
              ${DAFTAR_TAHUN.map(y => `<option value="${y}">${y}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-slate-400 block mb-1">Pilih Bulan Upload</label>
            <select id="bulan-${cfg.id}" class="bg-slate-900 border border-slate-700 px-3 py-2 rounded">
              ${NAMA_BULAN.map((b, i) => `<option value="${i + 1}">${b}</option>`).join('')}
            </select>
          </div>
          <label class="cursor-pointer bg-emerald-600/80 hover:bg-emerald-500 px-4 py-2 rounded-lg font-medium">
            📤 Upload Excel Bulan Ini
            <input type="file" accept=".xlsx,.xls" class="hidden" onchange="handleUpload309(event, '${cfg.id}')" />
          </label>
          <button onclick="load309Status('${cfg.id}')" class="bg-cyan-900/70 border border-cyan-500/40 px-4 py-2 rounded-lg font-medium">
            🔄 Cek Status
          </button>
          <span id="status-${cfg.id}" class="text-amber-300 font-mono ml-auto">Memuat status...</span>
        </div>

        <!-- GRID NOTIF CEKLIS 12 BULAN -->
        <div class="card p-4">
          <div class="text-xs font-hud text-cyan-300 mb-3">▸ STATUS KELENGKAPAN UPLOAD TAHUN <span id="label-tahun-${cfg.id}">2026</span></div>
          <div id="grid-bulan-${cfg.id}" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3"></div>
        </div>

        <!-- TABEL PREVIEW DATA BULAN TERPILIH -->
        <div class="card overflow-hidden">
          <div class="p-3 border-b border-cyan-500/20 flex justify-between items-center text-xs">
            <span class="text-cyan-200 font-semibold">Preview Data tersimpan di Supabase (<code>${cfg.table}</code>)</span>
            <span id="preview-info-${cfg.id}" class="text-slate-400">Klik kartu bulan di atas untuk melihat isi data</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left whitespace-nowrap">
              <thead class="bg-slate-900/80 text-cyan-200 uppercase">
                <tr>
                  <th class="p-3">TAHUN</th>
                  <th class="p-3">BULAN</th>
                  <th class="p-3">TARIF / DAYA</th>
                  <th class="p-3 text-right">JML PELANGGAN</th>
                  <th class="p-3 text-right">PEMAKAIAN (kWh)</th>
                  <th class="p-3 text-right">RATA-RATA (kWh)</th>
                  <th class="p-3 text-right">RP PTL</th>
                </tr>
              </thead>
              <tbody id="tbody-${cfg.id}" class="divide-y divide-slate-800"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    load309Status(cfg.id);
  });
}

function downloadTemplate309(judul) {
  const ws = XLSX.utils.json_to_sheet([
    {
      TARIF_DAYA: 'R1 / 1300 VA',
      JML_PELANGGAN: 1250,
      PEMAKAIAN_KWH: 185400.5,
      RATA_RATA_KWH: 148.32,
      RP_PTL: 267800000,
      KETERANGAN: 'Contoh data'
    }
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DATA_309');
  XLSX.writeFile(wb, `${judul.replace(/\s+/g, '_')}.xlsx`);
}

async function load309Status(cfgId) {
  const cfg = CONFIG_309.find(c => c.id === cfgId);
  const tahun = Number(document.getElementById('tahun-' + cfgId).value);
  document.getElementById('label-tahun-' + cfgId).innerText = tahun;
  document.getElementById('status-' + cfgId).innerText = 'Memeriksa status...';

  const { data, error } = await db
    .from(cfg.table)
    .select('bulan')
    .eq('tahun', tahun);

  if (error) {
    document.getElementById('status-' + cfgId).innerText = 'Error: ' + error.message;
    return;
  }

  const uploadedMonths = new Set((data || []).map(r => Number(r.bulan)));
  const countMap = {};
  (data || []).forEach(r => {
    const b = Number(r.bulan);
    countMap[b] = (countMap[b] || 0) + 1;
  });

  const grid = document.getElementById('grid-bulan-' + cfgId);
  grid.innerHTML = NAMA_BULAN.map((nama, idx) => {
    const b = idx + 1;
    const done = uploadedMonths.has(b);
    return `
      <div onclick="preview309Month('${cfgId}', ${tahun}, ${b})" class="cursor-pointer p-3 rounded-lg border transition ${done ? 'bg-emerald-950/50 border-emerald-500/60 hover:bg-emerald-900/50' : 'bg-slate-900/60 border-slate-700 hover:border-cyan-400/50'}">
        <div class="flex justify-between items-center">
          <span class="text-xs font-bold ${done ? 'text-emerald-300' : 'text-slate-300'}">${nama}</span>
          <span class="text-sm">${done ? '✅' : '⬜'}</span>
        </div>
        <p class="text-[10px] mt-1 ${done ? 'text-emerald-200/80' : 'text-slate-500'}">
          ${done ? `${countMap[b]} baris tersimpan` : 'Belum di-upload'}
        </p>
      </div>
    `;
  }).join('');

  document.getElementById('status-' + cfgId).innerText = `${uploadedMonths.size}/12 bulan terisi di tahun ${tahun}`;
}

async function handleUpload309(e, cfgId) {
  const file = e.target.files[0];
  if (!file) return;
  const cfg = CONFIG_309.find(c => c.id === cfgId);
  const tahun = Number(document.getElementById('tahun-' + cfgId).value);
  const bulan = Number(document.getElementById('bulan-' + cfgId).value);
  const namaBulan = NAMA_BULAN[bulan - 1];
  const statusEl = document.getElementById('status-' + cfgId);

  statusEl.innerText = `Membaca file untuk ${namaBulan} ${tahun}...`;
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf);
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);

  const payload = rows.map(r => ({
    tahun,
    bulan,
    tarif_daya: String(r.TARIF_DAYA || r['TARIF DAYA'] || r.tarif_daya || '').trim(),
    jml_pelanggan: parseFloat(r.JML_PELANGGAN || r['JML PELANGGAN'] || r.jml_pelanggan || 0) || 0,
    pemakaian_kwh: parseFloat(r.PEMAKAIAN_KWH || r['PEMAKAIAN KWH'] || r.pemakaian_kwh || 0) || 0,
    rata_rata_kwh: parseFloat(r.RATA_RATA_KWH || r['RATA RATA KWH'] || r.rata_rata_kwh || 0) || 0,
    rp_ptl: parseFloat(r.RP_PTL || r['RP PTL'] || r.rp_ptl || 0) || 0,
    keterangan: String(r.KETERANGAN || r.keterangan || '').trim()
  })).filter(x => x.tarif_daya);

  if (!payload.length) {
    statusEl.innerText = 'Format kolom tidak cocok.';
    return alert('Gunakan tombol Download Template Excel terlebih dahulu.');
  }

  // Hapus data lama hanya pada tahun & bulan yang sama agar tidak duplikat saat upload ulang
  await db.from(cfg.table).delete().eq('tahun', tahun).eq('bulan', bulan);

  for (let i = 0; i < payload.length; i += 200) {
    const chunk = payload.slice(i, i + 200);
    const { error } = await db.from(cfg.table).insert(chunk);
    if (error) return alert('Gagal upload ke Supabase: ' + error.message);
  }

  alert(`Berhasil mengupload ${payload.length} baris untuk ${namaBulan} ${tahun}!`);
  e.target.value = '';
  load309Status(cfgId);
  preview309Month(cfgId, tahun, bulan);
}

async function preview309Month(cfgId, tahun, bulan) {
  const cfg = CONFIG_309.find(c => c.id === cfgId);
  document.getElementById('bulan-' + cfgId).value = bulan;
  const infoEl = document.getElementById('preview-info-' + cfgId);
  infoEl.innerText = `Memuat ${NAMA_BULAN[bulan - 1]} ${tahun}...`;

  const { data, error } = await db
    .from(cfg.table)
    .select('*')
    .eq('tahun', tahun)
    .eq('bulan', bulan)
    .order('id', { ascending: true });

  if (error) { infoEl.innerText = 'Error: ' + error.message; return; }
  const rows = data || [];
  infoEl.innerText = `Menampilkan ${rows.length} baris untuk ${NAMA_BULAN[bulan - 1]} ${tahun}`;

  document.getElementById('tbody-' + cfgId).innerHTML = rows.map(r => `
    <tr class="hover:bg-cyan-950/30">
      <td class="p-3">${r.tahun}</td>
      <td class="p-3">${NAMA_BULAN[r.bulan - 1]}</td>
      <td class="p-3 text-cyan-200">${r.tarif_daya}</td>
      <td class="p-3 text-right font-mono">${Number(r.jml_pelanggan).toLocaleString('id-ID')}</td>
      <td class="p-3 text-right font-mono">${Number(r.pemakaian_kwh).toLocaleString('id-ID')}</td>
      <td class="p-3 text-right font-mono">${Number(r.rata_rata_kwh).toLocaleString('id-ID')}</td>
      <td class="p-3 text-right font-mono">${Number(r.rp_ptl).toLocaleString('id-ID')}</td>
    </tr>
  `).join('');
}

initUploadDIL();
initUpload309Modules();
