// ==========================================
// MODUL KHUSUS: MAIN DASHBOARD (COMMAND CENTER)
// ==========================================

let mainChartBar = null;
let mainChartDoughnut = null;

function initMainDashboard() {
  const el = document.getElementById('sec-main-dashboard');
  el.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 class="text-xl font-bold font-hud text-cyan-300">MAIN DASHBOARD</h2>
          <p class="text-xs text-slate-400">Rangkuman realtime seluruh data operasional Transaksi Energi dari Supabase</p>
        </div>
        <button onclick="loadMainDashboardData()" class="px-4 py-2 rounded-lg text-xs font-medium border border-cyan-400/50 bg-cyan-950/60 hover:bg-cyan-900/70 text-cyan-200 transition">
          🔄 Refresh Ringkasan
        </button>
      </div>

      <!-- GRID UTAMA 3 KOLOM SEPERTI REFERENSI HUD -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">

        <!-- KOLOM KIRI -->
        <div class="lg:col-span-4 space-y-4 flex flex-col">
          <div class="card p-4 flex-1">
            <div class="text-xs font-hud text-cyan-300 mb-3 flex items-center gap-2">▸ RINGKASAN VOLUME DATA</div>
            <div class="h-52"><canvas id="chartMainBar"></canvas></div>
          </div>
          <div class="card p-4">
            <div class="text-xs font-hud text-cyan-300 mb-2">▸ STATUS PER MODUL</div>
            <table class="w-full text-xs text-left">
              <thead class="text-cyan-200/70 border-b border-cyan-500/25">
                <tr>
                  <th class="py-1.5">MODUL</th>
                  <th class="py-1.5 text-right">JUMLAH</th>
                </tr>
              </thead>
              <tbody id="main-summary-tbody" class="divide-y divide-slate-800/70"></tbody>
            </table>
          </div>
        </div>

        <!-- KOLOM TENGAH (ORB PUSAT & 6 INDIKATOR) -->
        <div class="lg:col-span-4 card p-5 flex flex-col items-center justify-center relative overflow-hidden">
          <div class="grid grid-cols-2 gap-3 w-full items-center my-auto">
            <!-- Indikator Kiri -->
            <div class="space-y-3 text-right pr-2">
              <div onclick="showMenu('progres-p2tl')" class="cursor-pointer border-b border-cyan-400/40 pb-1 hover:border-cyan-300">
                <div class="text-[10px] text-cyan-200/70">PROGRES P2TL</div>
                <div id="orb-p2tl" class="text-lg font-bold font-hud text-cyan-300">0</div>
              </div>
              <div onclick="showMenu('progres-surat')" class="cursor-pointer border-b border-cyan-400/40 pb-1 hover:border-cyan-300">
                <div class="text-[10px] text-cyan-200/70">PROGRES SURAT</div>
                <div id="orb-surat" class="text-lg font-bold font-hud text-amber-300">0</div>
              </div>
              <div onclick="showMenu('har-sbl')" class="cursor-pointer border-b border-cyan-400/40 pb-1 hover:border-cyan-300">
                <div class="text-[10px] text-cyan-200/70">HAR SBL TE BKT</div>
                <div id="orb-sbl" class="text-lg font-bold font-hud text-rose-300">0</div>
              </div>
            </div>

            <!-- Indikator Kanan -->
            <div class="space-y-3 text-left pl-2">
              <div onclick="showMenu('ganmet-pasca')" class="cursor-pointer border-b border-cyan-400/40 pb-1 hover:border-cyan-300">
                <div class="text-[10px] text-cyan-200/70">GANMET PASCA</div>
                <div id="orb-pasca" class="text-lg font-bold font-hud text-emerald-300">0</div>
              </div>
              <div onclick="showMenu('ganmet-pra')" class="cursor-pointer border-b border-cyan-400/40 pb-1 hover:border-cyan-300">
                <div class="text-[10px] text-cyan-200/70">GANMET PRA</div>
                <div id="orb-pra" class="text-lg font-bold font-hud text-indigo-300">0</div>
              </div>
              <div onclick="showMenu('material-te')" class="cursor-pointer border-b border-cyan-400/40 pb-1 hover:border-cyan-300">
                <div class="text-[10px] text-cyan-200/70">MATERIAL TE</div>
                <div id="orb-material" class="text-lg font-bold font-hud text-sky-300">0</div>
              </div>
            </div>
          </div>

          <!-- ORB UTAMA -->
          <div class="relative flex items-center justify-center mt-4 mb-2">
            <div class="hud-ring absolute w-48 h-48 rounded-full"></div>
            <div class="hud-orb flex flex-col items-center justify-center text-center z-10">
              <span class="text-[10px] text-cyan-100/80 uppercase tracking-widest">Total Data</span>
              <span id="orb-grand-total" class="text-3xl font-bold font-hud text-white mt-0.5">0</span>
              <span class="text-[10px] text-cyan-200/80 mt-0.5">ALL MODULES</span>
            </div>
          </div>
        </div>

        <!-- KOLOM KANAN -->
        <div class="lg:col-span-4 space-y-4 flex flex-col">
          <div class="card p-4 flex-1">
            <div class="text-xs font-hud text-cyan-300 mb-3 flex items-center gap-2">▸ PROPORSI OPERASIONAL</div>
            <div class="h-52 flex items-center justify-center"><canvas id="chartMainDoughnut"></canvas></div>
          </div>
          <div class="card p-4">
            <div class="text-xs font-hud text-cyan-300 mb-2">▸ STATUS KENDALA & MATERIAL</div>
            <div class="grid grid-cols-2 gap-3 text-center">
              <div onclick="showMenu('ganmet-tidak-mau')" class="cursor-pointer p-2.5 rounded-lg bg-slate-900/70 border border-amber-500/30 hover:border-amber-400">
                <p class="text-[10px] text-slate-400">GANMET TIDAK MAU</p>
                <p id="card-tidak-mau" class="text-xl font-bold font-hud text-amber-400 mt-1">0</p>
              </div>
              <div onclick="showMenu('material-te')" class="cursor-pointer p-2.5 rounded-lg bg-slate-900/70 border border-cyan-500/30 hover:border-cyan-400">
                <p class="text-[10px] text-slate-400">TOTAL MATERIAL TE</p>
                <p id="card-material-te" class="text-xl font-bold font-hud text-cyan-300 mt-1">0</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL EVALUASI BAWAH (SEPERTI "Monthly Evaluation Report") -->
      <div class="card p-4">
        <div class="text-xs font-hud text-cyan-300 mb-3">▸ EXECUTIVE SUMMARY & QUICK INSIGHTS</div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-900/60 border border-cyan-500/20 flex gap-3 items-start">
            <span class="px-2 py-1 rounded bg-cyan-900/80 text-cyan-300 font-hud font-bold">01</span>
            <div>
              <p class="font-semibold text-slate-100">Aktivitas P2TL & Surat</p>
              <p id="insight-p2tl" class="text-slate-400 mt-0.5">Menghitung total realisasi P2TL dan surat...</p>
            </div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900/60 border border-cyan-500/20 flex gap-3 items-start">
            <span class="px-2 py-1 rounded bg-emerald-900/80 text-emerald-300 font-hud font-bold">02</span>
            <div>
              <p class="font-semibold text-slate-100">Realisasi Ganti Meter</p>
              <p id="insight-ganmet" class="text-slate-400 mt-0.5">Menghitung realisasi pasca, pra, & SBL...</p>
            </div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900/60 border border-cyan-500/20 flex gap-3 items-start">
            <span class="px-2 py-1 rounded bg-amber-900/80 text-amber-300 font-hud font-bold">03</span>
            <div>
              <p class="font-semibold text-slate-100">Material & Tindak Lanjut</p>
              <p id="insight-material" class="text-slate-400 mt-0.5">Menghitung stok material & kendala lapangan...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  loadMainDashboardData();
}

