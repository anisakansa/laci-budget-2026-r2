// Laci — tampilan 7 halaman (hash routes) + semua kontrol yang bekerja.
//
// Setiap halaman dirender dari data.js lewat calc.js: tidak ada angka
// yang diketik dua kali. Kontrolnya nyata — tambah transaksi, tandai
// lunas, centang belanja, geser planner — dan total di seluruh situs
// ikut berubah. State tambahan pengguna disimpan di peramban saja.

import { FAMILY, INCOME, ENVELOPES, GROUPS, CATEGORY_COLORS, TRANSACTIONS, BILLS, GOALS, SHOPPING } from './data.js';
import {
  totalIncome, groupTotals, totalSpent, totalSaved, cashLeft,
  unpaidBills, cashAfterBills, categoryTotals, weeklySpending,
  goalProgress, allGoals, shoppingRemaining, planner, monthsToGoal,
  envelopeSpent,
} from './calc.js';
import { rupiah, rupiahShort, pct1, dateShort, dateLong } from './format.js';
import { donutChart, barChart, allocationBar } from './charts.js';

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function envelopeName(id) {
  const e = ENVELOPES.find((x) => x.id === id);
  return e ? e.name : id;
}

function groupOf(id) {
  return GROUPS.find((g) => g.id === id);
}

function kpi(label, value, sub) {
  return `<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></div>`;
}

// ---------------- Beranda ----------------
export function viewDashboard(state) {
  const income = totalIncome();
  const spent = totalSpent(state.transactions);
  const saved = totalSaved();
  const left = cashLeft(state.transactions);
  const unpaid = unpaidBills();
  const goals = allGoals();
  const weeks = weeklySpending(state.transactions);
  const cats = categoryTotals(state.transactions);
  const donutRows = Object.entries(cats)
    .map(([id, value]) => ({ id, value, color: CATEGORY_COLORS[id] || '#78716c' }))
    .sort((a, b) => b.value - a.value);
  const legend = donutRows
    .map(
      (r) =>
        `<li><span class="dot" style="background:${r.color}"></span><span class="lg-name">${envelopeName(r.id)}</span>` +
        `<span class="lg-val">${rupiah(r.value)}</span></li>`,
    )
    .join('');
  const top3 = [...state.transactions]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map(
      (t) =>
        `<li><span class="lg-name">${esc(t.desc)}</span><span class="lg-val">${rupiah(t.amount)}</span>` +
        `<span class="lg-sub">${dateShort(t.date)} · ${envelopeName(t.cat)}</span></li>`,
    )
    .join('');
  const lateBill = BILLS.find((b) => b.status === 'late');
  const goalRows = GOALS.map((g) => {
    const p = goalProgress(g);
    return `<div class="goal"><div class="goal-head"><span>${g.name}</span><b>${rupiah(g.saved)} / ${rupiah(g.target)} · ${pct1(p.pct)}</b></div>` +
      `<div class="bar"><span style="width:${p.pct.toFixed(1)}%"></span></div></div>`;
  }).join('');

  return `
  <header class="page-head">
    <h1>Beranda — November 2026</h1>
    <p class="lede">Halo, <b>${FAMILY.name}</b> · ${FAMILY.members} · ${FAMILY.city}. Hari ini <b>${FAMILY.today}</b>. Semua angka di bawah dihitung dari ${state.transactions.length} transaksi bulan ini.</p>
  </header>
  <section class="kpis">
    ${kpi('Penghasilan', rupiah(income), 'Gaji Budi, gaji Rahma, jualan online')}
    ${kpi('Belanja', rupiah(spent), state.transactions.length + ' transaksi · ' + pct1((spent / income) * 100) + ' dari penghasilan')}
    ${kpi('Ditabung', rupiah(saved), 'Dana darurat, liburan, laptop')}
    ${kpi('Sisa tunai', rupiah(left), 'Penghasilan − belanja − tabungan')}
  </section>
  <section class="grid3">
    <div class="card">
      <h2>Belanja per kategori</h2>
      <div class="donut-wrap">${donutChart(donutRows, spent, 168)}<ul class="legend">${legend}</ul></div>
    </div>
    <div class="stack">
      <div class="card">
        <h2>Tagihan berikutnya</h2>
        <p class="big-bill">${lateBill.name}</p>
        <p class="big-amount">${rupiah(lateBill.amount)}</p>
        <p class="muted">Total ${unpaid.count} tagihan belum dibayar: <b>${rupiah(unpaid.total)}</b> · <span class="red">${unpaid.lateCount} terlambat</span></p>
        <a class="btn" href="#/tagihan">Lihat semua tagihan</a>
      </div>
      <div class="card">
        <h2>Tujuan keluarga</h2>
        ${goalRows}
        <p class="muted">Terkumpul <b>${rupiah(goals.saved)}</b> dari ${rupiah(goals.target)} · ${pct1(goals.pct)}</p>
      </div>
    </div>
    <div class="stack">
      <div class="card">
        <h2>Belanja per minggu</h2>
        ${barChart(weeks, 360, 150)}
        <p class="muted">Paling boros minggu 15–21 Nov: ${rupiah(weeks[2].total)} — belanja bulanan jatuh di minggu itu.</p>
      </div>
      <div class="card">
        <h2>Pengeluaran terbesar</h2>
        <ul class="toplist">${top3}</ul>
      </div>
    </div>
  </section>`;
}

