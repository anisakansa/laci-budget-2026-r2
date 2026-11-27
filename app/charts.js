// Laci — grafik SVG yang digambar dari data (tanpa pustaka, tanpa gambar).
//
// Donat belanja per kategori dan bar belanja per minggu. Semua ukuran
// dihitung dari angka aslinya, jadi grafik tidak pernah berbohong.

import { rupiahShort } from './format.js';

// Donat: segmen per kategori, diurutkan dari yang terbesar. Lubang tengah
// menampilkan total dan label — dibaca sekilas langsung paham.
export function donutChart(rows, total, size) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const inner = r * 0.62;
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  let angle = -Math.PI / 2;
  const parts = [];
  for (const row of sorted) {
    if (row.value <= 0) continue;
    const frac = row.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} ` +
        `L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${row.color}"/>`,
    );
    angle = a1;
  }
  return (
    `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Donat belanja per kategori">` +
    parts.join('') +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${rupiahShort(total)}</text>` +
    `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">belanja Nov</text>` +
    `</svg>`
  );
}

// Bar vertikal: satu bar per minggu, tinggi sebanding dengan nominal.
// Nilai ditulis di atas tiap bar supaya terbaca tanpa menebak.
export function barChart(weeks, width, height) {
  const max = Math.max(...weeks.map((w) => w.total), 1);
  const padTop = 26;
  const padBottom = 24;
  const gap = 14;
  const n = weeks.length;
  const bw = (width - gap * (n - 1)) / n;
  const plotH = height - padTop - padBottom;
  const bars = weeks.map((w, i) => {
    const h = Math.max(3, (w.total / max) * plotH);
    const x = i * (bw + gap);
    const y = padTop + (plotH - h);
    return (
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="#166534"/>` +
      `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" class="bar-value">${rupiahShort(w.total)}</text>` +
      `<text x="${(x + bw / 2).toFixed(1)}" y="${(height - 7).toFixed(1)}" text-anchor="middle" class="bar-label">${w.label}</text>`
    );
  });
  return (
    `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Bar belanja per minggu">` +
    bars.join('') +
    `</svg>`
  );
}

// Bar horizontal untuk satu alokasi planner: porsi dari penghasilan.
export function allocationBar(pct, color) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    `<span class="alloc-track"><span class="alloc-fill" style="width:${w.toFixed(1)}%;background:${color}"></span></span>`
  );
}
