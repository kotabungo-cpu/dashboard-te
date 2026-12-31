// ==========================================
// MODUL KHUSUS: PROGRESS P2TL
// ==========================================

let p2tlData = [];

// 1. Render tampilan HTML modul Progress P2TL ke dalam section
function initProgressP2TL() {
  const container = document.getElementById('sec-progress-p2tl');
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-bold">Progress P2TL</h2>
          <p class="text-sm text-slate-400">Gabungan data AppSheet (BONGKAR P2TL) & Input Manual (Supabase)</p>
        </div>
        <div class="flex gap-2">
          <button onclick="p2tlSyncAppSheet()" class="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium">🔄 Tarik Data AppSheet</button>
          <button onclick="p2tlOpenModal()" class="bg-sky-600 hover:bg-sky-500 px-4 py-2 rounded-lg text-sm font-medium">➕ Input Manual</button>
        </div>
      </div>

      <!-- KARTU KPI KATEGORI -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL DATA</p>
          <p id="p2tl-kpi-total" class="text-2xl font-bold mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">BONGKAR / SEGEL</p>
          <p class="text-sm mt-2">Bongkar: <span id="p2tl-kpi-bongkar" class="font-bold text-rose-400">0</span> | Segel: <span id="p2tl-kpi-segel" class="font-bold text-amber-400">0</span></p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">PELANGGAN / NON PEL</p>
          <p class="text-sm mt-2">Pel: <span id="p2tl-kpi-pel" class="font-bold text-emerald-400">0</span> | Non: <span id="p2tl-kpi-nonpel" class="font-bold text-purple-400">0</span></p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">PASCA / PRABAYAR</p>
          <p class="text-sm mt-2">Pasca: <span id="p2tl-kpi-pasca" class="font-bold text-sky-400">0</span> | Pra: <span id="p2tl-kpi-pra" class="font-bold text-indigo-400">0</span></p>
        </div>
      </div>

      <!-- TABEL DATA -->
      <div class="card overflow-hidden">
        <div class="p-4 border-b border-slate-800 flex justify-between items-center">
          <input id="p2tl-searchBox" oninput="p2tlRenderTable()" type="text" placeholder="Cari ID PEL / Nama / Petugas..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-sm w-64">
          <span id="p2tl-statusText" class="text-xs text-slate-400">Memuat data...</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900 text-slate-300 uppercase">
              <tr>
                <th class="p-3">BONGKAR/SEGEL</th>
                <th class="p-3">PEL / NON</th>
                <th class="p-3">PASCA / PRA</th>
                <th class="p-3">ID PEL</th>
                <th class="p-3">NAMA</th>
                <th class="p-3">NOMOR METER</th>
                <th class="p-3">TARIF / DAYA</th>
                <th class="p-3">PETUGAS</th>
                <th class="p-3">WAKTU</th>
                <th class="p-3">SUMBER</th>
              </tr>
            </thead>
            <tbody id="p2tl-tableBody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL INPUT MANUAL -->
    <div id="p2tl-modalManual" class="hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h3 class="text-lg font-bold mb-4">Input Manual Progress P2TL</h3>
        <form id="p2tl-formManual" onsubmit="p2tlSaveManual(event)" class="grid grid-cols-2 gap-3 text-sm">
          <select name="bongkar_segel" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="SEGEL">SEGEL</option>
            <option value="BONGKAR">BONGKAR</option>
          </select>
          <select name="pelanggan_non" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="PELANGGAN">PELANGGAN</option>
            <option value="NON PELANGGAN">NON PELANGGAN</option>
          </select>
          <select name="pasca_pra" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="PASCABAYAR">PASCABAYAR</option>
            <option value="PRABAYAR">PRABAYAR</option>
          </select>
          <input name="idpel" placeholder="ID PEL" class="bg-slate-900 border border-slate-700 p-2 rounded" required>
          <input name="nama" placeholder="Nama Pelanggan" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="nomor_meter" placeholder="Nomor Meter" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="tarif" placeholder="Tarif" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="daya" placeholder="Daya" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="alamat" placeholder="Alamat" class="bg-slate-900 border border-slate-700 p-2 rounded col-span-2">
          <input name="petugas" placeholder="Nama Petugas" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="keterangan_petugas" placeholder="Keterangan Petugas" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <div class="col-span-2 flex justify-end gap-2 mt-4">
            <button type="button" onclick="p2tlCloseModal()" class="px-4 py-2 rounded bg-slate-700">Batal</button>
            <button type="submit" class="px-4 py-2 rounded bg-sky-600 font-medium">Simpan ke Supabase</button>
          </div>
        </form>
      </div>
    </div>
  `;

  p2tlLoadData();
}

function p2tlOpenModal() { document.getElementById('p2tl-modalManual').classList.remove('hidden'); }
function p2tlCloseModal() { document.getElementById('p2tl-modalManual').classList.add('hidden'); }

// 2. Ambil data dari Supabase
async function p2tlLoadData() {
  document.getElementById('p2tl-statusText').innerText = 'Memuat data dari Supabase...';
  const { data, error } = await db.from('progress_p2tl').select('*').order('id', { ascending: false });
  if (error) {
    document.getElementById('p2tl-statusText').innerText = 'Gagal memuat: ' + error.message;
    return;
  }
  p2tlData = data || [];
  p2tlRenderTable();
}

// 3. Render KPI & Tabel
function p2tlRenderTable() {
  const q = document.getElementById('p2tl-searchBox').value.toLowerCase();
  const filtered = p2tlData.filter(r =>
    (r.idpel || '').toLowerCase().includes(q) ||
    (r.nama || '').toLowerCase().includes(q) ||
    (r.petugas || '').toLowerCase().includes(q)
  );

  document.getElementById('p2tl-kpi-total').innerText = p2tlData.length;
  document.getElementById('p2tl-kpi-bongkar').innerText = p2tlData.filter(r => (r.bongkar_segel || '').toUpperCase().includes('BONGKAR')).length;
  document.getElementById('p2tl-kpi-segel').innerText = p2tlData.filter(r => (r.bongkar_segel || '').toUpperCase().includes('SEGEL')).length;
  document.getElementById('p2tl-kpi-pel').innerText = p2tlData.filter(r => (r.pelanggan_non || '').toUpperCase() === 'PELANGGAN').length;
  document.getElementById('p2tl-kpi-nonpel').innerText = p2tlData.filter(r => (r.pelanggan_non || '').toUpperCase().includes('NON')).length;
  document.getElementById('p2tl-kpi-pasca').innerText = p2tlData.filter(r => (r.pasca_pra || '').toUpperCase().includes('PASCA')).length;
  document.getElementById('p2tl-kpi-pra').innerText = p2tlData.filter(r => (r.pasca_pra || '').toUpperCase().includes('PRA')).length;

  const tbody = document.getElementById('p2tl-tableBody');
  tbody.innerHTML = filtered.map(r => `
    <tr class="hover:bg-slate-800/50">
      <td class="p-3">${r.bongkar_segel || '-'}</td>
      <td class="p-3">${r.pelanggan_non || '-'}</td>
      <td class="p-3">${r.pasca_pra || '-'}</td>
      <td class="p-3 font-mono text-sky-300">${r.idpel || '-'}</td>
      <td class="p-3">${r.nama || r.nama_non_pel || '-'}</td>
      <td class="p-3">${r.nomor_meter || '-'}</td>
      <td class="p-3">${r.tarif || '-'} / ${r.daya || '-'}</td>
      <td class="p-3">${r.petugas || '-'}</td>
      <td class="p-3">${r.waktu || '-'}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] ${r.sumber_data === 'APPSHEET' ? 'bg-emerald-900 text-emerald-300' : 'bg-sky-900 text-sky-300'}">${r.sumber_data}</span></td>
    </tr>
  `).join('');
  document.getElementById('p2tl-statusText').innerText = `Menampilkan ${filtered.length} dari ${p2tlData.length} baris`;
}

// 4. Simpan Input Manual ke Supabase
async function p2tlSaveManual(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const row = Object.fromEntries(fd.entries());
  row.sumber_data = 'MANUAL';
  row.waktu = new Date().toLocaleString('id-ID');
  const { error } = await db.from('progress_p2tl').insert([row]);
  if (error) return alert('Error: ' + error.message);
  p2tlCloseModal();
  e.target.reset();
  p2tlLoadData();
}

// 5. Tarik data dari Google Spreadsheet (BONGKAR P2TL)
async function p2tlSyncAppSheet() {
  if (APPSHEET_GAS_URL.includes('GANTI_DENGAN')) {
    return alert('URL Google Apps Script belum dipasang di index.html.');
  }
  document.getElementById('p2tl-statusText').innerText = 'Menarik data dari Spreadsheet BONGKAR P2TL...';
  try {
    const res = await fetch(APPSHEET_GAS_URL);
    const rows = await res.json();
    const mapped = rows.map(r => ({
      bongkar_segel: r['BONGKAR/SEGEL'] || '',
      pelanggan_non: r['PELANGGAN/NON PELANGGAN'] || '',
      nama_non_pel: r['NAMA NON PEL'] || '',
      daya_pembatas_non_pel: r['DAYA PEMBATAS NON PEL'] || '',
      pasca_pra: r['PASCA / PRA'] || '',
      keyword: r['KEY WORD'] || '',
      nomor_meter: r['NOMOR METER'] || '',
      idpel: r['ID PEL'] || '',
      nama: r['NAMA'] || '',
      alamat: r['ALAMAT'] || '',
      tarif: r['TARIF'] || '',
      daya: r['DAYA'] || '',
      koordinat: r['KOORDINAT'] || '',
      foto_segel: r['FOTO SEGEL'] || '',
      foto_identitas_ba: r['FOTO IDENTITAS BA'] || '',
      foto_rumah: r['FOTO RUMAH'] || '',
      foto_rumah_tetangga: r['FOTO RUMAH TETANGGA'] || '',
      foto_bb: r['FOTO BB'] || '',
      foto_ktp: r['FOTO KTP'] || '',
      koordinat_auto: r['KOORDINAT AUTO'] || '',
      keterangan_petugas: r['KETERANGAN PETUGAS'] || '',
      petugas: r['PETUGAS'] || '',
      waktu: r['WAKTU'] || '',
      device_id: r['DEVICE ID'] || '',
      sumber_data: 'APPSHEET'
    }));
    p2tlData = [...mapped, ...p2tlData.filter(d => d.sumber_data === 'MANUAL')];
    p2tlRenderTable();
  } catch (err) {
    alert('Gagal tarik AppSheet: ' + err.message);
  }
}

// Jalankan modul saat halaman dibuka
initProgressP2TL();