// ---------------- Anggaran (14 amplop) ----------------
export function viewBudget(state) {
  const income = totalIncome();
  const spentMap = envelopeSpent(state.transactions);
  const sections = GROUPS.map((g) => {
    const t = groupTotals(g.id, state.transactions);
    const cards = ENVELOPES.filter((e) => e.group === g.id)
      .map((e) => {
        const spent = spentMap[e.id];
        const p = (spent / e.budget) * 100;
        const over = spent > e.budget;
        const verb = g.id === 'tabungan' ? 'Disisihkan' : 'Terpakai';
        return `<article class="env ${over ? 'over' : ''}">
          <div class="env-head"><h3>${e.name}</h3><span>${verb} <b>${rupiah(spent)}</b> / ${rupiah(e.budget)}</span></div>
          <div class="bar"><span style="width:${Math.min(100, p).toFixed(1)}%"></span></div>
          <div class="env-foot"><span>${pct1(p)} dari amplop</span><span>Sisa ${rupiah(e.budget - spent)}</span></div>
        </article>`;
      })
      .join('');
    const verb = g.id === 'tabungan' ? 'disisihkan' : 'terpakai';
    return `<h2 class="group-head">${g.label.toUpperCase()} (${g.share}%) — ${rupiah(t.spent)} ${verb} dari ${rupiah(t.budget)} <span>· ${g.note}</span></h2>
    <div class="env-grid">${cards}</div>`;
  }).join('');

  return `
  <header class="page-head">
    <h1>Anggaran — 14 amplop</h1>
    <p class="lede">Metode amplop: penghasilan <b>${rupiah(income)}</b> dibagi ke 14 amplop sebelum dibelanjakan. Total anggaran <b>${rupiah(income)}</b> = seluruh penghasilan. Semua amplop masih dalam batas bulan ini.</p>
  </header>
  ${sections}`;
}

// ---------------- Transaksi ----------------
export function viewTransactions(state, filter) {
  const cats = categoryTotals();
  const rows = state.transactions
    .filter((t) => !filter || t.cat === filter)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = rows.reduce((s, t) => s + t.amount, 0);
  const options = ['<option value="">Semua kategori</option>']
    .concat(
      ENVELOPES.filter((e) => e.group !== 'tabungan').map(
        (e) => `<option value="${e.id}" ${filter === e.id ? 'selected' : ''}>${e.name}</option>`,
      ),
    )
    .join('');
  const body = rows
    .map(
      (t) =>
        `<tr><td>${dateShort(t.date)}</td><td>${esc(t.desc)}</td>` +
        `<td><span class="pill" style="background:${CATEGORY_COLORS[t.cat]}">${envelopeName(t.cat)}</span></td>` +
        `<td class="num">${rupiah(t.amount)}</td></tr>`,
    )
    .join('');

  return `
  <header class="page-head">
    <h1>Transaksi — November 2026</h1>
    <p class="lede">${state.transactions.length} transaksi · total <b>${rupiah(totalSpent(state.transactions))}</b>. Tambah transaksi di bawah — total, donat, dan amplop ikut berubah langsung.</p>
  </header>
  <div class="toolbar">
    <label>Kategori <select id="tx-filter">${options}</select></label>
    <span class="muted">${rows.length} baris · ${rupiah(total)}</span>
  </div>
  <form id="add-tx" class="card form-card">
    <h2>Tambah transaksi</h2>
    <div class="form-row">
      <label>Keterangan <input name="desc" required maxlength="80" placeholder="cth. Belanja sayur"></label>
      <label>Kategori <select name="cat">${ENVELOPES.filter((e) => e.group !== 'tabungan').map((e) => `<option value="${e.id}">${e.name}</option>`).join('')}</select></label>
      <label>Jumlah (Rp) <input name="amount" required inputmode="numeric" pattern="[0-9.]+" value="50000"></label>
      <button class="btn" type="submit">+ Tambah (${dateShort('2026-11-26')} 2026)</button>
    </div>
    <p class="muted">Transaksi baru tercatat tanggal ${FAMILY.today} (tanggal demo) dan tersimpan di peramban ini.</p>
  </form>
  <div class="card table-card">
    <table>
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
      <tbody>${body}</tbody>
    </table>
  </div>`;
}

