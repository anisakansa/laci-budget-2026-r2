// Laci — router hash + state + kabel kontrol.
//
// State demo (data.js) adalah titik awal. Yang pengguna ubah —
// transaksi tambahan, tagihan yang dilunasi, centangan belanja,
// pengaturan planner — disimpan di localStorage peramban ini saja,
// jadi situs tetap sama persis untuk setiap pengunjung baru.

import { TRANSACTIONS, BILLS, SHOPPING } from './data.js';
import { totalIncome } from './calc.js';
import {
  viewDashboard, viewBudget, viewTransactions, viewBills,
  viewGoals, viewShopping, viewPlanner,
} from './views.js';

const STORE_KEY = 'laci-state-v2';

function loadState() {
  const base = {
    transactions: [...TRANSACTIONS],
    bills: BILLS.map((b) => ({ ...b })),
    shopping: SHOPPING.map((s) => ({ ...s })),
    planner: { income: totalIncome(), needs: 50, wants: 30, save: 20 },
    txFilter: '',
  };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.addedTx)) base.transactions = [...TRANSACTIONS, ...saved.addedTx];
    if (saved.paidBills) for (const b of base.bills) if (saved.paidBills.includes(b.name)) b.status = 'paid';
    if (saved.checkedShop) for (const s of base.shopping) if (saved.checkedShop.includes(s.item)) s.done = true;
    if (saved.planner) base.planner = { ...base.planner, ...saved.planner };
    return base;
  } catch {
    return base;
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      addedTx: state.transactions.slice(TRANSACTIONS.length),
      paidBills: state.bills.filter((b) => b.status === 'paid' && BILLS.find((x) => x.name === b.name).status !== 'paid').map((b) => b.name),
      checkedShop: state.shopping.filter((s) => s.done && !SHOPPING.find((x) => x.item === s.item).done).map((s) => s.item),
      planner: state.planner,
    }));
  } catch {
    // Peramban menolak penyimpanan (mode privat dsb.): situs tetap jalan.
  }
}

const NAV = [
  ['/', 'Beranda'],
  ['/anggaran', 'Anggaran'],
  ['/transaksi', 'Transaksi'],
  ['/tagihan', 'Tagihan'],
  ['/tujuan', 'Tujuan'],
  ['/belanja', 'Belanja'],
  ['/planner', 'Planner 50/30/20'],
];

const state = loadState();
const view = document.getElementById('view');

function currentRoute() {
  const h = location.hash.replace(/^#/, '') || '/';
  return NAV.some(([r]) => r === h) ? h : '/';
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
    if (a.getAttribute('href') === '#' + route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (route === '/') view.innerHTML = viewDashboard(state);
  else if (route === '/anggaran') view.innerHTML = viewBudget(state);
  else if (route === '/transaksi') view.innerHTML = viewTransactions(state, state.txFilter);
  else if (route === '/tagihan') view.innerHTML = viewBills(state);
  else if (route === '/tujuan') view.innerHTML = viewGoals(state);
  else if (route === '/belanja') view.innerHTML = viewShopping(state);
  else if (route === '/planner') view.innerHTML = viewPlanner(state);
  wire(route);
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

function wire(route) {
  // Filter kategori di halaman transaksi.
  const filter = document.getElementById('tx-filter');
  if (filter) {
    filter.addEventListener('change', () => {
      state.txFilter = filter.value;
      render();
    });
  }

  // Tambah transaksi: masuk ke daftar, total ikut berubah.
  const form = document.getElementById('add-tx');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const desc = String(data.get('desc') || '').trim();
      const amount = Number(String(data.get('amount') || '').replace(/\./g, ''));
      const cat = String(data.get('cat') || 'dapur');
      if (!desc || !(amount > 0)) return;
      state.transactions.push({ date: '2026-11-26', desc, cat, amount });
      saveState(state);
      render();
    });
  }

  // Tandai tagihan lunas.
  document.querySelectorAll('[data-action="pay-bill"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.name === btn.dataset.bill);
      if (bill) {
        bill.status = 'paid';
        bill.note = 'Lunas 26 Nov';
        saveState(state);
        render();
      }
    });
  });

  // Centang daftar belanja.
  document.querySelectorAll('[data-action="toggle-shop"]').forEach((box) => {
    box.addEventListener('change', () => {
      const item = state.shopping.find((s) => s.item === box.dataset.item);
      if (item) {
        item.done = box.checked;
        saveState(state);
        render();
      }
    });
  });

  // Planner: penghasilan + tiga slider (jumlah dijaga 100%).
  if (route === '/planner') {
    const incomeInput = document.getElementById('planner-income');
    if (incomeInput) {
      incomeInput.addEventListener('input', () => {
        const v = Number(incomeInput.value);
        if (v > 0) {
          state.planner.income = v;
          saveState(state);
          render();
        }
      });
    }
    document.querySelectorAll('[data-planner]').forEach((slider) => {
      slider.addEventListener('input', () => {
        const key = slider.dataset.planner;
        const val = Number(slider.value);
        const others = ['needs', 'wants', 'save'].filter((k) => k !== key);
        const rest = 100 - val;
        // Dua slider lain diskalakan proporsional supaya total tetap 100.
        const sumOthers = others.reduce((s, k) => s + state.planner[k], 0);
        for (const k of others) {
          state.planner[k] = sumOthers > 0 ? Math.round((state.planner[k] / sumOthers) * rest) : Math.floor(rest / 2);
        }
        // Koreksi pembulatan ke slider terakhir agar total tepat 100.
        const total = state.planner[others[0]] + state.planner[others[1]];
        state.planner[others[1]] += rest - total;
        state.planner[key] = val;
        saveState(state);
        render();
      });
    });
  }
}

window.addEventListener('hashchange', render);
render();
