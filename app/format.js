// Laci — format angka ala Indonesia (titik ribuan, koma desimal).

// Rp14.000.000 — tanpa desimal, seperti orang menulis di buku kas.
export function rupiah(n) {
  return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Rp9,1 jt — bentuk pendek untuk tengah donat dan label grafik.
export function rupiahShort(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return 'Rp' + (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return 'Rp' + Math.round(n);
}

// 65,2% — satu desimal, koma sebagai pemisah desimal. Epsilon kecil
// mengoreksi artefak biner di batas .x5 (mis. 63,75% harus jadi 63,8%).
export function pct1(x) {
  return (Math.round((x + 1e-9) * 10) / 10).toFixed(1).replace('.', ',') + '%';
}

// '2026-11-24' -> '24 Nov'.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export function dateShort(iso) {
  const d = Number(iso.slice(8, 10));
  const m = Number(iso.slice(5, 7));
  return d + ' ' + MONTHS[m - 1];
}

// '2026-11-25' -> '25 November 2026'.
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export function dateLong(iso) {
  const d = Number(iso.slice(8, 10));
  const m = Number(iso.slice(5, 7));
  const y = iso.slice(0, 4);
  return d + ' ' + MONTHS_LONG[m - 1] + ' ' + y;
}
