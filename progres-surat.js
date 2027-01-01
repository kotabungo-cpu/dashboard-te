// ==========================================
// MODUL KHUSUS: PROGRES SURAT
// ==========================================

let suratData = [];

function initProgresSurat() {
  const container = document.getElementById('sec-progres-surat');
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-bold">PROGRES SURAT</h2>
          <p class="text-sm text-slate-400">Monitoring Surat Panggilan & Peringatan P2TL (21 Kolom)</p>
        </div>
        <div class="flex gap-2">
          <button onclick="suratLoadData()" class="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-medium">🔄 Refresh</button>
          <button onclick="suratOpenModal()" class="bg-sky-600 hover:bg-sky-500 px-4 py-2 rounded-lg text-sm font-medium">➕ Input Surat</button>
        </div>
      </div>

      <!-- KARTU KPI PROGRES SURAT -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL SURAT</p>
          <p id="surat-kpi-total" class="text-2xl font-bold mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">PASCA / PRABAYAR</p>
          <p class="text-sm mt-2">Pasca: <span id="surat-kpi-pasca" class="font-bold text-sky-400">0</span> | Praba: <span id="surat-kpi-praba" class="font-bold text-indigo-400">0</span></p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">KONDISI PERSIL</p>
          <p class="text-sm mt-2">Nyala: <span id="surat-kpi-nyala" class="font-bold text-emerald-400">0</span> | Padam: <span id="surat-kpi-padam" class="font-bold text-rose-400">0</span></p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">PELANGGARAN (P2 / K2)</p>
          <p class="text-sm mt-2">P2: <span id="surat-kpi-p2" class="font-bold text-amber-400">0</span> | K2: <span id="surat-kpi-k2" class="font-bold text-purple-400">0</span></p>
        </div>
      </div>

      <!-- TABEL DATA 21 KOLOM -->
      <div class="card overflow-hidden">
        <div class="p-4 border-b border-slate-800 flex justify-between items-center">
          <input id="surat-searchBox" oninput="suratRenderTable()" type="text" placeholder="Cari ID PEL / Nama / Jenis Surat..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-sm w-64">
          <span id="surat-statusText" class="text-xs text-slate-400">Memuat data...</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900 text-slate-300 uppercase">
              <tr>
                <th class="p-3">PASCA/PRA</th>
                <th class="p-3">ID PEL</th>
                <th class="p-3">NAMA</th>
                <th class="p-3">ALAMAT</th>
                <th class="p-3">TARIF / DAYA</th>
                <th class="p-3">JENIS SURAT</th>
                <th class="p-3">PELANGGARAN</th>
                <th class="p-3">KONDISI PERSIL</th>
                <th class="p-3">KOORDINAT</th>
                <th class="p-3">PETUGAS</th>
                <th class="p-3">KETERANGAN</th>
                <th class="p-3">WAKTU</th>
              </tr>
            </thead>
            <tbody id="surat-tableBody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL INPUT PROGRES SURAT -->
    <div id="surat-modalManual" class="hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h3 class="text-lg font-bold mb-4">Input Manual PROGRES SURAT</h3>
        <form id="surat-formManual" onsubmit="suratSaveManual(event)" class="grid grid-cols-2 gap-3 text-sm">
          <select name="pasca_pra" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="PRABA">PRABA</option>
            <option value="PASCA">PASCA</option>
          </select>
          <input name="id_pel" placeholder="ID PEL" class="bg-slate-900 border border-slate-700 p-2 rounded" required>
          <input name="nama" placeholder="Nama Pelanggan" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="nomor_meter" placeholder="Nomor Meter" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="tarif" placeholder="Tarif (cth: R1T)" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="daya" placeholder="Daya (cth: 1300)" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="alamat" placeholder="Alamat" class="bg-slate-900 border border-slate-700 p-2 rounded col-span-2">
          <select name="jenis_surat" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="PANGGILAN 1">PANGGILAN 1</option>
            <option value="PANGGILAN 2">PANGGILAN 2</option>
            <option value="PANGGILAN 3">PANGGILAN 3</option>
            <option value="PERINGATAN 1">PERINGATAN 1</option>
            <option value="PERINGATAN 2">PERINGATAN 2</option>
          </select>
          <input name="jenis_pelanggaran" placeholder="Jenis Pelanggaran (cth: P2 / K2)" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <select name="kondisi_persil" class="bg-slate-900 border border-slate-700 p-2 rounded">
            <option value="NYALA">NYALA</option>
            <option value="PADAM">PADAM</option>
          </select>
          <input name="koordinat" placeholder="Koordinat" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="petugas" placeholder="Petugas" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="keterangan_petugas" placeholder="Keterangan Petugas" class="bg-slate-900 border border-slate-700 p-2 rounded">
          <div class="col-span-2 flex justify-end gap-2 mt-4">
            <button type="button" onclick="suratCloseModal()" class="px-4 py-2 rounded bg-slate-700">Batal</button>
            <button type="submit" class="px-4 py-2 rounded bg-sky-600 font-medium">Simpan ke Supabase</button>
          </div>
        </form>
      </div>
    </div>
  `;
  suratLoadData();
}

function suratOpenModal() { document.getElementById('surat-modalManual').classList.remove('hidden'); }
function suratCloseModal() { document.getElementById('surat-modalManual').classList.add('hidden'); }

async function suratLoadData() {
  document.getElementById('surat-statusText').innerText = 'Memuat data dari Supabase...';
  const { data, error } = await db.from('progres_surat').select('*').order('id', { ascending: false });
  if (error) {
    document.getElementById('surat-statusText').innerText = 'Gagal memuat: ' + error.message;
    return;
  }
  suratData = data || [];
  suratRenderTable();
}

function suratRenderTable() {
  const q = document.getElementById('surat-searchBox').value.toLowerCase();
  const filtered = suratData.filter(r =>
    (r.id_pel || '').toLowerCase().includes(q) ||
    (r.nama || '').toLowerCase().includes(q) ||
    (r.jenis_surat || '').toLowerCase().includes(q) ||
    (r.petugas || '').toLowerCase().includes(q)
  );

  document.getElementById('surat-kpi-total').innerText = suratData.length;
  document.getElementById('surat-kpi-pasca').innerText = suratData.filter(r => (r.pasca_pra || '').toUpperCase().includes('PASCA')).length;
  document.getElementById('surat-kpi-praba').innerText = suratData.filter(r => (r.pasca_pra || '').toUpperCase().includes('PRABA')).length;
  document.getElementById('surat-kpi-nyala').innerText = suratData.filter(r => (r.kondisi_persil || '').toUpperCase().includes('NYALA')).length;
  document.getElementById('surat-kpi-padam').innerText = suratData.filter(r => (r.kondisi_persil || '').toUpperCase().includes('PADAM')).length;
  document.getElementById('surat-kpi-p2').innerText = suratData.filter(r => (r.jenis_pelanggaran || '').toUpperCase().includes('P2')).length;
  document.getElementById('surat-kpi-k2').innerText = suratData.filter(r => (r.jenis_pelanggaran || '').toUpperCase().includes('K2')).length;

  const tbody = document.getElementById('surat-tableBody');
  tbody.innerHTML = filtered.map(r => `
    <tr class="hover:bg-slate-800/50">
      <td class="p-3">${r.pasca_pra || '-'}</td>
      <td class="p-3 font-mono text-sky-300">${r.id_pel || '-'}</td>
      <td class="p-3">${r.nama || '-'}</td>
      <td class="p-3">${r.alamat || '-'}</td>
      <td class="p-3">${r.tarif || '-'} / ${r.daya || '-'}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded bg-slate-800 text-sky-300">${r.jenis_surat || '-'}</span></td>
      <td class="p-3 font-semibold text-amber-300">${r.jenis_pelanggaran || '-'}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] ${(r.kondisi_persil || '').toUpperCase() === 'NYALA' ? 'bg-emerald-900 text-emerald-300' : 'bg-rose-900 text-rose-300'}">${r.kondisi_persil || '-'}</span></td>
      <td class="p-3">${r.koordinat || '-'}</td>
      <td class="p-3">${r.petugas || '-'}</td>
      <td class="p-3">${r.keterangan_petugas || '-'}</td>
      <td class="p-3">${r.waktu || '-'}</td>
    </tr>
  `).join('');
  document.getElementById('surat-statusText').innerText = `Menampilkan ${filtered.length} dari ${suratData.length} baris`;
}

async function suratSaveManual(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const row = Object.fromEntries(fd.entries());
  row.sumber_data = 'MANUAL';
  row.waktu = new Date().toLocaleDateString('id-ID');
  const { error } = await db.from('progres_surat').insert([row]);
  if (error) return alert('Error: ' + error.message);
  suratCloseModal();
  e.target.reset();
  suratLoadData();
}

initProgresSurat();
