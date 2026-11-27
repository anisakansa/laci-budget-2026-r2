// Laci — cek konsistensi angka (tooling lokal, bukan bagian app/).
// Memastikan: 24 transaksi, amplop tepat 50/30/20 dari penghasilan,
// jumlah transaksi per kategori = terpakai amplopnya, sisa tunai dan
// tagihan cocok, dan tidak ada angka yang saling bertentangan.
// Jalankan: node check-data.mjs
import { ENVELOPES, TRANSACTIONS, BILLS, GOALS, SHOPPING } from './app/data.js';
import * as C from './app/calc.js';

let fail = 0;
const eq = (name, got, want) => {
  const ok = got === want;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: got ${got}, want ${want}`);
};

eq('transaksi', TRANSACTIONS.length, 24);
eq('penghasilan', C.totalIncome(), 14000000);
eq('anggaran kebutuhan', C.groupTotals('kebutuhan').budget, 7000000);
eq('anggaran keinginan', C.groupTotals('keinginan').budget, 4200000);
eq('anggaran tabungan', C.groupTotals('tabungan').budget, 2800000);
eq('belanja', C.totalSpent(), 8632000);
eq('ditabung', C.totalSaved(), 2800000);
eq('sisa tunai', C.cashLeft(), 2568000);
eq('tagihan belum bayar', C.unpaidBills().total, 485000);
eq('tagihan belum count', C.unpaidBills().count, 3);
eq('tagihan terlambat', C.unpaidBills().lateTotal, 185000);
eq('sisa setelah lunas', C.cashAfterBills(), 2083000);
const cats = C.categoryTotals();
for (const e of ENVELOPES.filter((x) => x.group !== 'tabungan')) eq(`kat ${e.id}`, cats[e.id] || 0, e.spent);
eq('mingguan total', C.weeklySpending().reduce((s, w) => s + w.total, 0), 8632000);
console.log('mingguan:', JSON.stringify(C.weeklySpending().map((w) => [w.label, w.total])));
eq('goals saved', C.allGoals().saved, 18800000);
eq('goals target', C.allGoals().target, 34500000);
eq('belanja est', C.shoppingRemaining().est, 357000);
eq('belanja estOpen', C.shoppingRemaining().estOpen, 282000);
const p = C.planner(14000000, 50, 30, 20);
eq('planner needs', p.needs, 7000000);
eq('planner wants', p.wants, 4200000);
eq('planner save', p.save, 2800000);
const m1 = C.monthsToGoal(GOALS[0], 1500000);
const m2 = C.monthsToGoal(GOALS[0], 1500000 + C.groupTotals('keinginan').remaining);
console.log(`darurat: ${m1.toFixed(2)} bln normal, ${m2.toFixed(2)} bln dgn sisa keinginan, hemat ${(m1 - m2).toFixed(2)} bln`);
console.log(fail === 0 ? 'SEMUA CEK LULUS' : `${fail} CEK GAGAL`);
process.exit(fail === 0 ? 0 : 1);
