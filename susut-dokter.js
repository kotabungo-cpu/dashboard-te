// ==========================================
// MODUL KHUSUS: DOKTER SUSUT (SIMULASI & DIAGNOSA)
// ==========================================

function initDokterSusut() {
  const el = document.getElementById('sec-dokter-susut');
  el.innerHTML = `
    <div class="space-y-5">
      <div>
        <h2 class="text-xl font-bold font-hud text-cyan-300">DOKTER SUSUT</h2>
        <p class="text-xs text-slate-400">Simulasi matematis Formula Jogja & diagnosa otomatis selisih aset antar 2 periode</p>
      </div>

      <!-- FORM SIMULASI & DIAGNOSA -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-5 card p-5 space-y-3 text-xs">
          <div class="text-xs font-hud text-cyan-300 mb-1">▸ PARAMETER INPUT (PERIODE 1 VS PERIODE 2)</div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="text-slate-400">Jml Penyulang P1</label>
              <input id="ds-penyulang-1" type="number" value="5" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Jml Penyulang P2</label>
              <input id="ds-penyulang-2" type="number" value="5" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Panjang JTM P1 (kms)</label>
              <input id="ds-jtm-1" type="number" step="0.01" value="463.98" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Panjang JTM P2 (kms)</label>
              <input id="ds-jtm-2" type="number" step="0.01" value="458.96" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Penerimaan kWh</label>
              <input id="ds-terima" type="number" value="25283591" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Penjualan Total kWh</label>
              <input id="ds-jual" type="number" value="14520766" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Kirim Unit Lain kWh</label>
              <input id="ds-kirim" type="number" value="8719500" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
            <div>
              <label class="text-slate-400">Susut Teknis (%)</label>
              <input id="ds-teknis" type="number" step="0.01" value="8.35" class="w-full bg-slate-900 border border-slate-700 p-2 rounded mt-1">
            </div>
          </div>
          <button onclick="jalankanDiagnosaDokterSusut()" class="w-full mt-2 bg-cyan-600 hover:bg-cyan-500 py-2.5 rounded-lg font-hud text-xs font-bold tracking-wider">
            🩺 JALANKAN DIAGNOSA OTOMATIS
          </button>
        </div>

        <!-- HASIL DIAGNOSA -->
        <div class="lg:col-span-7 card p-5 flex flex-col justify-between space-y-4">
          <div class="text-xs font-hud text-cyan-300">▸ HASIL PERHITUNGAN & DIAGNOSA</div>
          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="p-3 rounded-lg bg-slate-900/70 border border-cyan-500/30">
              <p class="text-[10px] text-slate-400">SUSUT TOTAL (%)</p>
              <p id="ds-out-total" class="text-2xl font-bold font-hud text-cyan-300 mt-1">-</p>
            </div>
            <div class="p-3 rounded-lg bg-slate-900/70 border border-emerald-500/30">
              <p class="text-[10px] text-slate-400">SUSUT TEKNIS (%)</p>
              <p id="ds-out-teknis" class="text-2xl font-bold font-hud text-emerald-300 mt-1">-</p>
            </div>
            <div class="p-3 rounded-lg bg-slate-900/70 border border-amber-500/30">
              <p class="text-[10px] text-slate-400">SUSUT NON-TEKNIS (%)</p>
              <p id="ds-out-nonteknis" class="text-2xl font-bold font-hud text-amber-300 mt-1">-</p>
            </div>
          </div>
          <div id="ds-diagnosa-box" class="space-y-2 text-xs text-slate-300 bg-slate-900/60 p-4 rounded-lg border border-cyan-500/20">
            Klik tombol <b>Jalankan Diagnosa Otomatis</b> untuk melihat analisis selisih penyulang, JTM, dan susut.
          </div>
        </div>
      </div>
    </div>
  `;
}

function jalankanDiagnosaDokterSusut() {
  const p1 = Number(document.getElementById('ds-penyulang-1').value || 0);
  const p2 = Number(document.getElementById('ds-penyulang-2').value || 0);
  const jtm1 = Number(document.getElementById('ds-jtm-1').value || 0);
  const jtm2 = Number(document.getElementById('ds-jtm-2').value || 0);
  const terima = Number(document.getElementById('ds-terima').value || 0);
  const jual = Number(document.getElementById('ds-jual').value || 0);
  const kirim = Number(document.getElementById('ds-kirim').value || 0);
  const teknis = Number(document.getElementById('ds-teknis').value || 0);

  const susutKwh = terima - jual - kirim;
  const susutTotalPct = terima > 0 ? (susutKwh / terima) * 100 : 0;
  const nonTeknisPct = susutTotalPct - teknis;

  document.getElementById('ds-out-total').innerText = susutTotalPct.toFixed(2) + '%';
  document.getElementById('ds-out-teknis').innerText = teknis.toFixed(2) + '%';
  document.getElementById('ds-out-nonteknis').innerText = nonTeknisPct.toFixed(2) + '%';

  const notes = [];
  if (p1 === p2) {
    notes.push(`<p>✅ <b>Penyulang:</b> Jumlah penyulang 2 periode tersebut sama (${p1}), <b>normal</b>.</p>`);
  } else {
    notes.push(`<p>⚠️ <b>Penyulang:</b> Terdapat selisih jumlah penyulang sebesar <b>${Math.abs(p1 - p2)}</b> (${p1} vs ${p2}). Cek kembali data penyulangnya.</p>`);
  }

  const selisihJtm = Math.abs(jtm1 - jtm2);
  const pctJtm = jtm1 > 0 ? (selisihJtm / jtm1) * 100 : 0;
  if (selisihJtm === 0) {
    notes.push(`<p>✅ <b>Panjang JTM:</b> Tidak terdapat selisih pada 2 periode tersebut.</p>`);
  } else if (pctJtm > 1) {
    notes.push(`<p>⚠️ <b>Panjang JTM:</b> Selisih panjang JTM melebihi 1% (${pctJtm.toFixed(2)}%) dengan selisih <b>${selisihJtm.toFixed(2)} kms</b>.</p>`);
  } else {
    notes.push(`<p>ℹ️ <b>Panjang JTM:</b> Terdapat selisih kecil ${selisihJtm.toFixed(2)} kms (${pctJtm.toFixed(2)}%), masih di bawah ambang 1%.</p>`);
  }

  notes.push(`<p>📊 <b>Analisis Susut:</b> Total kWh susut sebesar <b>${susutKwh.toLocaleString('id-ID')} kWh</b> (${susutTotalPct.toFixed(2)}%). Non-teknis terhitung <b>${nonTeknisPct.toFixed(2)}%</b>.</p>`);
  document.getElementById('ds-diagnosa-box').innerHTML = notes.join('');
}

initDokterSusut();
