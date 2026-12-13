/**
 * Price Tracker — Frontend Controller
 * Handcrafted vanilla JavaScript with Slovak (SK) and English (EN) localization.
 * Fully decoupled from backend, using standard REST API endpoints.
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. Slovník prekladov / Localization Dictionary
  // ---------------------------------------------------------------------------
  const I18N = {
    sk: {
      pageTitle: 'Price Tracker — Monitorovanie cien v e-shopoch',
      brandTag: 'TUKE FEI • Semestrálny projekt',
      navProducts: 'Produkty',
      navSandbox: 'Test parsera',
      btnScrapeAll: 'Aktualizovať všetko',
      btnScrapeAllTitle: 'Spustiť kontrolu cien pre všetky aktívne produkty',
      btnAddProduct: 'Pridať produkt',

      // Stats
      statTotal: 'Celkovo produktov',
      statTotalSub: 'v databáze',
      statActive: 'Aktívny monitoring',
      statTrackedToday: 'Dnešné kontroly',
      statTrackedTodaySub: 'požiadaviek',
      statTargetReached: 'Pod cieľovou cenou',
      statTargetReachedSub: 'zliav',

      // Toolbar
      searchPlaceholder: 'Hľadať podľa názvu alebo URL...',
      filterAll: 'Všetky produkty',
      filterActive: 'Aktívne',
      filterTarget: 'Zľavnené',
      filterPaused: 'Pozastavené',
      viewCardsTitle: 'Zobrazenie kariet',
      viewTableTitle: 'Zobrazenie tabuľky',

      // Table Headers
      thProduct: 'Produkt',
      thSelector: 'CSS Selektor ceny',
      thCurrentPrice: 'Aktuálna cena',
      thTarget: 'Cieľ',
      thStatus: 'Stav',
      thUpdated: 'Aktualizované',
      thActions: 'Akcie',

      // Empty state
      emptyTitle: 'Zoznam sledovaných produktov je prázdny',
      emptyText: 'Pridajte prvý produkt: vložte odkaz na e-shop a CSS selektor prvku s cenovkou.',
      btnEmptyAdd: 'Pridať prvý produkt',

      // Sandbox
      sandboxTitle: 'Testovanie parsera (Sandbox)',
      sandboxDesc: 'Rýchle overenie funkčnosti CSS selektora bez uloženia produktu do databázy. Parser odošle HTTP požiadavku, extrahuje hodnotu a zobrazí výsledok.',
      sandboxPresets: 'Príklady na test:',
      sandboxUrlLabel: 'URL adresa stránky produktu',
      sandboxSelectorLabel: 'CSS selektor prvku s cenou',
      sandboxEngineLabel: 'Scraping engine',
      btnRunSandbox: 'Otestovať parsovanie',
      sandboxPlaceholder: 'Zadajte URL a CSS selektor a kliknite na «Otestovať parsovanie»',
      sandboxTesting: 'Odosielanie HTTP požiadavky a extrakcia dát...',
      sandboxSuccess: 'Úspešne:',
      sandboxResponseTime: 'Čas odozvy',
      sandboxHttpStatus: 'Stav HTTP',
      sandboxRawText: 'Pôvodný text',
      sandboxParseError: 'Chyba parsovania:',
      sandboxNetError: 'Chyba siete:',
      sandboxSelectorNotFound: 'Selektor sa na stránke nenašiel',

      // Add Modal
      modalAddTitle: 'Nový produkt na sledovanie',
      modalAddSubtitle: 'Server bude pravidelne kontrolovať cenu a zaznamenávať históriu',
      modalAddPresets: 'Predpripravené šablóny:',
      labelUrl: 'URL adresa stránky produktu',
      labelSelector: 'CSS selektor ceny',
      btnVerify: 'Overiť',
      hintSelector: 'Napríklad:',
      labelName: 'Názov produktu (voliteľné)',
      placeholderName: 'Napríklad: Kniha A Light in the Attic',
      labelTargetPrice: 'Cieľová cena',
      labelCurrency: 'Mena',
      btnCancel: 'Zrušiť',
      btnSaveProduct: 'Uložiť produkt',

      // History Modal
      modalHistoryTitle: 'História ceny',
      linkOpenStore: 'Otvoriť v obchode',
      btnScrapeNow: 'Skontrolovať teraz',
      metricCurrent: 'Aktuálna cena',
      metricTarget: 'Cieľová cena',
      metricMin: 'Minimum',
      metricMax: 'Maximum',
      metricAvg: 'Priemerná cena',
      metricTrend: 'Trend',
      metricMedian: 'Medián',
      metricStdDev: 'Volatilita (σ)',
      recBuy: 'KÚPIŤ (BUY)',
      recWait: 'POČKAŤ (WAIT)',
      recNeutral: 'NEUTRÁLNE',
      fakeDiscountYes: '⚠ Falošná zľava',
      fakeDiscountNo: '✓ Reálna cena',
      chartCaption: 'Graf vývoja ceny',
      recordsCount: 'záznamov',
      historyCaption: 'Záznam overení cien',
      thDate: 'Dátum a čas',
      thTimeAgo: 'Pred časom',
      thRecordedPrice: 'Zaznamenaná cena',
      thChange: 'Zmena',
      selectorCodeLabel: 'CSS selektor prvku:',
      chartNoData: 'Zatiaľ nie sú zaznamenané žiadne merania. Kliknite na «Skontrolovať teraz» pre prvý záznam.',
      chartNoNumeric: 'Žiadne číselné dáta',
      historyEmpty: 'História meraní je prázdna.',

      // Card & Table
      cardCurrentPrice: 'Aktuálna cena',
      cardTarget: 'Cieľová',
      cardNoTarget: 'Nie je zadaná',
      cardDiscount: 'Zľava',
      cardRemaining: 'do cieľa',
      cardSelector: 'Selektor:',
      cardScrapeNow: 'Skontrolovať',
      cardHistory: 'História',
      cardPause: 'Pozastaviť monitoring',
      cardResume: 'Obnoviť monitoring',
      cardDelete: 'Odstrániť produkt',
      statusActive: '● Aktívny',
      statusPaused: '○ Pozastavené',

      // Search empty
      noMatchTitle: 'Pre zadaný filter sa nenašli žiadne produkty',
      noMatchSub: 'Skúste resetovať filtre alebo upraviť hľadaný výraz',
      btnResetFilters: 'Resetovať filtre',
      tableNoMatch: 'Žiadne produkty nezodpovedajú zvolenému filtru.',

      // Relative Time
      timeJustNow: 'Práve teraz',
      timeAgoS: 'pred {s} s',
      timeAgoM: 'pred {m} min',
      timeAgoH: 'pred {h} h',
      timeAgoD: 'pred {d} d',
      timeNever: 'Zatiaľ nekontrolované',
      timeRecent: 'Nedávno',

      // Trend
      trendDrop: 'Pokles',
      trendRise: 'Rast',
      trendStable: 'Stabilná',

      // Toasts & Alerts
      btnTestTelegramTitle: 'Otestovať odoslanie Telegram notifikácie',
      toastTelegramSending: 'Odosiela sa testovacia Telegram správa...',
      toastTelegramSuccess: 'Telegram notifikácia úspešne odoslaná! Skontrolujte správy bota.',
      toastTelegramError: 'Chyba pri teste Telegramu',
      toastClose: 'Zavrieť',
      toastCycleStarted: 'Spustený cyklus kontroly všetkých aktívnych produktov...',
      toastCycleFinished: 'Kontrola dokončená! Aktualizovaných produktov: {count}',
      toastCycleError: 'Chyba pri hromadnej aktualizácii ({status})',
      toastScrapeSuccess: 'Aktualizované: "{name}" — {price} ({ms} ms)',
      toastProductAdded: 'Produkt bol úspešne pridaný!',
      toastProductDeleted: 'Produkt bol zmazaný',
      toastStatusActive: 'Monitoring produktu bol obnovený',
      toastStatusPaused: 'Monitoring produktu bol pozastavený',
      toastRequiredFields: 'Vyplňte povinné polia (URL adresu a CSS selektor)',
      toastEnterUrlAndSelector: 'Zadajte URL adresu a CSS selektor na overenie',
      toastSelectorSuccess: 'Selektor funguje! Nájdená cena: {price} {currency}',
      toastSelectorFail: 'Podľa zadaného selektora sa nepodarilo extrahovať cenu',
      confirmDelete: 'Naozaj chcete zmazať produkt "{name}" vrátane celej histórie cien?',
      defaultProductName: '{domain} — produkt',

      // Footer
      footerMeta: 'TUKE FEI • Semestrálny projekt',
      footerTop: 'Hore ↑',
    },
    en: {
      pageTitle: 'Price Tracker — E-shop Price Monitoring',
      brandTag: 'TUKE FEI • Semester Project',
      navProducts: 'Products',
      navSandbox: 'Parser Sandbox',
      btnScrapeAll: 'Refresh All',
      btnScrapeAllTitle: 'Run price check for all active products',
      btnAddProduct: 'Add Product',

      // Stats
      statTotal: 'Total Products',
      statTotalSub: 'in database',
      statActive: 'Active Monitoring',
      statTrackedToday: 'Today Checks',
      statTrackedTodaySub: 'requests',
      statTargetReached: 'Target Reached',
      statTargetReachedSub: 'deals',

      // Toolbar
      searchPlaceholder: 'Search by name or URL...',
      filterAll: 'All Products',
      filterActive: 'Active',
      filterTarget: 'Target Met',
      filterPaused: 'Paused',
      viewCardsTitle: 'Grid view',
      viewTableTitle: 'Table view',

      // Table Headers
      thProduct: 'Product',
      thSelector: 'CSS Price Selector',
      thCurrentPrice: 'Current Price',
      thTarget: 'Target',
      thStatus: 'Status',
      thUpdated: 'Updated',
      thActions: 'Actions',

      // Empty state
      emptyTitle: 'Tracked product list is empty',
      emptyText: 'Add your first product: paste the e-shop link and the CSS price selector.',
      btnEmptyAdd: 'Add First Product',

      // Sandbox
      sandboxTitle: 'Parser Testing (Sandbox)',
      sandboxDesc: 'Quickly verify a CSS selector without saving the product to the database. The parser sends an HTTP request, extracts the value and displays the result.',
      sandboxPresets: 'Quick presets:',
      sandboxUrlLabel: 'Product page URL',
      sandboxSelectorLabel: 'Price CSS selector',
      sandboxEngineLabel: 'Scraping engine',
      btnRunSandbox: 'Test Parser',
      sandboxPlaceholder: 'Enter URL and CSS selector, then click "Test Parser"',
      sandboxTesting: 'Sending HTTP request and extracting data...',
      sandboxSuccess: 'Success:',
      sandboxResponseTime: 'Response time',
      sandboxHttpStatus: 'HTTP Status',
      sandboxRawText: 'Raw text',
      sandboxParseError: 'Parsing error:',
      sandboxNetError: 'Network error:',
      sandboxSelectorNotFound: 'Selector not found on page',

      // Add Modal
      modalAddTitle: 'New Product to Track',
      modalAddSubtitle: 'Server will periodically check the price and record price history',
      modalAddPresets: 'Quick presets:',
      labelUrl: 'Product page URL',
      labelSelector: 'Price CSS selector',
      btnVerify: 'Verify',
      hintSelector: 'Example:',
      labelName: 'Product name (optional)',
      placeholderName: 'e.g. Book A Light in the Attic',
      labelTargetPrice: 'Target price',
      labelCurrency: 'Currency',
      btnCancel: 'Cancel',
      btnSaveProduct: 'Save Product',

      // History Modal
      modalHistoryTitle: 'Price History',
      linkOpenStore: 'Open in Store',
      btnScrapeNow: 'Check Now',
      metricCurrent: 'Current Price',
      metricTarget: 'Target Price',
      metricMin: 'Minimum',
      metricMax: 'Maximum',
      metricAvg: 'Average Price',
      metricTrend: 'Trend',
      metricMedian: 'Median',
      metricStdDev: 'Volatility (σ)',
      recBuy: 'BUY',
      recWait: 'WAIT',
      recNeutral: 'NEUTRAL',
      fakeDiscountYes: '⚠ Fake Discount',
      fakeDiscountNo: '✓ Fair Price',
      chartCaption: 'Price Dynamics Chart',
      recordsCount: 'records',
      historyCaption: 'Price Check Log',
      thDate: 'Date & Time',
      thTimeAgo: 'Time Ago',
      thRecordedPrice: 'Recorded Price',
      thChange: 'Change',
      selectorCodeLabel: 'CSS element selector:',
      chartNoData: 'No price measurements recorded yet. Click "Check Now" for the first entry.',
      chartNoNumeric: 'No numerical data available',
      historyEmpty: 'Price history log is empty.',

      // Card & Table
      cardCurrentPrice: 'Current price',
      cardTarget: 'Target',
      cardNoTarget: 'Not set',
      cardDiscount: 'Discount',
      cardRemaining: 'to target',
      cardSelector: 'Selector:',
      cardScrapeNow: 'Check',
      cardHistory: 'History',
      cardPause: 'Pause monitoring',
      cardResume: 'Resume monitoring',
      cardDelete: 'Delete product',
      statusActive: '● Active',
      statusPaused: '○ Paused',

      // Search empty
      noMatchTitle: 'No products match your filter',
      noMatchSub: 'Try resetting the filters or modifying your search query',
      btnResetFilters: 'Reset filters',
      tableNoMatch: 'No products match the selected filter.',

      // Relative Time
      timeJustNow: 'Just now',
      timeAgoS: '{s}s ago',
      timeAgoM: '{m}m ago',
      timeAgoH: '{h}h ago',
      timeAgoD: '{d}d ago',
      timeNever: 'Never checked',
      timeRecent: 'Recently',

      // Trend
      trendDrop: 'Drop',
      trendRise: 'Rise',
      trendStable: 'Stable',

      // Toasts & Alerts
      btnTestTelegramTitle: 'Send a test Telegram notification',
      toastTelegramSending: 'Sending test Telegram message...',
      toastTelegramSuccess: 'Telegram notification sent successfully! Check your bot messages.',
      toastTelegramError: 'Telegram test error',
      toastClose: 'Close',
      toastCycleStarted: 'Started check cycle for all active products...',
      toastCycleFinished: 'Check complete! Updated products: {count}',
      toastCycleError: 'Batch update error ({status})',
      toastScrapeSuccess: 'Updated: "{name}" — {price} ({ms} ms)',
      toastProductAdded: 'Product successfully added!',
      toastProductDeleted: 'Product deleted',
      toastStatusActive: 'Product monitoring resumed',
      toastStatusPaused: 'Product monitoring paused',
      toastRequiredFields: 'Please fill in required fields (URL and CSS selector)',
      toastEnterUrlAndSelector: 'Enter URL and CSS selector to test',
      toastSelectorSuccess: 'Selector works! Extracted price: {price} {currency}',
      toastSelectorFail: 'Could not extract price using this selector',
      confirmDelete: 'Are you sure you want to delete product "{name}" and all its price history?',
      defaultProductName: '{domain} — product',

      // Footer
      footerMeta: 'TUKE FEI • Semester Project',
      footerTop: 'Top ↑',
    }
  };

  // ---------------------------------------------------------------------------
  // 2. Stav aplikácie (Application State)
  // ---------------------------------------------------------------------------
  const state = {
    lang: localStorage.getItem('price_tracker_lang') || 'sk',
    products: [],
    activeFilter: 'all', // 'all' | 'active' | 'target' | 'paused'
    searchQuery: '',
    viewMode: 'cards', // 'cards' | 'table'
    currentDetailId: null,
    isScrapingAll: false,
  };

  function t(key, params = {}) {
    const dict = I18N[state.lang] || I18N.sk;
    let str = dict[key] || (I18N.sk && I18N.sk[key]) || key;
    if (typeof str === 'string' && params) {
      Object.keys(params).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), params[k]);
      });
    }
    return str;
  }

  // ---------------------------------------------------------------------------
  // 3. Prednastavené testovacie šablóny (Presets)
  // ---------------------------------------------------------------------------
  const PRESETS = {
    book: {
      url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html',
      selector: 'p.price_color',
      name: 'Kniha: A Light in the Attic',
      target: 50.0,
      currency: '£',
    },
    alza: {
      url: 'https://www.alza.sk',
      selector: '.price-box__price',
      name: 'Alza produkt',
      target: 99.0,
      currency: '€',
    },
    heureka: {
      url: 'https://www.heureka.sk',
      selector: '.c-product-price__current',
      name: 'Heureka tovar',
      target: 45.0,
      currency: '€',
    },
    nay: {
      url: 'https://www.nay.sk',
      selector: '.price-main',
      name: 'Nay elektro',
      target: 120.0,
      currency: '€',
    },
  };

  // ---------------------------------------------------------------------------
  // 4. Cache DOM elementov
  // ---------------------------------------------------------------------------
  const el = {
    // Prepínač jazykov
    langSwitch: document.getElementById('langSwitch'),
    langBtns: document.querySelectorAll('#langSwitch .lang-btn'),

    // Hlavička a akcie
    btnTestTelegram: document.getElementById('btnTestTelegram'),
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
    sandboxEngine: document.getElementById('sandboxEngine'),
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
    btnDownloadChartPng: document.getElementById('btnDownloadChartPng'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnExportJson: document.getElementById('btnExportJson'),
    detailCurrentPrice: document.getElementById('detailCurrentPrice'),
    detailTargetPrice: document.getElementById('detailTargetPrice'),
    detailMinPrice: document.getElementById('detailMinPrice'),
    detailMaxPrice: document.getElementById('detailMaxPrice'),
    detailAvgPrice: document.getElementById('detailAvgPrice'),
    detailTrend: document.getElementById('detailTrend'),
    pandasAuditCard: document.getElementById('pandasAuditCard'),
    detailRecommendation: document.getElementById('detailRecommendation'),
    detailFakeDiscountBadge: document.getElementById('detailFakeDiscountBadge'),
    detailMedianPrice: document.getElementById('detailMedianPrice'),
    detailStdDev: document.getElementById('detailStdDev'),
    detailRecReason: document.getElementById('detailRecReason'),
    detailDiscountVerdict: document.getElementById('detailDiscountVerdict'),
    detailRecordCount: document.getElementById('detailRecordCount'),
    svgChartStage: document.getElementById('svgChartStage'),
    historyTableBody: document.getElementById('historyTableBody'),
    detailSelectorCode: document.getElementById('detailSelectorCode'),

    // Notifikácie (Toasts)
    toastStack: document.getElementById('toastStack'),
  };

  // ---------------------------------------------------------------------------
  // 5. Pomocné formátovacie funkcie a i18n logika
  // ---------------------------------------------------------------------------
  function formatPrice(price, currency = '€') {
    if (price === null || price === undefined || isNaN(price)) return '—';
    const num = Number(price);
    const locale = state.lang === 'en' ? 'en-US' : 'sk-SK';
    return `${num.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return t('timeNever');
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return t('timeRecent');
      const diffSecs = Math.floor((Date.now() - date.getTime()) / 1000);
      if (diffSecs < 15) return t('timeJustNow');
      if (diffSecs < 60) return t('timeAgoS', { s: diffSecs });
      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return t('timeAgoM', { m: diffMins });
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return t('timeAgoH', { h: diffHours });
      const diffDays = Math.floor(diffHours / 24);
      return t('timeAgoD', { d: diffDays });
    } catch {
      return t('timeRecent');
    }
  }

  function extractDomain(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return 'shop';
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

  function showToast(message, type = 'info', durationMs = 3800) {
    if (!el.toastStack) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconSvg =
      type === 'success'
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>'
        : type === 'error'
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-content">${escapeHtml(message)}</div>
      <button class="toast-close" aria-label="${escapeHtml(t('toastClose'))}">&times;</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      removeToast(toast);
    });

    el.toastStack.appendChild(toast);

    const timer = setTimeout(() => {
      removeToast(toast);
    }, durationMs);

    toast._timer = timer;
  }

  function removeToast(toast) {
    if (!toast || toast.dataset.leaving) return;
    toast.dataset.leaving = 'true';
    if (toast._timer) clearTimeout(toast._timer);
    toast.classList.add('toast-leave');
    setTimeout(() => {
      if (toast.parentElement) toast.parentElement.removeChild(toast);
    }, 200);
  }

  function setLanguage(lang) {
    if (!I18N[lang]) lang = 'sk';
    state.lang = lang;
    localStorage.setItem('price_tracker_lang', lang);

    document.documentElement.lang = lang;
    document.title = t('pageTitle');

    // Aktualizácia tlačidiel v prepínači
    if (el.langBtns) {
      el.langBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
      });
    }

    // Preklad všetkých označených textových elementov
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      if (key) node.textContent = t(key);
    });

    // Preklad placeholderov
    document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      const key = node.dataset.i18nPlaceholder;
      if (key) node.placeholder = t(key);
    });

    // Preklad atribútov title
    document.querySelectorAll('[data-i18n-title]').forEach((node) => {
      const key = node.dataset.i18nTitle;
      if (key) node.title = t(key);
    });

    // Prekreslenie dynamických zoznamov a komponentov
    renderStats();
    renderProductsView();

    // Ak je otvorené modálne okno detailu, aktualizovať v ňom texty
    if (state.currentDetailId) {
      loadHistoryModalData(state.currentDetailId);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Komunikácia s Backend REST API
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
      console.error('Failed to fetch products:', err);
      showToast(`${t('sandboxNetError')} ${err.message}`, 'error');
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
        throw new Error(errJson.detail || `HTTP ${res.status}`);
      }

      const created = await res.json();
      showToast(t('toastProductAdded'), 'success');
      closeAddModal();
      await fetchProducts();

      // Hneď spustíme prvú kontrolu
      if (created && created.id) {
        scrapeProduct(created.id, null);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteProduct(productId, productName) {
    const promptMsg = t('confirmDelete', { name: productName || '' });
    if (!confirm(promptMsg)) return;

    try {
      const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `HTTP ${res.status}`);
      }

      showToast(t('toastProductDeleted'), 'info');
      if (state.currentDetailId === productId) {
        closeHistoryModal();
      }
      await fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function toggleProduct(productId) {
    try {
      const res = await fetch(`/api/products/${productId}/toggle`, { method: 'POST' });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `HTTP ${res.status}`);
      }

      const updated = await res.json();
      showToast(updated.is_active ? t('toastStatusActive') : t('toastStatusPaused'), 'info');
      await fetchProducts();

      if (state.currentDetailId === productId) {
        await loadHistoryModalData(productId);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function scrapeProduct(productId, btnElement) {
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
        throw new Error(errJson.detail || t('sandboxParseError'));
      }

      const result = await res.json();
      const product = state.products.find((p) => p.id === productId);
      const prodName = product ? product.name : t('thProduct');
      const priceText = formatPrice(result.price, result.currency || (product ? product.currency : '€'));

      showToast(t('toastScrapeSuccess', { name: prodName, price: priceText, ms: result.response_time_ms }), 'success');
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
    const icon = btn ? btn.querySelector('.sync-icon') : null;
    if (icon) icon.classList.add('rotating');
    if (btn) btn.disabled = true;

    showToast(t('toastCycleStarted'), 'info');

    try {
      const res = await fetch('/api/scrape/all', { method: 'POST' });
      if (!res.ok) throw new Error(t('toastCycleError', { status: res.status }));
      const result = await res.json();
      const count = result.total || result.successful || state.products.length;
      showToast(t('toastCycleFinished', { count }), 'success');
      await fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      state.isScrapingAll = false;
      if (icon) icon.classList.remove('rotating');
      if (btn) btn.disabled = false;
    }
  }

  async function runSandboxTest(url, selector, targetContainer, engine = 'httpx') {
    if (!url || !selector) {
      showToast(t('toastEnterUrlAndSelector'), 'error');
      return;
    }

    targetContainer.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; color:var(--text-muted); font-size:0.85rem;">
        <span class="spinner"></span>
        <span>${escapeHtml(t('sandboxTesting'))}</span>
      </div>
    `;

    try {
      const res = await fetch('/api/scrape/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, css_selector: selector, engine }),
      });

      const data = await res.json();

      if (data.success && data.price !== null && data.price !== undefined) {
        targetContainer.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:6px; width:100%;">
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <span style="color:var(--green-bright); font-weight:700; font-size:1.15rem; font-family:var(--font-mono);">
                ${escapeHtml(t('sandboxSuccess'))} ${formatPrice(data.price, data.currency || '€')}
              </span>
              <span style="font-size:0.75rem; color:var(--text-dim); font-family:var(--font-mono);">
                ${escapeHtml(t('sandboxResponseTime'))}: ${data.response_time_ms} ms | ${escapeHtml(t('sandboxHttpStatus'))}: ${data.status_code || 200}
              </span>
            </div>
            ${data.raw_text ? `<div style="font-size:0.78rem; color:var(--text-muted); font-family:var(--font-mono); background:var(--bg-surface-raised); padding:4px 8px; border-radius:4px;">${escapeHtml(t('sandboxRawText'))}: "${escapeHtml(data.raw_text)}"</div>` : ''}
          </div>
        `;
        showToast(t('toastSelectorSuccess', { price: data.price, currency: data.currency || '' }), 'success');
      } else {
        targetContainer.innerHTML = `
          <div style="color:var(--red-bright); font-size:0.85rem; width:100%;">
            <strong>${escapeHtml(t('sandboxParseError'))}</strong> ${escapeHtml(data.error || t('sandboxSelectorNotFound'))}
            ${data.raw_text ? `<div style="margin-top:6px; font-size:0.75rem; color:var(--text-dim); font-family:var(--font-mono);">${escapeHtml(t('sandboxRawText'))}: "${escapeHtml(data.raw_text)}"</div>` : ''}
          </div>
        `;
        showToast(t('toastSelectorFail'), 'error');
      }
    } catch (err) {
      targetContainer.innerHTML = `<span style="color:var(--red-bright); font-size:0.85rem;">${escapeHtml(t('sandboxNetError'))} ${escapeHtml(err.message)}</span>`;
      showToast(err.message, 'error');
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Vykresľovanie zobrazenia a štatistík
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
          <p style="font-size: 1rem; margin-bottom: 8px; font-weight: 600; color: #fff;">${escapeHtml(t('noMatchTitle'))}</p>
          <p style="font-size: 0.85rem; color: var(--text-dim); margin-bottom: 16px;">${escapeHtml(t('noMatchSub'))}</p>
          <button class="btn btn-secondary btn-sm" id="btnResetSearch">${escapeHtml(t('btnResetFilters'))}</button>
        </div>
      `;

      if (state.viewMode === 'cards') {
        el.productGrid.innerHTML = emptySearchHtml;
        el.tableCard.classList.add('hidden');
      } else {
        el.productGrid.innerHTML = '';
        el.tableCard.classList.remove('hidden');
        el.productsTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:36px; color:var(--text-muted);">${escapeHtml(t('tableNoMatch'))}</td></tr>`;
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
    const statusText = p.is_active ? t('statusActive') : t('statusPaused');

    let targetDiffMarkup = '';
    if (p.target_price !== null && p.current_price !== null) {
      const diff = p.current_price - p.target_price;
      if (diff <= 0) {
        targetDiffMarkup = `<span class="target-diff good">${t('cardDiscount')} -${formatPrice(Math.abs(diff), p.currency)}</span>`;
      } else {
        targetDiffMarkup = `<span class="target-diff waiting">+${formatPrice(diff, p.currency)} ${t('cardRemaining')}</span>`;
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
            <span class="price-caption">${t('cardCurrentPrice')}</span>
            <span class="price-val">${formatPrice(p.current_price, p.currency)}</span>
          </div>

          <div class="price-target-info">
            <span class="price-caption">${t('cardTarget')}</span>
            <span class="target-val">${p.target_price ? formatPrice(p.target_price, p.currency) : t('cardNoTarget')}</span>
            ${targetDiffMarkup}
          </div>
        </div>

        <div class="card-meta">
          <span>${t('cardSelector')} <code class="selector-tag" title="${escapeHtml(p.css_selector)}">${escapeHtml(p.css_selector)}</code></span>
          <span>${formatDate(p.updated_at)}</span>
        </div>

        <div class="card-actions">
          <button class="card-btn primary btn-scrape-item" data-id="${p.id}" title="${t('cardScrapeNow')}">
            <svg class="sync-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            <span>${t('cardScrapeNow')}</span>
          </button>

          <button class="card-btn btn-history-item" data-id="${p.id}" title="${t('cardHistory')}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <span>${t('cardHistory')}</span>
          </button>

          <button class="card-btn-icon btn-toggle-item" data-id="${p.id}" title="${p.is_active ? t('cardPause') : t('cardResume')}">
            ${p.is_active ? '⏸' : '▶'}
          </button>

          <button class="card-btn-icon danger btn-delete-item" data-id="${p.id}" data-name="${escapeHtml(p.name)}" title="${t('cardDelete')}">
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
    const statusText = p.is_active ? t('statusActive') : t('statusPaused');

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
            <button class="card-btn-icon btn-scrape-item" data-id="${p.id}" title="${t('cardScrapeNow')}"><svg class="sync-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg></button>
            <button class="card-btn-icon btn-history-item" data-id="${p.id}" title="${t('cardHistory')}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></button>
            <button class="card-btn-icon btn-toggle-item" data-id="${p.id}" title="${p.is_active ? t('cardPause') : t('cardResume')}">${p.is_active ? '⏸' : '▶'}</button>
            <button class="card-btn-icon danger btn-delete-item" data-id="${p.id}" data-name="${escapeHtml(p.name)}" title="${t('cardDelete')}">&times;</button>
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
  // 8. Modálne dialógy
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
    if (el.btnDownloadChartPng) el.btnDownloadChartPng.href = `/api/products/${productId}/chart.png`;
    if (el.btnExportCsv) el.btnExportCsv.href = `/api/products/${productId}/export/csv`;
    if (el.btnExportJson) el.btnExportJson.href = `/api/products/${productId}/export/json`;

    if (el.modalProductStatus) {
      el.modalProductStatus.textContent = product.is_active ? t('statusActive') : t('statusPaused');
      el.modalProductStatus.className = `badge-status ${product.is_active ? 'active' : 'paused'}`;
    }

    if (el.detailCurrentPrice) {
      el.detailCurrentPrice.textContent = formatPrice(product.current_price, product.currency);
    }
    if (el.detailTargetPrice) {
      el.detailTargetPrice.textContent = product.target_price ? formatPrice(product.target_price, product.currency) : t('cardNoTarget');
    }

    try {
      const [pricesRes, analyticsRes] = await Promise.all([
        fetch(`/api/products/${productId}/prices`),
        fetch(`/api/products/${productId}/advanced-analytics`),
      ]);

      const pricesData = pricesRes.ok ? await pricesRes.json() : { prices: [] };
      const analyticsData = analyticsRes.ok ? await analyticsRes.json() : null;

      const records = Array.isArray(pricesData.prices) ? pricesData.prices : [];
      if (el.detailRecordCount) el.detailRecordCount.textContent = `${records.length} ${t('recordsCount')}`;

      if (analyticsData) {
        if (el.detailMinPrice) el.detailMinPrice.textContent = analyticsData.min_price !== null ? formatPrice(analyticsData.min_price, product.currency) : '—';
        if (el.detailMaxPrice) el.detailMaxPrice.textContent = analyticsData.max_price !== null ? formatPrice(analyticsData.max_price, product.currency) : '—';
        if (el.detailAvgPrice) el.detailAvgPrice.textContent = analyticsData.mean_price !== null ? formatPrice(analyticsData.mean_price, product.currency) : '—';

        if (el.detailTrend) {
          const dir = analyticsData.trend_direction;
          const pct = analyticsData.change_pct ?? 0;
          if (dir === 'Decreasing' || dir === 'decreasing') {
            el.detailTrend.textContent = `${t('trendDrop')} (-${Math.abs(pct)}%)`;
          } else if (dir === 'Increasing' || dir === 'increasing') {
            el.detailTrend.textContent = `${t('trendRise')} (+${pct}%)`;
          } else {
            el.detailTrend.textContent = `${t('trendStable')} (${pct}%)`;
          }
        }

        if (el.pandasAuditCard) {
          el.pandasAuditCard.classList.remove('hidden', 'is-fake', 'is-buy');
          if (analyticsData.is_fake_discount) {
            el.pandasAuditCard.classList.add('is-fake');
          } else if (analyticsData.recommendation === 'BUY') {
            el.pandasAuditCard.classList.add('is-buy');
          }

          if (el.detailRecommendation) {
            const rec = analyticsData.recommendation || 'NEUTRAL';
            el.detailRecommendation.className = `audit-rec-badge rec-${rec.toLowerCase()}`;
            el.detailRecommendation.textContent =
              rec === 'BUY' ? t('recBuy') : rec === 'WAIT' ? t('recWait') : t('recNeutral');
          }

          if (el.detailFakeDiscountBadge) {
            const isFake = Boolean(analyticsData.is_fake_discount);
            el.detailFakeDiscountBadge.className = `audit-discount-badge ${isFake ? 'disc-fake' : 'disc-ok'}`;
            el.detailFakeDiscountBadge.textContent = isFake ? t('fakeDiscountYes') : t('fakeDiscountNo');
          }

          if (el.detailMedianPrice) {
            el.detailMedianPrice.textContent =
              analyticsData.median_price !== null ? formatPrice(analyticsData.median_price, product.currency) : '—';
          }
          if (el.detailStdDev) {
            el.detailStdDev.textContent =
              analyticsData.std_dev !== null ? `${analyticsData.std_dev.toFixed(2)} ${product.currency}` : '—';
          }
          if (el.detailRecReason) {
            el.detailRecReason.textContent = analyticsData.recommendation_reason || '';
          }
          if (el.detailDiscountVerdict) {
            el.detailDiscountVerdict.textContent = analyticsData.discount_verdict || '';
          }
        }
      } else if (el.pandasAuditCard) {
        el.pandasAuditCard.classList.add('hidden');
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
        <div style="height:100%; display:flex; align-items:center; justify-content:center; color:var(--text-dim); font-size:0.85rem; padding: 20px; text-align: center;">
          ${escapeHtml(t('chartNoData'))}
        </div>
      `;
      return;
    }

    const sorted = [...records].sort((a, b) => new Date(a.scraped_at) - new Date(b.scraped_at));
    const valid = sorted.filter((r) => r.price !== null && !isNaN(r.price));

    if (valid.length === 0) {
      el.svgChartStage.innerHTML = `<div style="height:100%; display:flex; align-items:center; justify-content:center; color:var(--text-dim);">${escapeHtml(t('chartNoNumeric'))}</div>`;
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
      el.historyTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:24px; color:var(--text-dim);">${escapeHtml(t('historyEmpty'))}</td></tr>`;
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
      const dateStr = isNaN(d.getTime()) ? cur.scraped_at : d.toLocaleString(state.lang === 'en' ? 'en-US' : 'sk-SK');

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
  // 9. Event Listeners & Wiring
  // ---------------------------------------------------------------------------
  function setupEvents() {
    // Prepínač jazyka (SK / EN)
    if (el.langBtns) {
      el.langBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosenLang = btn.dataset.lang;
          if (chosenLang && chosenLang !== state.lang) {
            setLanguage(chosenLang);
          }
        });
      });
    }

    // Horné tlačidlo Aktualizovať všetko
    if (el.btnScrapeAll) {
      el.btnScrapeAll.addEventListener('click', scrapeAllProducts);
    }

    // Tlačidlo testu Telegram notifikácií
    if (el.btnTestTelegram) {
      el.btnTestTelegram.addEventListener('click', async () => {
        el.btnTestTelegram.disabled = true;
        showToast(t('toastTelegramSending'), 'info');
        try {
          const res = await fetch('/api/notifications/test-telegram', { method: 'POST' });
          const data = await res.json();
          if (res.ok && data.success) {
            showToast(t('toastTelegramSuccess'), 'success');
          } else {
            showToast(data.detail || t('toastTelegramError'), 'error');
          }
        } catch (err) {
          showToast(err.message, 'error');
        } finally {
          el.btnTestTelegram.disabled = false;
        }
      });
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
          showToast(t('toastEnterUrlAndSelector'), 'error');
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
          showToast(t('toastRequiredFields'), 'error');
          return;
        }

        if (!name) {
          name = t('defaultProductName', { domain: extractDomain(url) });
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
        const engine = el.sandboxEngine ? el.sandboxEngine.value : 'httpx';
        runSandboxTest(url, selector, el.sandboxOutput, engine);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 10. Inicializácia aplikácie
  // ---------------------------------------------------------------------------
  function init() {
    setupEvents();
    setLanguage(state.lang);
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