// ---------------- Tagihan ----------------
export function viewBills(state) {
  const unpaid = unpaidBills();
  const rows = state.bills
    .map((b) => {
      const pill =
        b.status === 'paid'
          ? '<span class="pill green">Lunas</span>'
          : b.status === 'late'
            ? '<span class="pill red">Terlambat</span>'
            : '<span class="pill amber">Belum bayar</span>';
      const action =
        b.status === 'paid'
          ? `<span class="muted">${b.note}</span>`
          : `<button class="btn small" data-action="pay-bill" data-bill="${esc(b.name)}">Tandai lunas</button>`;
      return `<tr><td><b>${esc(b.name)}</b><br><span class="muted">${b.note}</span></td>` +
        `<td>${dateLong(b.due)}</td><td class="num">${rupiah(b.amount)}</td><td>${pill}</td><td>${action}</td></tr>`;
    })
    .join('');

  return `
  <header class="page-head">
    <h1>Tagihan — November 2026</h1>
    <p class="lede">${BILLS.length} tagihan bulan ini. Yang belum dibayar <b>${rupiah(unpaid.total)}</b> (${unpaid.count} tagihan, ${unpaid.lateCount} terlambat) — semuanya masih tertutup sisa tunai ${rupiah(cashLeft(state.transactions))}.</p>
  </header>
  <section class="kpis">
    ${kpi('Belum dibayar', rupiah(unpaid.total), unpaid.count + ' tagihan terbuka')}
    ${kpi('Terlambat', rupiah(unpaid.lateTotal), unpaid.lateCount + ' tagihan · denda menanti')}
    ${kpi('Sudah lunas', rupiah(BILLS.filter((b) => b.status === 'paid').reduce((s, b) => s + b.amount, 0)), '3 tagihan dibayar tepat waktu')}
    ${kpi('Sisa setelah lunas', rupiah(cashAfterBills(state.transactions)), 'Sisa tunai − semua tagihan terbuka')}
  </section>
  <div class="card table-card">
    <table>
      <thead><tr><th>Tagihan</th><th>Jatuh tempo</th><th class="num">Jumlah</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <p class="muted">Menandai lunas mengubah status, mengurangi "belum dibayar", dan menambah "sisa setelah lunas" — coba di Air PDAM di atas.</p>`;
}

