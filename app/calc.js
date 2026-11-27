// Laci — semua angka turunan dihitung dari data.js, tidak ditulis manual.
//
// Aturannya satu: angka yang tampil di situs HARUS sama dengan hasil
// penjumlahan datanya. Kalau data berubah, tampilan ikut berubah —
// tidak ada angka "tempelan" yang bisa bertentangan dengan sumbernya.

import { INCOME, ENVELOPES, TRANSACTIONS, BILLS, GOALS, SHOPPING } from './data.js';

export function totalIncome() {
  return INCOME.reduce((s, x) => s + x.amount, 0);
}

// Jumlah transaksi per kategori — dipakai untuk memeriksa bahwa
// "terpakai" tiap amplop sama dengan jumlah transaksinya.
export function categoryTotals(tx = TRANSACTIONS) {
  const out = {};
  for (const t of tx) out[t.cat] = (out[t.cat] || 0) + t.amount;
  return out;
}

// Terpakai tiap amplop dari daftar transaksi yang sedang berlaku
// (bukan dari angka statis): amplop kebutuhan/keinginan mengikuti
// jumlah transaksi kategorinya; amplop tabungan mengikuti setoran.
export function envelopeSpent(tx = TRANSACTIONS) {
  const cats = categoryTotals(tx);
  const out = {};
  for (const e of ENVELOPES) out[e.id] = e.group === 'tabungan' ? e.spent : (cats[e.id] || 0);
  return out;
}

export function groupTotals(groupId, tx = TRANSACTIONS) {
  const spentMap = envelopeSpent(tx);
  const rows = ENVELOPES.filter((e) => e.group === groupId);
  const budget = rows.reduce((s, e) => s + e.budget, 0);
  const spent = rows.reduce((s, e) => s + spentMap[e.id], 0);
  return { budget, spent, remaining: budget - spent, count: rows.length };
}

// Belanja = semua yang keluar dari amplop kebutuhan + keinginan.
export function totalSpent(tx = TRANSACTIONS) {
  return groupTotals('kebutuhan', tx).spent + groupTotals('keinginan', tx).spent;
}

// Yang disisihkan ke tabungan bulan ini.
export function totalSaved() {
  return groupTotals('tabungan').spent;
}

// Sisa tunai = penghasilan - belanja - tabungan.
export function cashLeft(tx = TRANSACTIONS) {
  return totalIncome() - totalSpent(tx) - totalSaved();
}

export function unpaidBills() {
  const open = BILLS.filter((b) => b.status !== 'paid');
  const late = BILLS.filter((b) => b.status === 'late');
  return {
    count: open.length,
    total: open.reduce((s, b) => s + b.amount, 0),
    lateCount: late.length,
    lateTotal: late.reduce((s, b) => s + b.amount, 0),
  };
}

// Sisa tunai kalau semua tagihan yang masih terbuka dibayar sekarang.
export function cashAfterBills(tx = TRANSACTIONS) {
  return cashLeft(tx) - unpaidBills().total;
}

// Belanja per minggu kalender (1–7, 8–14, 15–21, 22–26 November).
export function weeklySpending(tx = TRANSACTIONS) {
  const weeks = [
    { label: '1–7 Nov', total: 0 },
    { label: '8–14 Nov', total: 0 },
    { label: '15–21 Nov', total: 0 },
    { label: '22–26 Nov', total: 0 },
  ];
  for (const t of tx) {
    const day = Number(t.date.slice(8, 10));
    const i = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
    weeks[i].total += t.amount;
  }
  return weeks;
}

export function goalProgress(g) {
  return { pct: (g.saved / g.target) * 100, left: g.target - g.saved };
}

export function allGoals() {
  const saved = GOALS.reduce((s, g) => s + g.saved, 0);
  const target = GOALS.reduce((s, g) => s + g.target, 0);
  return { saved, target, pct: (saved / target) * 100 };
}

// Sisa belanja: item yang belum dicentang + perkiraan harganya.
export function shoppingRemaining(list = SHOPPING) {
  const open = list.filter((s) => !s.done);
  return {
    done: list.length - open.length,
    total: list.length,
    est: list.reduce((s, x) => s + x.est, 0),
    estOpen: open.reduce((s, x) => s + x.est, 0),
  };
}

// Planner 50/30/20: alokasi dari penghasilan dan tiga persentase.
export function planner(income, needsPct, wantsPct, savePct) {
  const needs = Math.round((income * needsPct) / 100);
  const wants = Math.round((income * wantsPct) / 100);
  const save = Math.round((income * savePct) / 100);
  return { needs, wants, save, total: needs + wants + save };
}

// Berapa bulan sampai tujuan tercapai pada setoran bulanan tertentu.
export function monthsToGoal(goal, monthly) {
  if (monthly <= 0) return null;
  return (goal.target - goal.saved) / monthly;
}
