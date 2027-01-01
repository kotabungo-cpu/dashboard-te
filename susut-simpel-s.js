// ==========================================
// MODUL KHUSUS: SUSUT - SIMPEL-S
// Submenu: Formula Jogja, Duppont Chart, Asset, Neraca, Data LF, Emin, PSSD, Rekap
// ==========================================

const simpelSTabs = [
  { id: 'formula-jogja', label: 'Formula Jogja' },
  { id: 'duppont-chart', label: 'Duppont Chart' },
  { id: 'asset', label: 'Asset' },
  { id: 'neraca', label: 'Neraca' },
  { id: 'data-lf', label: 'Data LF' },
  { id: 'emin', label: 'Emin' },
  { id: 'pssd', label: 'PSSD' },
  { id: 'rekap-distribusi', label: 'Rekap: Distribusi' },
  { id: 'rekap-jaringan', label: 'Rekap: Jaringan' }
];

let activeSimpelSTab = 'formula-jogja';
let simpelSChart = null;

function initSimpelS() {
  const el = document.getElementById('sec-simpel-s');
  el.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 class="text-xl font-bold font-hud text-cyan-300">SIMPEL-S</h2>
          <p class="text-xs text-slate-400">Monitoring & Trend Susut (Formula Jogja sampai Rekap)</p>
        </div>
        <button onclick="openSimpelSModal()" class="bg-cyan-600 hover:bg-cyan-500 px-4 py-2 rounded-lg text-xs font-medium">
          ➕ Input Data Submenu
        </button>
      </div>

      <!-- TAB SUBMENU SIMPEL-S -->
      <div class="flex flex-wrap gap-2">
        ${simpelSTabs.map(t => `
          <button id="stab-${t.id}" onclick="switchSimpelSTab('${t.id}')" class="px-3 py-1.5 rounded-lg text-xs border border-cyan-500/30 bg-slate-900/60 hover:bg-cyan-950/60 transition">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <!-- TREND GRAFIK RINGKASAN -->
      <div class="card p-4">
        <div class="text-xs font-hud text-cyan-300 mb-3" id="simpel-s-title">TREND: FORMULA JOGJA</div>
        <div class="h-52"><canvas id="chartSimpelS"></canvas></div>
      </div>

      <!-- TABEL DATA SUBMENU -->
      <div class="card overflow-hidden">
        <div class="p-3 border-b border-cyan-500/20 flex justify-between items-center">
          <span class="text-xs text-cyan-200">Data tersimpan di Supabase (<code>susut_simpel_s</code>)</span>
          <span id="simpel-s-status" class="text-xs text-slate-400">-</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left whitespace-nowrap">
            <thead class="bg-slate-900/80 text-cyan-200 uppercase">
              <tr>
                <th class="p-3">PERIODE</th>
                <th class="p-3">VARIABEL</th>
                <th class="p-3 text-right">NILAI</th>
                <th class="p-3">SATUAN</th>
                <th class="p-3">CATATAN</th>
              </tr>
            </thead>
            <tbody id="simpel-s-tbody" class="divide-y divide-slate-800"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL INPUT -->
    <div id="simpel-s-modal" class="hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div class="card w-full max-w-md p-6">
        <h3 class="text-base font-bold font-hud text-cyan-300 mb-4">Input Data SIMPEL-S</h3>
        <form onsubmit="saveSimpelS(event)" class="space-y-3 text-xs">
          <select name="submenu" id="simpel-s-select-sub" class="w-full bg-slate-900 border border-slate-700 p-2 rounded">
            ${simpelSTabs.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}
          </select>
          <input name="periode" placeholder="Periode (cth: 2026-11)" class="w-full bg-slate-900 border border-slate-700 p-2 rounded" required>
          <input name="variabel" placeholder="Variabel (cth: Realisasi Susut)" class="w-full bg-slate-900 border border-slate-700 p-2 rounded" required>
          <input name="nilai" type="number" step="any" placeholder="Nilai" class="w-full bg-slate-900 border border-slate-700 p-2 rounded" required>
          <input name="satuan" placeholder="Satuan (cth: % / kWh / kms)" class="w-full bg-slate-900 border border-slate-700 p-2 rounded">
          <input name="catatan" placeholder="Catatan opsional" class="w-full bg-slate-900 border border-slate-700 p-2 rounded">
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeSimpelSModal()" class="px-4 py-2 rounded bg-slate-700">Batal</button>
            <button type="submit" class="px-4 py-2 rounded bg-cyan-600 font-medium">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  switchSimpelSTab('formula-jogja');
}

function openSimpelSModal() {
  document.getElementById('simpel-s-select-sub').value = activeSimpelSTab;
  document.getElementById('simpel-s-modal').classList.remove('hidden');
}
function closeSimpelSModal() { document.getElementById('simpel-s-modal').classList.add('hidden'); }

async function switchSimpelSTab(tabId) {
  activeSimpelSTab = tabId;
  simpelSTabs.forEach(t => {
    const b = document.getElementById('stab-' + t.id);
    if (!b) return;
    b.classList.toggle('bg-cyan-900/80', t.id === tabId);
    b.classList.toggle('text-cyan-200', t.id === tabId);
  });
  const label = simpelSTabs.find(t => t.id === tabId)?.label || tabId;
  document.getElementById('simpel-s-title').innerText = 'TREND: ' + label.toUpperCase();

  const { data, error } = await db.from('susut_simpel_s').select('*').eq('submenu', tabId).order('periode', { ascending: true });
  if (error) { document.getElementById('simpel-s-status').innerText = 'Error: ' + error.message; return; }
  const rows = data || [];
  document.getElementById('simpel-s-status').innerText = `${rows.length} baris`;
  document.getElementById('simpel-s-tbody').innerHTML = rows.map(r => `
    <tr class="hover:bg-cyan-950/30">
      <td class="p-3">${r.periode}</td>
      <td class="p-3 text-cyan-200">${r.variabel}</td>
      <td class="p-3 text-right font-mono font-bold">${Number(r.nilai).toLocaleString('id-ID')}</td>
      <td class="p-3">${r.satuan || '-'}</td>
      <td class="p-3 text-slate-400">${r.catatan || '-'}</td>
    </tr>
  `).join('');

  const ctx = document.getElementById('chartSimpelS').getContext('2d');
  if (simpelSChart) simpelSChart.destroy();
  simpelSChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: rows.map(r => r.periode),
      datasets: [{
        label: label,
        data: rows.map(r => Number(r.nilai)),
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34,211,238,0.15)',
        tension: 0.35,
        fill: true
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.12)' } }
      }
    }
  });
}

async function saveSimpelS(e) {
  e.preventDefault();
  const obj = Object.fromEntries(new FormData(e.target).entries());
  obj.nilai = parseFloat(obj.nilai) || 0;
  const { error } = await db.from('susut_simpel_s').insert([obj]);
  if (error) return alert('Gagal simpan: ' + error.message);
  closeSimpelSModal();
  e.target.reset();
  switchSimpelSTab(obj.submenu);
}

initSimpelS();
