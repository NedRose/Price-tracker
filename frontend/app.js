/**
 * Price Tracker — Frontend Controller
 * Handcrafted vanilla JavaScript for the TUKE FEI semester project dashboard.
 * Fully localized in Slovak.
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. Stav aplikácie (Application State)
  // ---------------------------------------------------------------------------
  const state = {
    products: [],
    activeFilter: 'all', // 'all' | 'active' | 'target' | 'paused'
    searchQuery: '',
    viewMode: 'cards',   // 'cards' | 'table'
    currentDetailId: null,
    isScrapingAll: false,
  };

  // ---------------------------------------------------------------------------
  // 2. Prednastavené testovacie šablóny (Presets)
  // ---------------------------------------------------------------------------
  const PRESETS = {
    book: {
      name: 'A Light in the Attic (BooksToScrape)',
      url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
      selector: 'p.price_color',
      target: '50.00',
      currency: '£',
    },
    alza: {
      name: 'Apple MacBook Air 13" M2 (Alza.sk)',
      url: 'https://www.alza.sk/macbook-air-13-m2-vesmirne-sivy-sk-2022-d7247783.htm',
      selector: '.price-box__price',
      target: '1099.00',
      currency: '€',
    },
    heureka: {
      name: 'Apple iPhone 15 128GB (Heureka.sk)',
      url: 'https://mobilne-telefony.heureka.sk/apple-iphone-15-128gb/',
      selector: '.c-product-price__current',
      target: '750.00',
      currency: '€',
    },
    nay: {
      name: 'Sony PlayStation 5 Slim (Nay.sk)',
      url: 'https://www.nay.sk/sony-playstation-5-slim-digital-edition',
      selector: '.price-main',
      target: '449.00',
      currency: '€',
    },
  };

  // ---------------------------------------------------------------------------
  // 3. Cache DOM elementov
  // ---------------------------------------------------------------------------
  const el = {
    // Hlavička a akcie
    btnScrapeAll: document.getElementById('btnScrapeAll'),
    btnOpenAddModal: document.getElementById('btnOpenAddModal'),

    // Štatistická lišta
    statTotalProducts: document.getElementById('statTotalProducts'),
    statActiveProducts: document.getElementById('statActiveProducts'),
    statActiveRatio: document.getElementById('statActiveRatio'),
    statTrackedToday: document.getElementById('statTrackedToday'),
    statTargetsReached: document.getElementById('statTargetsReached'),

    // Nástrojová lišta a filtre
    searchInput: document.getElementById('searchInput'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    btnViewCards: document.getElementById('btnViewCards'),
    btnViewTable: document.getElementById('btnViewTable'),

    // Kontajnery
    productGrid: document.getElementById('productGrid'),
    tableCard: document.getElementById('tableCard'),
    productsTableBody: document.getElementById('productsTableBody'),
    emptyState: document.getElementById('emptyState'),
    btnEmptyAdd: document.getElementById('btnEmptyAdd'),

    // Sandbox
    sandboxForm: document.getElementById('sandboxForm'),
    sandboxUrl: document.getElementById('sandboxUrl'),
    sandboxSelector: document.getElementById('sandboxSelector'),
    btnRunSandbox: document.getElementById('btnRunSandbox'),
    sandboxOutput: document.getElementById('sandboxOutput'),
    exampleChips: document.querySelectorAll('.example-chip'),

    // Modálne okno pridania tovaru
    addModal: document.getElementById('addModal'),
    btnCloseAddModal: document.getElementById('btnCloseAddModal'),
    btnCancelAdd: document.getElementById('btnCancelAdd'),
    addForm: document.getElementById('addForm'),
    inputUrl: document.getElementById('inputUrl'),
    inputSelector: document.getElementById('inputSelector'),
    inputName: document.getElementById('inputName'),
    inputTarget: document.getElementById('inputTarget'),
    selectCurrency: document.getElementById('selectCurrency'),
    btnTestInModal: document.getElementById('btnTestInModal'),
    modalTestResult: document.getElementById('modalTestResult'),
    presetTags: document.querySelectorAll('.preset-tag'),

    // Modálne okno histórie cien
    historyModal: document.getElementById('historyModal'),
    btnCloseHistoryModal: document.getElementById('btnCloseHistoryModal'),
    historyModalTitle: document.getElementById('historyModalTitle'),
    modalProductStatus: document.getElementById('modalProductStatus'),
    modalProductStoreLink: document.getElementById('modalProductStoreLink'),
    btnModalScrapeNow: document.getElementById('btnModalScrapeNow'),

    detailCurrentPrice: document.getElementById('detailCurrentPrice'),
    detailTargetPrice: document.getElementById('detailTargetPrice'),
    detailMinPrice: document.getElementById('detailMinPrice'),
    detailMaxPrice: document.getElementById('detailMaxPrice'),
    detailAvgPrice: document.getElementById('detailAvgPrice'),
    detailTrend: document.getElementById('detailTrend'),
    detailRecordCount: document.getElementById('detailRecordCount'),
    svgChartStage: document.getElementById('svgChartStage'),
    historyTableBody: document.getElementById('historyTableBody'),
    detailSelectorCode: document.getElementById('detailSelectorCode'),

    // Notifikácie (Toasts)
    toastStack: document.getElementById('toastStack'),
  };

  // ---------------------------------------------------------------------------
  // 4. Pomocné formátovacie funkcie
  // ---------------------------------------------------------------------------
  function formatPrice(price, currency = '€') {
    if (price === null || price === undefined || isNaN(price)) return '—';
    const num = Number(price);
    return `${num.toLocaleString('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return 'Zatiaľ nekontrolované';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Nedávno';
      const diffSecs = Math.floor((Date.now() - date.getTime()) / 1000);
      if (diffSecs < 15) return 'Práve teraz';
      if (diffSecs < 60) return `pred ${diffSecs} s`;
      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return `pred ${diffMins} min`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `pred ${diffHours} h`;
      const diffDays = Math.floor(diffHours / 24);
      return `pred ${diffDays} d`;
    } catch {
      return 'Nedávno';
    }
  }

  function extractDomain(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return 'webová stránka';
    }
  }

  function truncateText(str, maxLen = 42) {
    if (!str) return '';
    if (str.length <= maxLen) return str;
    return str.substring(0, maxLen - 3) + '...';
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showToast(message, type = 'info') {
    if (!el.toastStack) return;
    const toast = document.createElement('div');
    toast.className = 'toast-msg';

    let dotColor = 'var(--primary-hover)';
    if (type === 'success') dotColor = 'var(--green-bright)';
    if (type === 'error') dotColor = 'var(--red-bright)';

    toast.innerHTML = `
      <span style="width:8px; height:8px; border-radius:50%; background:${dotColor}; flex-shrink:0;"></span>
      <div style="flex:1;">${escapeHtml(message)}</div>
      <button style="background:transparent; border:none; color:var(--text-dim); font-size:1.1rem; cursor:pointer;" aria-label="Zavrieť">&times;</button>
    `;

    el.toastStack.appendChild(toast);

    const closeBtn = toast.querySelector('button');
    const dismiss = () => {
      toast.classList.add('toast-hide');
      setTimeout(() => toast.remove(), 200);
    };

    closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, 4200);
  }

  // ---------------------------------------------------------------------------
  // 5. Požiadavky na REST API
  // ---------------------------------------------------------------------------
  async function fetchProducts() {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.products = Array.isArray(data) ? data : [];
      renderStats();
      renderProductsView();
    } catch (err) {
      console.error('Fetch products error:', err);
      showToast('Nepodarilo sa načítať zoznam produktov: ' + err.message, 'error');
    }
  }

  async function createProduct(payload) {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Chyba pri ukladaní produktu');
      }

      showToast(`Produkt "${payload.name}" bol úspešne pridaný do sledovania!`, 'success');
      closeAddModal();
      await fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteProduct(productId, productName) {
    if (!window.confirm(`Naozaj chcete natrvalo odstrániť produkt "${productName}" zo sledovania?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Chyba pri mazaní (${res.status})`);

      showToast(`Produkt "${productName}" bol zmazaný.`, 'info');
      if (state.currentDetailId === productId) closeHistoryModal();
      await fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function toggleProduct(productId) {
    try {
      const res = await fetch(`/api/products/${productId}/toggle`, { method: 'POST' });
      if (!res.ok) throw new Error('Nepodarilo sa zmeniť stav sledovania');
      const updated = await res.json();
      const statusLabel = updated.is_active ? 'obnovené' : 'pozastavené';
      showToast(`Sledovanie "${updated.name}" bolo ${statusLabel}.`, 'info');
      await fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function scrapeProduct(productId, btnElement = null) {
    let icon = null;
    if (btnElement) {
      icon = btnElement.querySelector('.sync-icon');
      if (icon) icon.classList.add('rotating');
      btnElement.disabled = true;
    }

    try {
      const res = await fetch(`/api/scrape/${productId}`, { method: 'POST' });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Chyba pri parsovaní');
      }

      const result = await res.json();
      const product = state.products.find((p) => p.id === productId);
      const prodName = product ? product.name : 'Produkt';
      const priceText = formatPrice(result.price, result.currency || (product ? product.currency : '€'));

      showToast(`Aktualizované: "${prodName}" — ${priceText} (${result.response_time_ms} ms)`, 'success');
      await fetchProducts();

      if (state.currentDetailId === productId) {
        await loadHistoryModalData(productId);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (btnElement) {
        if (icon) icon.classList.remove('rotating');
        btnElement.disabled = false;
      }
    }
  }

  async function scrapeAllProducts() {
    if (state.isScrapingAll) return;
    state.isScrapingAll = true;

    const btn = el.btnScrapeAll;
    const icon = btn.querySelector('.sync-icon');
    if (icon) icon.classList.add('rotating');
    btn.disabled = true;

    showToast('Spustený cyklus kontroly všetkých aktívnych produktov...', 'info');

    try {
      const res = await fetch('/api/scrape/all', { method: 'POST' });
      if (!res.ok) throw new Error(`Chyba pri hromadnej aktualizácii (${res.status})`);
      const result = await res.json();
      const count = result.total || result.successful || state.products.length;
      showToast(`Kontrola dokončená! Aktualizovaných produktov: ${count}`, 'success');
      await fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      state.isScrapingAll = false;
      if (icon) icon.classList.remove('rotating');
      btn.disabled = false;
    }
  }

  async function runSandboxTest(url, selector, targetContainer) {
    if (!url || !selector) {
      showToast('Zadajte URL adresu a CSS selektor na overenie', 'error');
      return;
    }

    targetContainer.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; color:var(--text-muted); font-size:0.85rem;">
        <span class="spinner"></span>
        <span>Odosielanie HTTP požiadavky a extrakcia dát...</span>
      </div>
    `;

    try {
      const res = await fetch('/api/scrape/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, css_selector: selector }),
      });

      const data = await res.json();

      if (data.success && data.price !== null && data.price !== undefined) {
        targetContainer.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:6px; width:100%;">
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <span style="color:var(--green-bright); font-weight:700; font-size:1.15rem; font-family:var(--font-mono);">
                Úspešne: ${formatPrice(data.price, data.currency || '€')}
              </span>
              <span style="font-size:0.75rem; color:var(--text-dim); font-family:var(--font-mono);">
                Čas odozvy: ${data.response_time_ms} ms | Stav HTTP: ${data.status_code || 200}
              </span>
            </div>
            ${data.raw_text ? `<div style="font-size:0.78rem; color:var(--text-muted); font-family:var(--font-mono); background:var(--bg-surface-raised); padding:4px 8px; border-radius:4px;">Pôvodný text: "${escapeHtml(data.raw_text)}"</div>` : ''}
          </div>
        `;
        showToast(`Selektor funguje! Nájdená cena: ${data.price} ${data.currency}`, 'success');
      } else {
        targetContainer.innerHTML = `
          <div style="color:var(--red-bright); font-size:0.85rem; width:100%;">
            <strong>Chyba parsovania:</strong> ${escapeHtml(data.error || 'Selektor sa na stránke nenašiel')}
            ${data.raw_text ? `<div style="margin-top:6px; font-size:0.75rem; color:var(--text-dim); font-family:var(--font-mono);">Text nájdeného elementu: "${escapeHtml(data.raw_text)}"</div>` : ''}
          </div>
        `;
        showToast('Podľa zadaného selektora sa nepodarilo extrahovať cenu', 'error');
      }
    } catch (err) {
      targetContainer.innerHTML = `<span style="color:var(--red-bright); font-size:0.85rem;">Chyba siete: ${escapeHtml(err.message)}</span>`;
      showToast(err.message, 'error');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Vykresľovanie zobrazenia a štatistík
  // ---------------------------------------------------------------------------
  function renderStats() {
    const total = state.products.length;
    const active = state.products.filter((p) => p.is_active).length;
    const targetMet = state.products.filter(
      (p) => p.target_price && p.current_price !== null && p.current_price <= p.target_price
    ).length;

    const todayStr = new Date().toDateString();
    const trackedToday = state.products.filter((p) => {
      if (!p.updated_at) return false;
      const d = new Date(p.updated_at);
      return !isNaN(d) && d.toDateString() === todayStr;
    }).length;

    if (el.statTotalProducts) el.statTotalProducts.textContent = total;
    if (el.statActiveProducts) el.statActiveProducts.textContent = active;
    const ratioNum = total > 0 ? Math.round((active / total) * 100) : 0;
    if (el.statActiveRatio) el.statActiveRatio.textContent = `${ratioNum}%`;
    if (el.statTrackedToday) el.statTrackedToday.textContent = trackedToday;
    if (el.statTargetsReached) el.statTargetsReached.textContent = targetMet;
  }

  function getFilteredProducts() {
    const { products, activeFilter, searchQuery } = state;
    return products.filter((p) => {
      if (activeFilter === 'active' && !p.is_active) return false;
      if (activeFilter === 'paused' && p.is_active) return false;
      if (activeFilter === 'target') {
        const isMet = p.target_price && p.current_price !== null && p.current_price <= p.target_price;
        if (!isMet) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchUrl = (p.url || '').toLowerCase().includes(q);
        const matchSelector = (p.css_selector || '').toLowerCase().includes(q);
        return matchName || matchUrl || matchSelector;
      }

      return true;
    });
  }

  function renderProductsView() {
    const filtered = getFilteredProducts();

    if (state.products.length === 0) {
      if (el.productGrid) el.productGrid.innerHTML = '';
      if (el.tableCard) el.tableCard.classList.add('hidden');
      if (el.emptyState) el.emptyState.classList.remove('hidden');
      return;
    }

    if (el.emptyState) el.emptyState.classList.add('hidden');

    if (filtered.length === 0) {
      const emptySearchHtml = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: var(--text-muted); background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-md);">
          <p style="font-size: 1rem; margin-bottom: 8px; font-weight: 600; color: #fff;">Pre zadaný filter sa nenašli žiadne produkty</p>
          <p style="font-size: 0.85rem; color: var(--text-dim); margin-bottom: 16px;">Skúste resetovať filtre alebo upraviť hľadaný výraz</p>
          <button class="btn btn-secondary btn-sm" id="btnResetSearch">Resetovať filtre</button>
        </div>
      `;

      if (state.viewMode === 'cards') {
        el.productGrid.innerHTML = emptySearchHtml;
        el.tableCard.classList.add('hidden');
      } else {
        el.productGrid.innerHTML = '';
        el.tableCard.classList.remove('hidden');
        el.productsTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:36px; color:var(--text-muted);">Žiadne produkty nezodpovedajú zvolenému filtru.</td></tr>`;
      }

      const btnReset = document.getElementById('btnResetSearch');
      if (btnReset) {
        btnReset.addEventListener('click', () => {
          state.activeFilter = 'all';
          state.searchQuery = '';
          if (el.searchInput) el.searchInput.value = '';
          if (el.btnClearSearch) el.btnClearSearch.classList.add('hidden');
          el.filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.filter === 'all'));
          renderProductsView();
        });
      }
      return;
    }

    if (state.viewMode === 'cards') {
      if (el.tableCard) el.tableCard.classList.add('hidden');
      if (el.productGrid) {
        el.productGrid.classList.remove('hidden');
        el.productGrid.innerHTML = filtered.map((p) => renderCardMarkup(p)).join('');
        bindCardActions();
      }
    } else {
      if (el.productGrid) el.productGrid.classList.add('hidden');
      if (el.tableCard) {
        el.tableCard.classList.remove('hidden');
        el.productsTableBody.innerHTML = filtered.map((p) => renderTableRowMarkup(p)).join('');
        bindTableActions();
      }
    }
  }

  function renderCardMarkup(p) {
    const isTargetMet =
      p.target_price &&
      p.current_price !== null &&
      p.current_price <= p.target_price;

    const domain = extractDomain(p.url);
    const statusClass = p.is_active ? 'active' : 'paused';
    const statusText = p.is_active ? '● Aktívny' : '○ Pozastavené';

    let targetDiffMarkup = '';
    if (p.target_price !== null && p.current_price !== null) {
      const diff = p.current_price - p.target_price;
      if (diff <= 0) {
        targetDiffMarkup = `<span class="target-diff good">Zľava -${formatPrice(Math.abs(diff), p.currency)}</span>`;
      } else {
        targetDiffMarkup = `<span class="target-diff waiting">+${formatPrice(diff, p.currency)} do cieľa</span>`;
      }
    }

    return `
      <article class="card-item ${isTargetMet ? 'target-met' : ''}" data-id="${p.id}">
        <div class="card-head">
          <span class="domain-pill">
            <img class="domain-favicon" src="https://www.google.com/s2/favicons?domain=${escapeHtml(domain)}&sz=32" alt="" onerror="this.style.display='none'">
            <span>${escapeHtml(domain)}</span>
          </span>
          <span class="badge-status ${statusClass}">${statusText}</span>
        </div>

        <h4 class="card-title" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</h4>
        <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="card-url-link" title="${escapeHtml(p.url)}">
          <span>${escapeHtml(truncateText(p.url, 44))}</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
        </a>

        <div class="price-container">
          <div class="price-main">
            <span class="price-caption">Aktuálna cena</span>
            <span class="price-val">${formatPrice(p.current_price, p.currency)}</span>
          </div>

          <div class="price-target-info">
            <span class="price-caption">Cieľová</span>
            <span class="target-val">${p.target_price ? formatPrice(p.target_price, p.currency) : 'Nie je zadaná'}</span>
            ${targetDiffMarkup}
          </div>
        </div>

        <div class="card-meta">
          <span>Selektor: <code class="selector-tag" title="${escapeHtml(p.css_selector)}">${escapeHtml(p.css_selector)}</code></span>
          <span>${formatDate(p.updated_at)}</span>
        </div>

        <div class="card-actions">
          <button class="card-btn primary btn-scrape-item" data-id="${p.id}" title="Skontrolovať cenu teraz">
            <svg class="sync-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            <span>Skontrolovať</span>
          </button>

          <button class="card-btn btn-history-item" data-id="${p.id}" title="Zobraziť graf a históriu cien">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <span>História</span>
          </button>

          <button class="card-btn-icon btn-toggle-item" data-id="${p.id}" title="${p.is_active ? 'Pozastaviť monitoring' : 'Obnoviť monitoring'}">
            ${p.is_active ? '⏸' : '▶'}
          </button>

          <button class="card-btn-icon danger btn-delete-item" data-id="${p.id}" data-name="${escapeHtml(p.name)}" title="Odstrániť produkt">
            &times;
          </button>
        </div>
      </article>
    `;
  }

  function renderTableRowMarkup(p) {
    const isTargetMet =
      p.target_price &&
      p.current_price !== null &&
      p.current_price <= p.target_price;

    const domain = extractDomain(p.url);
    const statusClass = p.is_active ? 'active' : 'paused';
    const statusText = p.is_active ? 'Aktívny' : 'Pozastavené';

    return `
      <tr data-id="${p.id}">
        <td>
          <div style="font-weight:600; color:#fff; cursor:pointer;" class="table-name-click" data-id="${p.id}">${escapeHtml(p.name)}</div>
          <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.75rem; color:var(--text-dim); text-decoration:none; display:inline-flex; align-items:center; gap:4px;">
            <img src="https://www.google.com/s2/favicons?domain=${escapeHtml(domain)}&sz=16" width="12" height="12" style="border-radius:2px;" alt="" onerror="this.style.display='none'">
            <span>${escapeHtml(domain)} ↗</span>
          </a>
        </td>
        <td><code class="selector-tag" style="max-width:140px;" title="${escapeHtml(p.css_selector)}">${escapeHtml(p.css_selector)}</code></td>
        <td style="font-family:var(--font-mono); font-weight:700; color:#fff;">${formatPrice(p.current_price, p.currency)}</td>
        <td style="font-family:var(--font-mono); color:var(--text-muted);">${p.target_price ? formatPrice(p.target_price, p.currency) : '—'}</td>
        <td><span class="badge-status ${statusClass}">${statusText}</span></td>
        <td style="font-size:0.8rem; color:var(--text-dim);">${formatDate(p.updated_at)}</td>
        <td style="text-align:right;">
          <div style="display:inline-flex; gap:6px;">
            <button class="card-btn-icon btn-scrape-item" data-id="${p.id}" title="Skontrolovať cenu"><svg class="sync-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg></button>
            <button class="card-btn-icon btn-history-item" data-id="${p.id}" title="História"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></button>
            <button class="card-btn-icon btn-toggle-item" data-id="${p.id}" title="Pozastaviť/Spustiť">${p.is_active ? '⏸' : '▶'}</button>
            <button class="card-btn-icon danger btn-delete-item" data-id="${p.id}" data-name="${escapeHtml(p.name)}" title="Odstrániť">&times;</button>
          </div>
        </td>
      </tr>
    `;
  }

  function bindCardActions() {
    if (!el.productGrid) return;

    el.productGrid.querySelectorAll('.card-title').forEach((titleEl) => {
      titleEl.addEventListener('click', (e) => {
        const card = e.target.closest('.card-item');
        if (card) openHistoryModal(parseInt(card.dataset.id, 10));
      });
    });

    el.productGrid.querySelectorAll('.btn-history-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openHistoryModal(parseInt(btn.dataset.id, 10));
      });
    });

    el.productGrid.querySelectorAll('.btn-scrape-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        scrapeProduct(parseInt(btn.dataset.id, 10), btn);
      });
    });

    el.productGrid.querySelectorAll('.btn-toggle-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleProduct(parseInt(btn.dataset.id, 10));
      });
    });

    el.productGrid.querySelectorAll('.btn-delete-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteProduct(parseInt(btn.dataset.id, 10), btn.dataset.name);
      });
    });
  }

  function bindTableActions() {
    if (!el.productsTableBody) return;

    el.productsTableBody.querySelectorAll('.table-name-click').forEach((nameEl) => {
      nameEl.addEventListener('click', () => {
        openHistoryModal(parseInt(nameEl.dataset.id, 10));
      });
    });

    el.productsTableBody.querySelectorAll('.btn-history-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        openHistoryModal(parseInt(btn.dataset.id, 10));
      });
    });

    el.productsTableBody.querySelectorAll('.btn-scrape-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        scrapeProduct(parseInt(btn.dataset.id, 10), btn);
      });
    });

    el.productsTableBody.querySelectorAll('.btn-toggle-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleProduct(parseInt(btn.dataset.id, 10));
      });
    });

    el.productsTableBody.querySelectorAll('.btn-delete-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteProduct(parseInt(btn.dataset.id, 10), btn.dataset.name);
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Modálne dialógy
  // ---------------------------------------------------------------------------
  function openAddModal() {
    if (!el.addModal) return;
    el.addModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.inputUrl) el.inputUrl.focus();
  }

  function closeAddModal() {
    if (!el.addModal) return;
    el.addModal.classList.add('hidden');
    document.body.style.overflow = '';
    if (el.addForm) el.addForm.reset();
    if (el.modalTestResult) {
      el.modalTestResult.classList.add('hidden');
      el.modalTestResult.innerHTML = '';
    }
  }

  async function openHistoryModal(productId) {
    if (!el.historyModal) return;
    state.currentDetailId = productId;
    el.historyModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    await loadHistoryModalData(productId);
  }

  function closeHistoryModal() {
    if (!el.historyModal) return;
    state.currentDetailId = null;
    el.historyModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  async function loadHistoryModalData(productId) {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    if (el.historyModalTitle) el.historyModalTitle.textContent = product.name;
    if (el.modalProductStoreLink) el.modalProductStoreLink.href = product.url;
    if (el.detailSelectorCode) el.detailSelectorCode.textContent = product.css_selector;

    if (el.modalProductStatus) {
      el.modalProductStatus.textContent = product.is_active ? '● Aktívny' : '○ Pozastavené';
      el.modalProductStatus.className = `badge-status ${product.is_active ? 'active' : 'paused'}`;
    }

    if (el.detailCurrentPrice) {
      el.detailCurrentPrice.textContent = formatPrice(product.current_price, product.currency);
    }
    if (el.detailTargetPrice) {
      el.detailTargetPrice.textContent = product.target_price ? formatPrice(product.target_price, product.currency) : 'Nie je zadaná';
    }

    try {
      const [pricesRes, analyticsRes] = await Promise.all([
        fetch(`/api/products/${productId}/prices`),
        fetch(`/api/products/${productId}/analytics`),
      ]);

      const pricesData = pricesRes.ok ? await pricesRes.json() : { prices: [] };
      const analyticsData = analyticsRes.ok ? await analyticsRes.json() : null;

      const records = Array.isArray(pricesData.prices) ? pricesData.prices : [];
      if (el.detailRecordCount) el.detailRecordCount.textContent = `${records.length} záznamov`;

      if (analyticsData && analyticsData.statistics) {
        const stats = analyticsData.statistics;
        if (el.detailMinPrice) el.detailMinPrice.textContent = stats.min !== null ? formatPrice(stats.min, product.currency) : '—';
        if (el.detailMaxPrice) el.detailMaxPrice.textContent = stats.max !== null ? formatPrice(stats.max, product.currency) : '—';
        if (el.detailAvgPrice) el.detailAvgPrice.textContent = stats.mean !== null ? formatPrice(stats.mean, product.currency) : '—';

        const tr = analyticsData.trend;
        if (el.detailTrend) {
          if (tr && tr.direction) {
            let trText = tr.direction;
            if (tr.direction === 'decreasing' || tr.direction === 'Decreasing') {
              trText = `Pokles (-${Math.abs(tr.change_pct)}%)`;
            } else if (tr.direction === 'increasing' || tr.direction === 'Increasing') {
              trText = `Rast (+${tr.change_pct}%)`;
            } else {
              trText = `Stabilná (${tr.change_pct}%)`;
            }
            el.detailTrend.textContent = trText;
          } else {
            el.detailTrend.textContent = 'Stabilná';
          }
        }
      }

      renderSvgChart(records, product.currency);
      renderHistoryTable(records, product.currency);
    } catch (err) {
      console.error('Failed to load modal details:', err);
    }
  }

  function renderSvgChart(records, currency) {
    if (!el.svgChartStage) return;

    if (!records || records.length === 0) {
      el.svgChartStage.innerHTML = `
        <div style="height:100%; display:flex; align-items:center; justify-content:center; color:var(--text-dim); font-size:0.85rem;">
          Zatiaľ nie sú zaznamenané žiadne merania. Kliknite na «Skontrolovať teraz» pre prvý záznam.
        </div>
      `;
      return;
    }

    const sorted = [...records].sort((a, b) => new Date(a.scraped_at) - new Date(b.scraped_at));
    const valid = sorted.filter((r) => r.price !== null && !isNaN(r.price));

    if (valid.length === 0) {
      el.svgChartStage.innerHTML = '<div style="height:100%; display:flex; align-items:center; justify-content:center; color:var(--text-dim);">Žiadne číselné dáta</div>';
      return;
    }

    const prices = valid.map((r) => r.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const range = maxP === minP ? 1 : maxP - minP;

    const W = 700;
    const H = 200;
    const pad = { top: 25, right: 30, bottom: 30, left: 65 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;

    // Mriežka a úrovne cien
    const steps = [0, 0.5, 1];
    const gridLines = steps.map((pct) => {
      const y = pad.top + chartH * (1 - pct);
      const val = minP + range * pct;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#21262d" stroke-width="1" stroke-dasharray="3 3"/>
        <text x="${pad.left - 10}" y="${y + 4}" fill="#6e7681" font-family="'JetBrains Mono', monospace" font-size="11" text-anchor="end">${val.toFixed(2)}</text>
      `;
    }).join('');

    const points = valid.map((r, i) => {
      const x = pad.left + (i / Math.max(valid.length - 1, 1)) * chartW;
      const y = pad.top + chartH * (1 - (r.price - minP) / range);
      return { x, y, price: r.price, date: r.scraped_at };
    });

    const pathStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    const areaStr = `${points[0].x.toFixed(1)},${H - pad.bottom} ` +
      pathStr +
      ` ${points[points.length - 1].x.toFixed(1)},${H - pad.bottom}`;

    const dots = points.map((p) => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#388bfd" stroke="#ffffff" stroke-width="2">
        <title>${formatPrice(p.price, currency)} (${formatDate(p.date)})</title>
      </circle>
    `).join('');

    el.svgChartStage.innerHTML = `
      <svg class="sparkline-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="chartFillGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#388bfd" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#388bfd" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <polygon fill="url(#chartFillGradient)" points="${areaStr}"/>
        <polyline fill="none" stroke="#388bfd" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${pathStr}"/>
        ${dots}
      </svg>
    `;
  }

  function renderHistoryTable(records, currency) {
    if (!el.historyTableBody) return;

    if (!records || records.length === 0) {
      el.historyTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:24px; color:var(--text-dim);">História meraní je prázdna.</td></tr>';
      return;
    }

    const sorted = [...records].sort((a, b) => new Date(b.scraped_at) - new Date(a.scraped_at));
    let rows = '';

    for (let i = 0; i < sorted.length; i++) {
      const cur = sorted[i];
      const prev = sorted[i + 1];

      let delta = '<span style="color:var(--text-dim);">—</span>';
      if (prev && cur.price !== null && prev.price !== null) {
        const diff = cur.price - prev.price;
        if (diff < 0) {
          delta = `<span style="color:var(--green-bright); font-weight:700;">▼ -${formatPrice(Math.abs(diff), currency)}</span>`;
        } else if (diff > 0) {
          delta = `<span style="color:var(--red-bright); font-weight:700;">▲ +${formatPrice(diff, currency)}</span>`;
        } else {
          delta = `<span style="color:var(--text-dim);">0.00</span>`;
        }
      }

      const d = new Date(cur.scraped_at);
      const dateStr = isNaN(d.getTime()) ? cur.scraped_at : d.toLocaleString('sk-SK');

      rows += `
        <tr>
          <td>${escapeHtml(dateStr)}</td>
          <td style="color:var(--text-muted);">${formatDate(cur.scraped_at)}</td>
          <td style="font-weight:700; color:#fff;">${formatPrice(cur.price, currency)}</td>
          <td>${delta}</td>
        </tr>
      `;
    }

    el.historyTableBody.innerHTML = rows;
  }

  // ---------------------------------------------------------------------------
  // 8. Event Listeners & Wiring
  // ---------------------------------------------------------------------------
  function setupEvents() {
    // Horné tlačidlo Aktualizovať všetko
    if (el.btnScrapeAll) {
      el.btnScrapeAll.addEventListener('click', scrapeAllProducts);
    }

    // Otvorenie modálneho okna pridania tovaru
    if (el.btnOpenAddModal) {
      el.btnOpenAddModal.addEventListener('click', openAddModal);
    }
    if (el.btnEmptyAdd) {
      el.btnEmptyAdd.addEventListener('click', openAddModal);
    }

    // Zatvorenie modálneho okna
    if (el.btnCloseAddModal) el.btnCloseAddModal.addEventListener('click', closeAddModal);
    if (el.btnCancelAdd) el.btnCancelAdd.addEventListener('click', closeAddModal);
    if (el.addModal) {
      el.addModal.addEventListener('click', (e) => {
        if (e.target === el.addModal) closeAddModal();
      });
    }

    // Predpripravené šablóny v modálnom okne
    el.presetTags.forEach((tag) => {
      tag.addEventListener('click', () => {
        const key = tag.dataset.preset;
        const p = PRESETS[key];
        if (p) {
          if (el.inputUrl) el.inputUrl.value = p.url;
          if (el.inputSelector) el.inputSelector.value = p.selector;
          if (el.inputName) el.inputName.value = p.name;
          if (el.inputTarget) el.inputTarget.value = p.target;
          if (el.selectCurrency) el.selectCurrency.value = p.currency;
        }
      });
    });

    // Testovanie vnútri modálneho okna
    if (el.btnTestInModal) {
      el.btnTestInModal.addEventListener('click', () => {
        const url = el.inputUrl.value.trim();
        const selector = el.inputSelector.value.trim();
        if (!url || !selector) {
          showToast('Zadajte URL adresu a CSS selektor na overenie', 'error');
          return;
        }
        el.modalTestResult.classList.remove('hidden');
        runSandboxTest(url, selector, el.modalTestResult);
      });
    }

    // Odoslanie formulára pridania produktu
    if (el.addForm) {
      el.addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = el.inputUrl.value.trim();
        const selector = el.inputSelector.value.trim();
        let name = el.inputName.value.trim();
        const targetStr = el.inputTarget.value.trim();
        const currency = el.selectCurrency.value;

        if (!url || !selector) {
          showToast('Vyplňte povinné polia (URL adresu a CSS selektor)', 'error');
          return;
        }

        if (!name) {
          name = extractDomain(url) + ' — produkt';
        }

        const payload = {
          name,
          url,
          css_selector: selector,
          target_price: targetStr ? parseFloat(targetStr) : null,
          currency: currency || '€',
        };

        await createProduct(payload);
      });
    }

    // Zatvorenie modálneho okna histórie
    if (el.btnCloseHistoryModal) el.btnCloseHistoryModal.addEventListener('click', closeHistoryModal);
    if (el.historyModal) {
      el.historyModal.addEventListener('click', (e) => {
        if (e.target === el.historyModal) closeHistoryModal();
      });
    }

    // Tlačidlo overenia v okne histórie
    if (el.btnModalScrapeNow) {
      el.btnModalScrapeNow.addEventListener('click', async () => {
        if (state.currentDetailId) {
          await scrapeProduct(state.currentDetailId, el.btnModalScrapeNow);
        }
      });
    }

    // Globálne zatváranie cez kláves Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (el.addModal && !el.addModal.classList.contains('hidden')) closeAddModal();
        if (el.historyModal && !el.historyModal.classList.contains('hidden')) closeHistoryModal();
      }
    });

    // Vyhľadávacie pole
    if (el.searchInput) {
      el.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        if (el.btnClearSearch) {
          el.btnClearSearch.classList.toggle('hidden', !state.searchQuery);
        }
        renderProductsView();
      });
    }

    if (el.btnClearSearch) {
      el.btnClearSearch.addEventListener('click', () => {
        if (el.searchInput) el.searchInput.value = '';
        state.searchQuery = '';
        el.btnClearSearch.classList.add('hidden');
        renderProductsView();
      });
    }

    // Filtračné tlačidlá
    el.filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        el.filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeFilter = btn.dataset.filter;
        renderProductsView();
      });
    });

    // Prepínač zobrazenia (Karty vs Tabuľka)
    if (el.btnViewCards) {
      el.btnViewCards.addEventListener('click', () => {
        state.viewMode = 'cards';
        el.btnViewCards.classList.add('active');
        if (el.btnViewTable) el.btnViewTable.classList.remove('active');
        renderProductsView();
      });
    }

    if (el.btnViewTable) {
      el.btnViewTable.addEventListener('click', () => {
        state.viewMode = 'table';
        el.btnViewTable.classList.add('active');
        if (el.btnViewCards) el.btnViewCards.classList.remove('active');
        renderProductsView();
      });
    }

    // Šablóny v Sandboxe
    el.exampleChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.preset;
        const p = PRESETS[key];
        if (p) {
          if (el.sandboxUrl) el.sandboxUrl.value = p.url;
          if (el.sandboxSelector) el.sandboxSelector.value = p.selector;
        }
      });
    });

    // Spustenie testu v Sandboxe
    if (el.sandboxForm) {
      el.sandboxForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const url = el.sandboxUrl.value.trim();
        const selector = el.sandboxSelector.value.trim();
        runSandboxTest(url, selector, el.sandboxOutput);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 9. Inicializácia aplikácie
  // ---------------------------------------------------------------------------
  function init() {
    setupEvents();
    fetchProducts();
    // Automatické periodické obnovenie zobrazenia každých 30 sekúnd
    setInterval(fetchProducts, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
