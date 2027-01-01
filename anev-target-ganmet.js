// ==========================================
// MODUL KHUSUS: ANEV TARGET GANMET
// ==========================================

let targetGanmetData = [];

function initAnevTargetGanmet() {
  const el = document.getElementById('sec-anev-target-ganmet');
  if (!el) return;
  el.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 class="text-xl font-bold font-hud text-cyan-300">ANEV TARGET GANMET</h2>
          <p class="text-xs text-slate-400">Analisa evaluasi Target Operasi (TO) vs Realisasi Ganti Meter</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <label class="cursor-pointer bg-emerald-600/80 hover:bg-emerald-500 px-4 py-2 rounded-lg text-xs font-medium">
            📤 Upload Sheet TARGET GANMET
            <input type="file" accept=".xlsx,.xls" class="hidden" onchange="handleTargetGanmetUpload(event)" />
          </label>
          <button onclick="loadTargetGanmet()" class="bg-cyan-900/70 border border-cyan-500/40 hover:bg-cyan-800/70 px-4 py-2 rounded-lg text-xs font-medium">
            🔄 Refresh
          </button>
        </div>
      </div>

      <!-- KARTU KPI ANEV TARGET GANMET -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="card p-4">
          <p class="text-xs text-slate-400">TOTAL TARGET (TO)</p>
          <p id="tg-kpi-total" class="text-2xl font-bold font-hud text-cyan-300 mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">SELESAI</p>
          <p id="tg-kpi-selesai" class="text-2xl font-bold font-hud text-emerald-400 mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">BELUM SELESAI</p>
          <p id="tg-kpi-belum" class="text-2xl font-bold font-hud text-rose-400 mt-1">0</p>
        </div>
        <div class="card p-4">
          <p class="text-xs text-slate-400">CAPAIAN (%)</p>
          <p id="tg-kpi-persen" class="text-2xl font-bold font-hud text-amber-300 mt-1">0%</p>
        </div>
      </div>

      <!-- FILTER & TABEL -->
      <div class="card overflow-hidden">
        <div class="p-4 border-b border-cyan-500/20 flex flex-wrap justify-between items-center gap-3">
          <div class="flex flex-wrap gap-2">
            <input id="tg-search" oninput="renderTargetGanmet()" type="text" placeholder="Cari ID PEL / Nama / Desa / Petugas..." class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-xs w-64">
            <select id="tg-filter-status" onchange="renderTargetGanmet()" class="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded text-xs">
              <option value="">Semua Status</option>
              <option value="SELESAI">SELESAI</option>
              <option value="BELUM SELESAI">BELUM SELESAI</option>
            </select>
          </div>
          <span id="tg-status" class="text-xs text-slate-400">Memuat data...</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900/80 text-cyan-200 uppercase">
              <tr>
                <th class="p-3">ID PEL</th>
                <th class="p-3">NAMA</th>
                <th class="p-3">TARIF / DAYA</th>
                <th class="p-3">CASE</th>
                <th class="p-3">DESA</th>
                <th class="p-3">KODE PETUGAS</th>
                <th class="p-3">STATUS</th>
                <th class="p-3">PETUGAS PELAKSANA</th>
              </tr>
            </thead>
            <tbody id="tg-tbody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
  loadTargetGanmet();
}

async function loadTargetGanmet() {
  const statusEl = document.getElementById('tg-status');
  statusEl.innerText = 'Memuat data dari Supabase...';
  const { data, error } = await db.from('target_ganmet').select('*').order('id', { ascending: false }).limit(2000);
  if (error) {
    statusEl.innerText = 'Gagal memuat: ' + error.message;
    return;
  }
  targetGanmetData = data || [];
  renderTargetGanmet();
}

