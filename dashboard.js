// ...existing code...
let products = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
// sortState: { key: 'price'|'title'|null, dir: 1|-1|0 }
let sortState = { key: null, dir: 0 };

async function getAll() {
  const loader = document.getElementById('loader');
  try {
    loader.classList.remove('hidden');
    const res = await fetch('https://api.escuelajs.co/api/v1/products');
    if (!res.ok) throw new Error('Fetch failed: ' + res.status);
    products = await res.json();
    filteredProducts = products.slice();
    currentPage = 1;
    sortState = { key: null, dir: 0 };
    updateSortButtons();
    renderPage();
  } catch (err) {
    console.error(err);
    alert('Không tải được sản phẩm');
  } finally {
    loader.classList.add('hidden');
  }
}

function renderProducts(list) {
  const tbody = document.querySelector('#productsTable tbody');
  tbody.innerHTML = '';
  for (const p of list) {
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    tdId.textContent = p.id ?? '';
    tr.appendChild(tdId);

    const tdImg = document.createElement('td');
    const img = document.createElement('img');
    img.src = (p.images && p.images[0]) || '';
    img.alt = p.title || 'product';
    img.className = 'product-img';
    tdImg.appendChild(img);
    tr.appendChild(tdImg);

    const tdTitle = document.createElement('td');
    tdTitle.textContent = p.title || '';
    tr.appendChild(tdTitle);

    const tdPrice = document.createElement('td');
    tdPrice.textContent = (p.price != null) ? p.price : '';
    tr.appendChild(tdPrice);

    const tdCat = document.createElement('td');
    tdCat.textContent = (p.category && p.category.name) || '';
    tr.appendChild(tdCat);

    tbody.appendChild(tr);
  }
}

function applySort(list) {
  if (!sortState.key || sortState.dir === 0) return list.slice();
  const copy = list.slice();
  if (sortState.key === 'price') {
    copy.sort((a, b) => {
      const va = (a.price != null) ? a.price : 0;
      const vb = (b.price != null) ? b.price : 0;
      return (va - vb) * sortState.dir;
    });
  } else if (sortState.key === 'title') {
    copy.sort((a, b) => {
      const ta = (a.title || '').toLowerCase();
      const tb = (b.title || '').toLowerCase();
      if (ta === tb) return 0;
      return (ta < tb ? -1 : 1) * sortState.dir;
    });
  }
  return copy;
}

function renderPage() {
  const total = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;
  const start = (currentPage - 1) * pageSize;

  const sorted = applySort(filteredProducts);
  const pageItems = sorted.slice(start, start + pageSize);
  renderProducts(pageItems);

  document.getElementById('pageInfo').textContent = `Page ${currentPage} / ${totalPages}`;
  document.getElementById('prevBtn').disabled = currentPage <= 1;
  document.getElementById('nextBtn').disabled = currentPage >= totalPages;
}

function onSearchChange(e) {
  const q = (e.target.value || '').trim().toLowerCase();
  if (!q) {
    filteredProducts = products.slice();
  } else {
    filteredProducts = products.filter(p => (p.title || '').toLowerCase().includes(q));
  }
  currentPage = 1;
  renderPage();
}

function toggleSort(key) {
  if (sortState.key === key) {
    // cycle: 1 -> -1 -> 0 (off)
    if (sortState.dir === 1) sortState.dir = -1;
    else if (sortState.dir === -1) { sortState.key = null; sortState.dir = 0; }
    else { sortState.dir = 1; }
  } else {
    sortState.key = key;
    sortState.dir = 1;
  }
  updateSortButtons();
  renderPage();
}

function updateSortButtons() {
  const sp = document.getElementById('sortPriceBtn');
  const sn = document.getElementById('sortNameBtn');

  sp.textContent = sortState.key === 'price'
    ? `Giá ${sortState.dir === 1 ? '↑' : sortState.dir === -1 ? '↓' : ''}` : 'Sắp xếp giá';
  sn.textContent = sortState.key === 'title'
    ? `Tên ${sortState.dir === 1 ? '↑' : sortState.dir === -1 ? '↓' : ''}` : 'Sắp xếp tên';

  sp.setAttribute('data-dir', String(sortState.key === 'price' ? sortState.dir : 0));
  sn.setAttribute('data-dir', String(sortState.key === 'title' ? sortState.dir : 0));
}

function onPageSizeChange(e) {
  const v = parseInt(e.target.value, 10);
  if (!isNaN(v) && v > 0) {
    pageSize = v;
    currentPage = 1;
    renderPage();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loadBtn = document.getElementById('loadBtn');
  const search = document.getElementById('search');
  const pageSizeEl = document.getElementById('pageSize');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sortPriceBtn = document.getElementById('sortPriceBtn');
  const sortNameBtn = document.getElementById('sortNameBtn');

  loadBtn.addEventListener('click', getAll);
  search.addEventListener('input', onSearchChange);
  pageSizeEl.addEventListener('change', onPageSizeChange);

  prevBtn.addEventListener('click', () => {
    currentPage = Math.max(1, currentPage - 1);
    renderPage();
  });
  nextBtn.addEventListener('click', () => {
    currentPage = Math.min(Math.ceil(filteredProducts.length / pageSize), currentPage + 1);
    renderPage();
  });

  sortPriceBtn.addEventListener('click', () => toggleSort('price'));
  sortNameBtn.addEventListener('click', () => toggleSort('title'));
});
// ...existing code...
window.dashboard = { getAll };