// ---------------- Tujuan ----------------
export function viewGoals(state) {
  const all = allGoals();
  const cards = GOALS.map((g) => {
    const p = goalProgress(g);
    const months = monthsToGoal(g, g.monthly);
    return `<article class="card goal-card">
      <h2>${g.name}</h2>
      <p class="muted">${g.note}</p>
      <p class="big-amount">${rupiah(g.saved)} <span class="muted">dari ${rupiah(g.target)}</span></p>
      <div class="bar big"><span style="width:${p.pct.toFixed(1)}%"></span></div>
      <p><b>${pct1(p.pct)}</b> tercapai · kurang <b>${rupiah(p.left)}</b></p>
      <p class="muted">Setoran bulan ini ${rupiah(g.monthly)} · perkiraan tercapai ${months.toFixed(1).replace('.', ',')} bulan lagi.</p>
    </article>`;
  }).join('');

  return `
  <header class="page-head">
    <h1>Tujuan keluarga</h1>
    <p class="lede">Terkumpul <b>${rupiah(all.saved)}</b> dari ${rupiah(all.target)} · <b>${pct1(all.pct)}</b>. Setoran tiap tujuan diambil dari amplop tabungan bulan ini — ${rupiah(totalSaved())} per bulan.</p>
  </header>
  <div class="goal-grid">${cards}</div>
  <div class="card tip">
    <h2>Supaya lebih cepat sampai</h2>
    <p>Bulan ini amplop keinginan hanya terpakai ${rupiah(groupTotals('keinginan', state.transactions).spent)} dari ${rupiah(groupTotals('keinginan', state.transactions).budget)} — sisa ${rupiah(groupTotals('keinginan', state.transactions).remaining)} tidak terpakai. Kalau sisa itu dialihkan ke dana darurat, setorannya jadi ${rupiah(1500000 + groupTotals('keinginan', state.transactions).remaining)} per bulan dan dana darurat yang kurang ${rupiah(goalProgress(GOALS[0]).left)} tercapai dalam ${monthsToGoal(GOALS[0], 1500000 + groupTotals('keinginan', state.transactions).remaining).toFixed(1).replace('.', ',')} bulan — sekitar ${(monthsToGoal(GOALS[0], 1500000) - monthsToGoal(GOALS[0], 1500000 + groupTotals('keinginan', state.transactions).remaining)).toFixed(1).replace('.', ',')} bulan lebih cepat dari ${monthsToGoal(GOALS[0], 1500000).toFixed(1).replace('.', ',')} bulan.</p>
  </div>`;
}

// ---------------- Belanja (daftar belanja) ----------------
export function viewShopping(state) {
  const rem = shoppingRemaining(state.shopping);
  const spentMap = envelopeSpent(state.transactions);
  const dapurLeft = ENVELOPES.find((e) => e.id === 'dapur').budget - spentMap.dapur;
  const jajanLeft = ENVELOPES.find((e) => e.id === 'jajan').budget - spentMap.jajan;
  const items = state.shopping
    .map(
      (s) =>
        `<li><label><input type="checkbox" data-action="toggle-shop" data-item="${esc(s.item)}" ${s.done ? 'checked' : ''}>` +
        `<span class="shop-name">${esc(s.item)}</span><span class="shop-est">${rupiah(s.est)}</span></label></li>`,
    )
    .join('');

  return `
  <header class="page-head">
    <h1>Belanja — minggu ini</h1>
    <p class="lede">Daftar belanja 27 Nov – 3 Des. Centang yang sudah dibeli — sisa belanja dan total ikut berubah. Perkiraan total <b>${rupiah(rem.est)}</b>, masih tertutup sisa amplop Dapur ${rupiah(dapurLeft)} + Jajan ${rupiah(jajanLeft)} = ${rupiah(dapurLeft + jajanLeft)}.</p>
  </header>
  <section class="kpis">
    ${kpi('Terbeli', rem.done + ' dari ' + rem.total, 'item sudah dicentang')}
    ${kpi('Sisa belanja', rupiah(rem.estOpen), 'dari perkiraan ' + rupiah(rem.est))}
    ${kpi('Sisa amplop Dapur', rupiah(dapurLeft), 'dari ' + rupiah(ENVELOPES.find((e) => e.id === 'dapur').budget))}
    ${kpi('Sisa amplop Jajan', rupiah(jajanLeft), 'dari ' + rupiah(ENVELOPES.find((e) => e.id === 'jajan').budget))}
  </section>
  <div class="card">
    <h2>Daftar belanja</h2>
    <ul class="shop-list">${items}</ul>
  </div>
  <div class="card tip">
    <h2>Aturan belanja ala Laci</h2>
    <p>Belanja hanya dari amplopnya: kebutuhan dapur dari amplop Dapur, jajan dari amplop Jajan. Kalau satu amplop habis, ambil dari amplop keinginan lain — jangan dari amplop tabungan.</p>
  </div>`;
}