function renderTargetGanmet() {
  const q = (document.getElementById('tg-search').value || '').toLowerCase();
  const fs = (document.getElementById('tg-filter-status').value || '').toUpperCase();

  const total = targetGanmetData.length;
  const selesai = targetGanmetData.filter(r => (r.status || '').toUpperCase() === 'SELESAI').length;
  const belum = total - selesai;
  const pct = total > 0 ? ((selesai / total) * 100).toFixed(1) : '0';

  document.getElementById('tg-kpi-total').innerText = total.toLocaleString('id-ID');
  document.getElementById('tg-kpi-selesai').innerText = selesai.toLocaleString('id-ID');
  document.getElementById('tg-kpi-belum').innerText = belum.toLocaleString('id-ID');
  document.getElementById('tg-kpi-persen').innerText = pct + '%';

  const filtered = targetGanmetData.filter(r => {
    const matchText =
      (r.id_pel || '').toLowerCase().includes(q) ||
      (r.nama || '').toLowerCase().includes(q) ||
      (r.desa || '').toLowerCase().includes(q) ||
      (r.kode_petugas || '').toLowerCase().includes(q) ||
      (r.case_type || '').toLowerCase().includes(q);
    const matchStatus = !fs || (r.status || '').toUpperCase() === fs;
    return matchText && matchStatus;
  });

  document.getElementById('tg-tbody').innerHTML = filtered.slice(0, 200).map(r => {
    const isDone = (r.status || '').toUpperCase() === 'SELESAI';
    return `
      <tr class="hover:bg-cyan-950/30">
        <td class="p-3 font-mono text-cyan-300">${r.id_pel || '-'}</td>
        <td class="p-3">${r.nama || '-'}</td>
        <td class="p-3">${r.tarif || '-'} / ${r.daya || '-'}</td>
        <td class="p-3 text-amber-300">${r.case_type || '-'}</td>
        <td class="p-3">${r.desa || '-'}</td>
        <td class="p-3 font-mono">${r.kode_petugas || '-'}</td>
        <td class="p-3">
          <span class="px-2 py-0.5 rounded text-[10px] ${isDone ? 'bg-emerald-900 text-emerald-300' : 'bg-rose-900 text-rose-300'}">
            ${r.status || 'BELUM SELESAI'}
          </span>
        </td>
        <td class="p-3">${r.petugas_pelaksana || '-'}</td>
      </tr>
    `;
  }).join('');

  document.getElementById('tg-status').innerText = `Menampilkan ${Math.min(filtered.length, 200)} dari ${filtered.length} hasil (Total TO: ${total})`;
}

async function handleTargetGanmetUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const statusEl = document.getElementById('tg-status');
  statusEl.innerText = 'Membaca file Excel...';

  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf);
  const sheetName = wb.SheetNames.includes('TARGET GANMET') ? 'TARGET GANMET' : wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);

  const payload = rows.map(r => ({
    id_pel: String(r['ID PEL'] || '').trim(),
    nama: String(r['NAMA'] || '').trim(),
    alamat: String(r['ALAMAT'] || '').trim(),
    tarif: String(r['TARIF'] || '').trim(),
    daya: String(r['DAYA'] || '').trim(),
    case_type: String(r['CASE'] || '').trim(),
    koordinat: String(r['KOORDINAT'] || '').trim(),
    kode_petugas: String(r['KODE PETUGAS'] || '').trim(),
    desa: String(r['DESA'] || '').trim(),
    status: String(r['STATUS'] || 'BELUM SELESAI').trim(),
    petugas_pelaksana: String(r['PETUGAS PELAKSANA'] || '').trim(),
    sumber_data: 'EXCEL'
  })).filter(x => x.id_pel);

  if (!payload.length) return alert('Data pada sheet TARGET GANMET kosong atau kolom ID PEL tidak ditemukan.');

  // Upload bertahap per 200 baris agar aman di Supabase
  for (let i = 0; i < payload.length; i += 200) {
    const chunk = payload.slice(i, i + 200);
    statusEl.innerText = `Mengupload ${Math.min(i + 200, payload.length)} / ${payload.length} baris...`;
    const { error } = await db.from('target_ganmet').insert(chunk);
    if (error) return alert('Gagal upload ke Supabase: ' + error.message);
  }

  alert(`Berhasil mengupload ${payload.length} data TARGET GANMET ke Supabase!`);
  e.target.value = '';
  loadTargetGanmet();
}

initAnevTargetGanmet();
