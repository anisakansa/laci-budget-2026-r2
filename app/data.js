// Laci — data contoh keluarga (angka demo yang saling konsisten).
//
// Semua angka di sini dihitung dari satu sumber yang sama: 24 transaksi
// di bawah dijumlahkan per kategori menjadi "terpakai" tiap amplop,
// amplop dijumlahkan per kelompok menjadi 50/30/20 dari penghasilan,
// dan sisa tunai = penghasilan - belanja - tabungan. Tidak ada angka
// yang ditulis dua kali dengan nilai berbeda: calc.js menghitung semua
// turunan (total, persen, sisa) dari data ini, jadi yang tampil di situs
// selalu cocok dengan yang dijumlahkan.

export const FAMILY = {
  name: 'Keluarga Budi & Rahma',
  members: 'Budi, Rahma, dan 2 anak',
  city: 'Jakarta',
  month: 'November 2026',
  today: '26 November 2026',
  dayNow: 26,
  daysInMonth: 30,
};

// Penghasilan bulan ini: 9.000.000 + 4.000.000 + 1.000.000 = 14.000.000.
export const INCOME = [
  { source: 'Gaji Budi', amount: 9000000 },
  { source: 'Gaji Rahma', amount: 4000000 },
  { source: 'Jualan online', amount: 1000000 },
];

// 14 amplop. Kelompok kebutuhan Rp7.000.000 (50%), keinginan Rp4.200.000
// (30%), tabungan Rp2.800.000 (20%) — tepat 50/30/20 dari Rp14.000.000.
// "spent" tiap amplop = jumlah transaksi kategorinya (kecuali tabungan,
// yang "disisihkan" bulan ini). Pakaian belum dibelanjakan bulan ini.
export const ENVELOPES = [
  { id: 'dapur', name: 'Dapur', group: 'kebutuhan', budget: 2500000, spent: 2345000 },
  { id: 'listrik', name: 'Listrik & air', group: 'kebutuhan', budget: 700000, spent: 612000 },
  { id: 'transport', name: 'Transport', group: 'kebutuhan', budget: 900000, spent: 875000 },
  { id: 'sekolah', name: 'Sekolah anak', group: 'kebutuhan', budget: 1600000, spent: 1500000 },
  { id: 'pulsa', name: 'Pulsa & internet', group: 'kebutuhan', budget: 500000, spent: 450000 },
  { id: 'kesehatan', name: 'Kesehatan', group: 'kebutuhan', budget: 300000, spent: 185000 },
  { id: 'cicilan', name: 'Cicilan motor', group: 'kebutuhan', budget: 500000, spent: 500000 },
  { id: 'jajan', name: 'Jajan', group: 'keinginan', budget: 1500000, spent: 1120000 },
  { id: 'hiburan', name: 'Hiburan', group: 'keinginan', budget: 800000, spent: 295000 },
  { id: 'pakaian', name: 'Pakaian', group: 'keinginan', budget: 700000, spent: 0 },
  { id: 'makan-luar', name: 'Makan di luar', group: 'keinginan', budget: 1200000, spent: 750000 },
  { id: 'darurat', name: 'Dana darurat', group: 'tabungan', budget: 1500000, spent: 1500000 },
  { id: 'liburan', name: 'Liburan keluarga', group: 'tabungan', budget: 800000, spent: 800000 },
  { id: 'laptop', name: 'Laptop anak', group: 'tabungan', budget: 500000, spent: 500000 },
];

export const GROUPS = [
  { id: 'kebutuhan', label: 'Kebutuhan', share: 50, note: 'wajib jalan tiap bulan' },
  { id: 'keinginan', label: 'Keinginan', share: 30, note: 'boleh, kalau amplop masih ada' },
  { id: 'tabungan', label: 'Tabungan', share: 20, note: 'dipindah dulu sebelum belanja' },
];

// Warna tiap kategori (dipakai donat, label, dan bar).
export const CATEGORY_COLORS = {
  dapur: '#166534',
  listrik: '#d97706',
  transport: '#2563eb',
  sekolah: '#7c3aed',
  pulsa: '#0d9488',
  kesehatan: '#e11d48',
  cicilan: '#78716c',
  jajan: '#ea580c',
  hiburan: '#db2777',
  pakaian: '#65a30d',
  'makan-luar': '#0891b2',
};