// ---------------- Planner 50/30/20 ----------------
export function viewPlanner(state) {
  const p = state.planner;
  const alloc = planner(p.income, p.needs, p.wants, p.save);
  const real = {
    needs: groupTotals('kebutuhan', state.transactions),
    wants: groupTotals('keinginan', state.transactions),
    save: groupTotals('tabungan', state.transactions),
  };
  const rows = [
    { label: 'Kebutuhan', plan: alloc.needs, real: real.needs.spent, color: '#166534' },
    { label: 'Keinginan', plan: alloc.wants, real: real.wants.spent, color: '#d97706' },
    { label: 'Tabungan', plan: alloc.save, real: real.save.spent, color: '#2563eb' },
  ]
    .map((r) => {
      const diff = r.plan - r.real;
      const verdict = diff > 0 ? `Hemat ${rupiah(diff)}` : diff < 0 ? `Lewat ${rupiah(-diff)}` : 'Tepat';
      return `<tr><td><span class="dot" style="background:${r.color}"></span> ${r.label}</td>` +
        `<td class="num">${rupiah(r.plan)}</td><td class="num">${rupiah(r.real)}</td>` +
        `<td class="num ${diff >= 0 ? 'green' : 'red'}">${verdict}</td></tr>`;
    })
    .join('');
  const sliders = [
    { key: 'needs', label: 'Kebutuhan', color: '#166534' },
    { key: 'wants', label: 'Keinginan', color: '#d97706' },
    { key: 'save', label: 'Tabungan', color: '#2563eb' },
  ]
    .map(
      (s) =>
        `<div class="slider-row"><label>${s.label} <b id="planner-${s.key}-val">${p[s.key]}%</b></label>` +
        `<input type="range" min="0" max="100" value="${p[s.key]}" data-planner="${s.key}" aria-label="${s.label}">` +
        `<span class="slider-amt" id="planner-${s.key}-amt">${rupiah(alloc[s.key === 'needs' ? 'needs' : s.key === 'wants' ? 'wants' : 'save'])}</span></div>`,
    )
    .join('');

  return `
  <header class="page-head">
    <h1>Planner 50/30/20</h1>
    <p class="lede">Aturan 50/30/20: 50% penghasilan untuk kebutuhan, 30% keinginan, 20% tabungan. Geser pembagiannya di bawah — alokasi rupiah ikut berubah langsung.</p>
  </header>
  <div class="planner-grid">
    <div class="card">
      <h2>Atur pembagianmu</h2>
      <label class="income-row">Penghasilan per bulan (Rp)
        <input id="planner-income" type="number" min="0" step="50000" value="${p.income}">
      </label>
      ${sliders}
      <p class="muted">Total pembagian: <b id="planner-total">${p.needs + p.wants + p.save}%</b> — harus 100%. Kalau digeser melewati 100%, tabungan menyesuaikan otomatis.</p>
      <div class="alloc-bars">
        <div>${allocationBar((alloc.needs / p.income) * 100, '#166534')} Kebutuhan · ${rupiah(alloc.needs)}</div>
        <div>${allocationBar((alloc.wants / p.income) * 100, '#d97706')} Keinginan · ${rupiah(alloc.wants)}</div>
        <div>${allocationBar((alloc.save / p.income) * 100, '#2563eb')} Tabungan · ${rupiah(alloc.save)}</div>
      </div>
    </div>
    <div class="card">
      <h2>Rencana vs nyata — November 2026</h2>
      <table>
        <thead><tr><th>Kelompok</th><th class="num">Rencana</th><th class="num">Nyata</th><th class="num">Selisih</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="muted">Bulan ini keluarga Budi &amp; Rahma hemat ${rupiah((alloc.needs - real.needs.spent) + (alloc.wants - real.wants.spent))} dari rencana — sebagian besar dari amplop keinginan yang hanya terpakai ${pct1((real.wants.spent / alloc.wants) * 100)}.</p>
    </div>
  </div>
  <div class="card tip">
    <h2>Tiga angka yang patut diingat</h2>
    <p>Hemat <b>Rp200.000</b> per bulan dari jajan = <b>${rupiah(200000 * 12)}</b> setahun. Naikkan tabungan 5% dari penghasilan (${rupiah(totalIncome() * 0.05)} per bulan) = <b>${rupiah(totalIncome() * 0.05 * 12)}</b> setahun. Dan satu amplop yang kosong bukan kegagalan — itu tandanya anggarannya bekerja: uangnya memang sudah dijatah.</p>
  </div>`;
}