async function countRows(table) {
  const { count, error } = await db.from(table).select('*', { count: 'exact', head: true });
  if (error) return 0;
  return count || 0;
}

async function loadMainDashboardData() {
  const [p2tl, surat, sbl, pasca, pra, tidakMau, material] = await Promise.all([
    countRows('progress_p2tl'),
    countRows('progres_surat'),
    countRows('data_har_sbl_te_bkt'),
    countRows('ganmet_pasca'),
    countRows('ganmet_pra'),
    countRows('ganmet_tidak_mau'),
    countRows('material_te')
  ]);

  const total = p2tl + surat + sbl + pasca + pra + tidakMau + material;

  // Update angka di Orb & Kartu
  document.getElementById('orb-p2tl').innerText = p2tl;
  document.getElementById('orb-surat').innerText = surat;
  document.getElementById('orb-sbl').innerText = sbl;
  document.getElementById('orb-pasca').innerText = pasca;
  document.getElementById('orb-pra').innerText = pra;
  document.getElementById('orb-material').innerText = material;
  document.getElementById('orb-grand-total').innerText = total;
  document.getElementById('card-tidak-mau').innerText = tidakMau;
  document.getElementById('card-material-te').innerText = material;

  // Update Tabel Ringkasan
  const rows = [
    ['PROGRES P2TL', p2tl],
    ['PROGRES SURAT', surat],
    ['DATA HAR SBL TE BKT', sbl],
    ['GANMET PASCA', pasca],
    ['GANMET PRA', pra],
    ['GANMET TIDAK MAU', tidakMau],
    ['MATERIAL TE', material]
  ];
  document.getElementById('main-summary-tbody').innerHTML = rows.map(([label, val]) => `
    <tr class="hover:bg-cyan-950/30">
      <td class="py-1.5 text-slate-300">${label}</td>
      <td class="py-1.5 text-right font-mono font-bold text-cyan-300">${val}</td>
    </tr>
  `).join('');

  // Update Insights Bawah
  document.getElementById('insight-p2tl').innerText = `Tercatat ${p2tl} data P2TL dan ${surat} data Progres Surat di database.`;
  document.getElementById('insight-ganmet').innerText = `Total ${pasca + pra} ganti meter selesai (${pasca} Pasca, ${pra} Pra) dan ${sbl} kasus SBL.`;
  document.getElementById('insight-material').innerText = `${material} item Material TE tercatat; ${tidakMau} pelanggan kendala tidak mau ganti meter.`;

  // Render Bar Chart
  const ctxBar = document.getElementById('chartMainBar').getContext('2d');
  if (mainChartBar) mainChartBar.destroy();
  mainChartBar = new Chart(ctxBar, {
    type: 'bar',
    data: {
      labels: ['P2TL', 'Surat', 'SBL', 'Pasca', 'Pra', 'Tdk Mau', 'Material'],
      datasets: [{
        label: 'Jumlah Data',
        data: [p2tl, surat, sbl, pasca, pra, tidakMau, material],
        backgroundColor: ['#22d3ee', '#f59e0b', '#fb7185', '#34d399', '#818cf8', '#fbbf24', '#38bdf8'],
        borderRadius: 4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { display: false } },
        y: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.12)' } }
      }
    }
  });

  // Render Doughnut Chart
  const ctxD = document.getElementById('chartMainDoughnut').getContext('2d');
  if (mainChartDoughnut) mainChartDoughnut.destroy();
  mainChartDoughnut = new Chart(ctxD, {
    type: 'doughnut',
    data: {
      labels: ['P2TL & Surat', 'Ganti Meter', 'SBL & Kendala', 'Material TE'],
      datasets: [{
        data: [p2tl + surat, pasca + pra, sbl + tidakMau, material],
        backgroundColor: ['#22d3ee', '#34d399', '#f59e0b', '#6366f1'],
        borderColor: '#040d14',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 10 }, boxWidth: 10 } }
      }
    }
  });
}

initMainDashboard();