// 24 transaksi 1–26 November 2026. Jumlah per kategori sama persis
// dengan "spent" amplopnya; totalnya Rp8.632.000.
export const TRANSACTIONS = [
  { date: '2026-11-01', desc: 'Langganan streaming', cat: 'hiburan', amount: 145000 },
  { date: '2026-11-04', desc: 'SPP anak — November', cat: 'sekolah', amount: 900000 },
  { date: '2026-11-05', desc: 'Cicilan motor — November', cat: 'cicilan', amount: 500000 },
  { date: '2026-11-05', desc: 'Token listrik PLN', cat: 'listrik', amount: 300000 },
  { date: '2026-11-06', desc: 'Paket data keluarga', cat: 'pulsa', amount: 250000 },
  { date: '2026-11-08', desc: 'Bensin + ganti oli', cat: 'transport', amount: 575000 },
  { date: '2026-11-08', desc: 'Makan malam keluarga', cat: 'makan-luar', amount: 250000 },
  { date: '2026-11-09', desc: 'Obat flu & vitamin', cat: 'kesehatan', amount: 110000 },
  { date: '2026-11-10', desc: 'Belanja mingguan — sayur & lauk', cat: 'dapur', amount: 1140000 },
  { date: '2026-11-11', desc: 'Buku & alat tulis', cat: 'sekolah', amount: 350000 },
  { date: '2026-11-13', desc: 'Jajan anak sekolah', cat: 'jajan', amount: 290000 },
  { date: '2026-11-15', desc: 'Bensin motor', cat: 'transport', amount: 150000 },
  { date: '2026-11-15', desc: 'Makan siang akhir pekan', cat: 'makan-luar', amount: 250000 },
  { date: '2026-11-16', desc: 'Bioskop keluarga', cat: 'hiburan', amount: 150000 },
  { date: '2026-11-17', desc: 'Jajan anak sekolah', cat: 'jajan', amount: 290000 },
  { date: '2026-11-18', desc: 'Les matematika anak', cat: 'sekolah', amount: 250000 },
  { date: '2026-11-18', desc: 'Pulsa & paket data Rahma', cat: 'pulsa', amount: 200000 },
  { date: '2026-11-19', desc: 'Token listrik PLN', cat: 'listrik', amount: 312000 },
  { date: '2026-11-20', desc: 'Kopi & camilan', cat: 'jajan', amount: 250000 },
  { date: '2026-11-21', desc: 'Belanja bulanan — beras, minyak, telur', cat: 'dapur', amount: 1205000 },
  { date: '2026-11-22', desc: 'Bensin motor', cat: 'transport', amount: 150000 },
  { date: '2026-11-23', desc: 'Periksa gigi anak', cat: 'kesehatan', amount: 75000 },
  { date: '2026-11-24', desc: 'Jajan anak sekolah', cat: 'jajan', amount: 290000 },
  { date: '2026-11-25', desc: 'Makan malam keluarga', cat: 'makan-luar', amount: 250000 },
];

// Tagihan bulan ini. Tiga sudah lunas (dan tercatat sebagai transaksi);
// tiga belum dibayar Rp485.000, satu di antaranya terlambat 1 hari.
export const BILLS = [
  { name: 'Air PDAM', amount: 185000, due: '2026-11-25', status: 'late', note: 'Terlambat 1 hari' },
  { name: 'Internet rumah', amount: 250000, due: '2026-11-27', status: 'due', note: 'Jatuh tempo besok' },
  { name: 'Iuran RT/RW', amount: 50000, due: '2026-11-30', status: 'due', note: 'Jatuh tempo 30 Nov' },
  { name: 'Cicilan motor', amount: 500000, due: '2026-11-05', status: 'paid', note: 'Lunas 5 Nov' },
  { name: 'SPP anak', amount: 900000, due: '2026-11-04', status: 'paid', note: 'Lunas 4 Nov' },
  { name: 'Langganan streaming', amount: 145000, due: '2026-11-01', status: 'paid', note: 'Lunas 1 Nov' },
];

// Tujuan keluarga: saldo terkumpul sejauh ini + target + setoran bulan ini
// (setoran = budget amplop tabungannya). 12.750.000 + 4.200.000 +
// 1.850.000 = Rp18.800.000 dari target Rp34.500.000.
export const GOALS = [
  { name: 'Dana darurat', saved: 12750000, target: 20000000, monthly: 1500000, note: '6 bulan biaya hidup' },
  { name: 'Liburan keluarga', saved: 4200000, target: 6000000, monthly: 800000, note: 'Liburan akhir tahun' },
  { name: 'Laptop anak', saved: 1850000, target: 8500000, monthly: 500000, note: 'Untuk sekolah online' },
];

// Daftar belanja minggu ini (27 Nov – 3 Des). Perkiraan harga dijumlahkan
// menjadi Rp357.000 — bandingkan dengan sisa amplop Dapur Rp155.000 +
// sisa Jajan Rp380.000 saat belanja.
export const SHOPPING = [
  { item: 'Beras 5 kg', est: 65000, done: false },
  { item: 'Minyak goreng 2 L', est: 38000, done: false },
  { item: 'Telur 1 kg', est: 28000, done: true },
  { item: 'Ayam 1 kg', est: 42000, done: false },
  { item: 'Sayur & buah', est: 85000, done: false },
  { item: 'Susu anak', est: 52000, done: false },
  { item: 'Sabun & deterjen', est: 47000, done: true },
];
