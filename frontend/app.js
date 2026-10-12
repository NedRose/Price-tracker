/**
 * PriceTracker Pro — Frontend Application
 * Vanilla JS SPA with real-time analytics, glassmorphic UI, and API integration
 */

(function () {
  'use strict';

  // State Management
  const state = {
    products: [],
    activeFilter: 'all',
    searchQuery: '',
    currentDetailId: null,
    isScrapingAll: false,
    autoRefreshInterval: null,
  };

  // DOM Elements Cache
  const elements = {
    productGrid: document.getElementById('productGrid'),
    emptyState: document.getElementById('emptyState'),
    addProductSection: document.getElementById('addProductSection'),
    addProductForm: document.getElementById('addProductForm'),
    btnToggleAddForm: document.getElementById('btnToggleAddForm'),
    btnCloseForm: document.getElementById('btnCloseForm'),
    btnResetForm: document.getElementById('btnResetForm'),
    btnTestScrape: document.getElementById('btnTestScrape'),
    btnScrapeAll: document.getElementById('btnScrapeAll'),
    testScrapePreview: document.getElementById('testScrapePreview'),
    previewStatusText: document.getElementById('previewStatusText'),
    previewResults: document.getElementById('previewResults'),
    searchFilter: document.getElementById('searchFilter'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    filterChips: document.querySelectorAll('.filter-chip'),

    // Top stats
    statTotalProducts: document.getElementById('statTotalProducts'),
    statActiveProducts: document.getElementById('statActiveProducts'),
    statActiveRatio: document.getElementById('statActiveRatio'),
    statTrackedToday: document.getElementById('statTrackedToday'),
    statTargetsReached: document.getElementById('statTargetsReached'),

    // Modal
    detailModal: document.getElementById('detailModal'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalStatusBadge: document.getElementById('modalStatusBadge'),
    modalProductUrl: document.getElementById('modalProductUrl'),
    btnModalScrapeNow: document.getElementById('btnModalScrapeNow'),
    btnRefreshChart: document.getElementById('btnRefreshChart'),
    modalCurrentPrice: document.getElementById('modalCurrentPrice'),
    modalTargetPrice: document.getElementById('modalTargetPrice'),
    modalMinPrice: document.getElementById('modalMinPrice'),
    modalMaxPrice: document.getElementById('modalMaxPrice'),
    modalAvgPrice: document.getElementById('modalAvgPrice'),
    modalTrend: document.getElementById('modalTrend'),
    modalChartImg: document.getElementById('modalChartImg'),
    chartLoader: document.getElementById('chartLoader'),
    chartEmptyMessage: document.getElementById('chartEmptyMessage'),
    modalHistoryCount: document.getElementById('modalHistoryCount'),
    modalHistoryBody: document.getElementById('modalHistoryBody'),
    modalCssSelector: document.getElementById('modalCssSelector'),

    // Toast
    toastContainer: document.getElementById('toastContainer'),
  };

  // ---------------------------------------------------------
  // Utility & Formatting Functions
  // ---------------------------------------------------------

  /**
   * Format numeric price into currency display
   */
  function formatPrice(price, currency = '€') {
    if (price === null || price === undefined || isNaN(price)) {
      return '--';
    }
    const num = Number(price);
    const formattedNum = num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${currency}${formattedNum}`;
  }

  /**
   * Format ISO date string into human relative time or friendly string
   */
  function formatDate(dateStr) {
    if (!dateStr) return 'Never updated';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Recently';

      const now = new Date();
      const diffSecs = Math.floor((now.getTime() - date.getTime()) / 1000);

      if (diffSecs < 10) return 'Just now';
      if (diffSecs < 60) return `${diffSecs}s ago`;
      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  }

  /**
   * Truncate long URLs for clean presentation
   */
  function truncateUrl(url, maxLen = 45) {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      const display = parsed.hostname + parsed.pathname;
      if (display.length <= maxLen) return display;
      return display.substring(0, maxLen - 3) + '...';
    } catch {
      if (url.length <= maxLen) return url;
      return url.substring(0, maxLen - 3) + '...';
    }
  }

  /**
   * Toast notification display
   */
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `
        <svg class="toast-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" stroke-width="2">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>`;
    } else if (type === 'error') {
      iconSvg = `
        <svg class="toast-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-red)" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>`;
    } else {
      iconSvg = `
        <svg class="toast-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary-cyan)" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <div class="toast-message">${escapeHtml(message)}</div>
      <button class="toast-close" aria-label="Close notification">&times;</button>
    `;

    elements.toastContainer.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close');
    const dismiss = () => {
      toast.classList.add('toast-hide');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 250);
    };

    closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, 4500);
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

  // ---------------------------------------------------------
  // API Calls
  // ---------------------------------------------------------

  /**
   * Fetch all products from server
   */
  async function fetchProducts() {
    try {
      const response = await fetch('/api/products');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch products`);
      }
      const data = await response.json();
      state.products = Array.isArray(data) ? data : [];
      renderStats();
      renderProductGrid();
    } catch (err) {
      console.error('Error fetching products:', err);
      showToast(err.message || 'Could not load products', 'error');
    }
  }

  /**
   * Create a new product entry
   */
  async function createProduct(payload) {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.message || `Creation failed (${response.status})`);
      }

      showToast(`Added "${payload.name}" to tracking list`, 'success');
      elements.addProductForm.reset();
      elements.testScrapePreview.classList.add('hidden');
      elements.addProductSection.classList.add('collapsed');

      // Refresh list
      await fetchProducts();
    } catch (err) {
      console.error('Create product error:', err);
      showToast(err.message, 'error');
    }
  }

  /**
   * Delete a product
   */
  async function deleteProduct(productId, productName) {
    const confirmed = window.confirm(`Stop tracking and permanently delete "${productName}"?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete product (${response.status})`);
      }

      showToast(`Deleted "${productName}"`, 'info');
      if (state.currentDetailId === productId) {
        closeDetailModal();
      }
      await fetchProducts();
    } catch (err) {
      console.error('Delete error:', err);
      showToast(err.message, 'error');
    }
  }

  /**
   * Toggle active state of product
   */
  async function toggleProduct(productId) {
    try {
      const response = await fetch(`/api/products/${productId}/toggle`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to toggle product status`);
      }

      const updated = await response.json();
      const statusLabel = updated.is_active ? 'resumed' : 'paused';
      showToast(`Tracking ${statusLabel} for "${updated.name}"`, 'info');
      await fetchProducts();
    } catch (err) {
      console.error('Toggle error:', err);
      showToast(err.message, 'error');
    }
  }

  /**
   * Scrape a single product now
   */
  async function scrapeProduct(productId, btnElement = null) {
    let icon = null;
    if (btnElement) {
      icon = btnElement.querySelector('.sync-icon');
      if (icon) icon.classList.add('rotating');
      btnElement.disabled = true;
    }

    try {
      const response = await fetch(`/api/scrape/${productId}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Scraping run failed');
      }

      const result = await response.json();
      const product = state.products.find((p) => p.id === productId);
      const prodName = product ? product.name : 'Product';
      const priceText = formatPrice(result.price, product ? product.currency : '€');

      showToast(`Updated "${prodName}": ${priceText}`, 'success');
      await fetchProducts();

      // If modal currently open for this product, refresh modal details
      if (state.currentDetailId === productId) {
        await loadModalDetails(productId);
      }
    } catch (err) {
      console.error('Scrape error:', err);
      showToast(err.message, 'error');
    } finally {
      if (btnElement) {
        if (icon) icon.classList.remove('rotating');
        btnElement.disabled = false;
      }
    }
  }

  /**
   * Scrape all products at once
   */
  async function scrapeAll() {
    if (state.isScrapingAll) return;
    state.isScrapingAll = true;

    const btn = elements.btnScrapeAll;
    const icon = btn.querySelector('.sync-icon');
    if (icon) icon.classList.add('rotating');
    btn.disabled = true;

    showToast('Initiating scrape sequence for all active products...', 'info');

    try {
      const response = await fetch('/api/scrape/all', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Scrape all failed (${response.status})`);
      }

      const result = await response.json();
      const count = result.total || (Array.isArray(result) ? result.length : 'all');
      showToast(`Completed scraping cycle for ${count} products!`, 'success');
      await fetchProducts();
    } catch (err) {
      console.error('Scrape all error:', err);
      showToast(err.message, 'error');
    } finally {
      state.isScrapingAll = false;
      if (icon) icon.classList.remove('rotating');
      btn.disabled = false;
    }
  }

  /**
   * Test Scrape with URL and CSS selector before submitting
   */
  async function testScrape(url, selector) {
    if (!url || !selector) {
      showToast('Please provide both URL and CSS selector to test', 'error');
      return;
    }

    elements.testScrapePreview.classList.remove('hidden');
    elements.previewStatusText.textContent = 'Contacting target page and testing selector...';
    elements.previewResults.innerHTML = `
      <div style="display:flex; align-items:center; gap:0.5rem; color:var(--text-muted);">
        <div class="spinner" style="width:16px;height:16px;border-width:2px;"></div>
        Extracting elements...
      </div>
    `;

    try {
      const response = await fetch('/api/scrape/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, css_selector: selector }),
      });

      const data = await response.json();

      if (data.success && data.price !== null && data.price !== undefined) {
        elements.previewStatusText.textContent = 'Selector matched successfully!';
        elements.previewResults.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:0.5rem;">
            <div>
              <span class="preview-chip-success">
                Extracted Price: <strong>${data.price}</strong>
              </span>
            </div>
            ${data.raw_text ? `<div class="preview-raw-snippet">Extracted text: "${escapeHtml(data.raw_text)}"</div>` : ''}
          </div>
        `;
        showToast(`Found price: ${data.price}`, 'success');
      } else {
        elements.previewStatusText.textContent = 'Scrape Test Failed';
        elements.previewResults.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:0.5rem;">
            <div>
              <span class="preview-chip-error">
                ${escapeHtml(data.error || 'No price parsed from matched selector')}
              </span>
            </div>
            ${data.raw_text ? `<div class="preview-raw-snippet">Raw matched node text: "${escapeHtml(data.raw_text)}"</div>` : ''}
          </div>
        `;
        showToast('Could not extract valid price. Check selector.', 'error');
      }
    } catch (err) {
      elements.previewStatusText.textContent = 'Network or Server Error';
      elements.previewResults.innerHTML = `<span class="preview-chip-error">${escapeHtml(err.message)}</span>`;
      showToast(err.message, 'error');
    }
  }

  // ---------------------------------------------------------
  // Modal & Analytics View
  // ---------------------------------------------------------

  /**
   * Show product detail modal
   */
  async function showProductDetail(productId) {
    state.currentDetailId = productId;
    elements.detailModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    await loadModalDetails(productId);
  }

  async function loadModalDetails(productId) {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    elements.modalTitle.textContent = product.name;
    elements.modalProductUrl.href = product.url;
    elements.modalCssSelector.textContent = product.css_selector;
    elements.modalStatusBadge.textContent = product.is_active ? 'Active Tracking' : 'Monitoring Paused';
    elements.modalStatusBadge.style.color = product.is_active ? 'var(--color-green)' : 'var(--text-dim)';

    // Price summaries
    elements.modalCurrentPrice.textContent = formatPrice(product.current_price, product.currency);
    elements.modalTargetPrice.textContent = product.target_price ? formatPrice(product.target_price, product.currency) : 'None';

    // Reset stats & chart to loading state
    elements.modalMinPrice.textContent = '--';
    elements.modalMaxPrice.textContent = '--';
    elements.modalAvgPrice.textContent = '--';
    elements.modalTrend.textContent = '--';
    elements.modalTrend.className = 'metric-val trend-val';

    elements.chartLoader.classList.remove('hidden');
    elements.modalChartImg.classList.add('hidden');
    elements.chartEmptyMessage.classList.add('hidden');

    // Load Analytics
    fetchAnalytics(productId, product.currency);

    // Load Chart image with cache-buster
    loadChartImage(productId);

    // Load History records
    fetchPriceHistory(productId, product.currency);
  }

  async function fetchAnalytics(productId, currency) {
    try {
      const response = await fetch(`/api/products/${productId}/analytics`);
      if (!response.ok) return;

      const data = await response.json();
      if (data.statistics) {
        if (data.statistics.min !== undefined && data.statistics.min !== null) {
          elements.modalMinPrice.textContent = formatPrice(data.statistics.min, currency);
        }
        if (data.statistics.max !== undefined && data.statistics.max !== null) {
          elements.modalMaxPrice.textContent = formatPrice(data.statistics.max, currency);
        }
        if (data.statistics.mean !== undefined && data.statistics.mean !== null) {
          elements.modalAvgPrice.textContent = formatPrice(data.statistics.mean, currency);
        }
      }

      if (data.trend && data.trend.direction) {
        const dir = data.trend.direction.toLowerCase();
        let trendText = dir;
        let trendClass = 'metric-val trend-val';

        if (dir.includes('down') || dir.includes('fall') || dir.includes('decreas')) {
          trendText = '↓ Falling (Good)';
          trendClass += ' text-green';
        } else if (dir.includes('up') || dir.includes('ris') || dir.includes('increas')) {
          trendText = '↑ Rising';
          trendClass += ' text-red';
        } else {
          trendText = '→ Stable';
        }

        elements.modalTrend.textContent = trendText;
        elements.modalTrend.className = trendClass;
      }
    } catch (err) {
      console.warn('Analytics fetch skipped/failed:', err);
    }
  }

  function loadChartImage(productId) {
    const timestamp = new Date().getTime();
    const chartUrl = `/api/products/${productId}/chart?t=${timestamp}`;

    elements.modalChartImg.onload = () => {
      elements.chartLoader.classList.add('hidden');
      elements.chartEmptyMessage.classList.add('hidden');
      elements.modalChartImg.classList.remove('hidden');
    };

    elements.modalChartImg.onerror = () => {
      elements.chartLoader.classList.add('hidden');
      elements.modalChartImg.classList.add('hidden');
      elements.chartEmptyMessage.classList.remove('hidden');
    };

    elements.modalChartImg.src = chartUrl;
  }

  async function fetchPriceHistory(productId, currency) {
    elements.modalHistoryBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-dim);padding:1.5rem;">Loading historical data points...</td></tr>`;

    try {
      const response = await fetch(`/api/products/${productId}/prices`);
      if (!response.ok) throw new Error('Prices request failed');

      const data = await response.json();
      const prices = Array.isArray(data.prices) ? data.prices : [];

      elements.modalHistoryCount.textContent = `${prices.length} point${prices.length === 1 ? '' : 's'} recorded`;

      if (prices.length === 0) {
        elements.modalHistoryBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-dim);padding:1.5rem;">No historical records yet. Try scraping now!</td></tr>`;
        return;
      }

      // Sort descending by date
      const sorted = [...prices].sort((a, b) => new Date(b.scraped_at) - new Date(a.scraped_at));

      let rowsHtml = '';
      for (let i = 0; i < sorted.length; i++) {
        const item = sorted[i];
        const nextItem = sorted[i + 1]; // Older item

        let changeHtml = '<span style="color:var(--text-dim);">-</span>';
        if (nextItem && item.price !== null && nextItem.price !== null) {
          const diff = item.price - nextItem.price;
          if (diff < 0) {
            changeHtml = `<span class="text-green" style="font-weight:600;">▼ -${formatPrice(Math.abs(diff), currency)}</span>`;
          } else if (diff > 0) {
            changeHtml = `<span class="text-red" style="font-weight:600;">▲ +${formatPrice(diff, currency)}</span>`;
          } else {
            changeHtml = `<span style="color:var(--text-dim);">No change</span>`;
          }
        }

        const dateObj = new Date(item.scraped_at);
        const formattedFullDate = isNaN(dateObj) ? item.scraped_at : dateObj.toLocaleString();

        rowsHtml += `
          <tr>
            <td style="font-family:'JetBrains Mono',monospace; font-size:0.78rem;">${escapeHtml(formattedFullDate)}</td>
            <td style="color:var(--text-muted);">${formatDate(item.scraped_at)}</td>
            <td style="font-weight:700; color:#fff;">${formatPrice(item.price, currency)}</td>
            <td>${changeHtml}</td>
          </tr>
        `;
      }

      elements.modalHistoryBody.innerHTML = rowsHtml;
    } catch (err) {
      console.error('History fetch error:', err);
      elements.modalHistoryBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--color-red);padding:1.5rem;">Failed to load history table</td></tr>`;
    }
  }

  function closeDetailModal() {
    elements.detailModal.classList.add('hidden');
    document.body.style.overflow = '';
    state.currentDetailId = null;
    elements.modalChartImg.src = '';
  }

  // ---------------------------------------------------------
  // Rendering & UI
  // ---------------------------------------------------------

  /**
   * Update top analytics summary bar
   */
  function renderStats() {
    const total = state.products.length;
    const active = state.products.filter((p) => p.is_active).length;
    const targetMet = state.products.filter(
      (p) => p.target_price && p.current_price !== null && p.current_price <= p.target_price
    ).length;

    // Tracked today calculation based on updated_at
    const today = new Date().toDateString();
    const trackedToday = state.products.filter((p) => {
      if (!p.updated_at) return false;
      const d = new Date(p.updated_at);
      return !isNaN(d) && d.toDateString() === today;
    }).length;

    elements.statTotalProducts.textContent = total;
    elements.statActiveProducts.textContent = active;
    elements.statActiveRatio.textContent = total > 0 ? `${Math.round((active / total) * 100)}% active` : '0% active';
    elements.statTrackedToday.textContent = trackedToday;
    elements.statTargetsReached.textContent = targetMet;
  }

  /**
   * Render product cards grid according to filters & search
   */
  function renderProductGrid() {
    const { products, activeFilter, searchQuery } = state;

    // Apply Filter & Search
    let filtered = products.filter((p) => {
      // Filter tab
      if (activeFilter === 'active' && !p.is_active) return false;
      if (activeFilter === 'paused' && p.is_active) return false;
      if (activeFilter === 'target') {
        const isMet = p.target_price && p.current_price !== null && p.current_price <= p.target_price;
        if (!isMet) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchUrl = (p.url || '').toLowerCase().includes(q);
        const matchSelector = (p.css_selector || '').toLowerCase().includes(q);
        return matchName || matchUrl || matchSelector;
      }

      return true;
    });

    if (products.length === 0) {
      elements.productGrid.innerHTML = '';
      elements.emptyState.classList.remove('hidden');
      return;
    }

    elements.emptyState.classList.add('hidden');

    if (filtered.length === 0) {
      elements.productGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
          <p style="font-size: 1.1rem; margin-bottom: 0.5rem;">No products match your current filters.</p>
          <button class="btn btn-secondary btn-sm" onclick="resetFilters()">Reset Filters</button>
        </div>
      `;
      return;
    }

    elements.productGrid.innerHTML = filtered.map((p) => renderCardHtml(p)).join('');
    bindCardEvents();
  }

  /**
   * Generate Product Card HTML
   */
  function renderCardHtml(product) {
    const isTargetMet =
      product.target_price &&
      product.current_price !== null &&
      product.current_price <= product.target_price;

    const targetMetClass = isTargetMet ? 'target-reached' : '';
    const statusClass = product.is_active ? 'active' : 'paused';
    const statusText = product.is_active ? 'Active' : 'Paused';
    const toggleIconText = product.is_active ? 'Pause Tracking' : 'Resume Tracking';

    // Target badge display
    let targetDisplay = 'None set';
    if (product.target_price !== null && product.target_price !== undefined) {
      targetDisplay = formatPrice(product.target_price, product.currency);
    }

    return `
      <article class="product-card ${targetMetClass}" data-id="${product.id}">
        <div>
          <div class="card-top">
            <h3 class="card-title" title="${escapeHtml(product.name)}">${escapeHtml(product.name)}</h3>
            <span class="status-badge ${statusClass}">
              <span class="status-dot"></span>
              ${statusText}
            </span>
          </div>

          <div class="card-price-section">
            <div class="price-main-row">
              <span class="current-price">${formatPrice(product.current_price, product.currency)}</span>
              ${
                isTargetMet
                  ? `<span class="target-met-tag" title="Current price is at or below target!">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                      Target Hit!
                    </span>`
                  : ''
              }
            </div>

            <div class="price-meta-row">
              <span class="target-price-info">
                Target: <strong>${targetDisplay}</strong>
              </span>
            </div>
          </div>

          <div class="card-link-row">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            </svg>
            <a href="${escapeHtml(product.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(product.url)}">
              ${escapeHtml(truncateUrl(product.url))}
            </a>
          </div>
        </div>

        <div class="card-footer">
          <div class="last-updated" title="Last scraped: ${escapeHtml(product.updated_at || 'Never')}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 14 14"></polyline>
            </svg>
            <span>${formatDate(product.updated_at)}</span>
          </div>

          <div class="card-actions">
            <!-- Scrape Now Button -->
            <button class="action-btn card-btn-scrape" data-action="scrape" title="Scrape current price now">
              <svg class="sync-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
              </svg>
            </button>

            <!-- View Analytics & History Button -->
            <button class="action-btn card-btn-view" data-action="view" title="View historical chart &amp; statistics">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="20" x2="18" y2="10"></line>
                <line x1="12" y1="20" x2="12" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="14"></line>
              </svg>
            </button>

            <!-- Toggle Active Button -->
            <button class="action-btn card-btn-toggle toggle-btn ${product.is_active ? 'is-active' : 'is-paused'}" data-action="toggle" title="${toggleIconText}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${
                  product.is_active
                    ? '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
                    : '<polygon points="5 3 19 12 5 21 5 3"></polygon>'
                }
              </svg>
            </button>

            <!-- Delete Product Button -->
            <button class="action-btn delete-btn card-btn-delete" data-action="delete" title="Delete product tracking">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Bind events to dynamically generated card elements
   */
  function bindCardEvents() {
    const cards = elements.productGrid.querySelectorAll('.product-card');
    cards.forEach((card) => {
      const id = parseInt(card.dataset.id, 10);
      const product = state.products.find((p) => p.id === id);
      if (!product) return;

      // Scrape action
      const scrapeBtn = card.querySelector('.card-btn-scrape');
      if (scrapeBtn) {
        scrapeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          scrapeProduct(id, scrapeBtn);
        });
      }

      // View details action
      const viewBtn = card.querySelector('.card-btn-view');
      if (viewBtn) {
        viewBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          showProductDetail(id);
        });
      }

      // Toggle action
      const toggleBtn = card.querySelector('.card-btn-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleProduct(id);
        });
      }

      // Delete action
      const deleteBtn = card.querySelector('.card-btn-delete');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteProduct(id, product.name);
        });
      }

      // Click card body to open details
      card.addEventListener('click', (e) => {
        if (!e.target.closest('button') && !e.target.closest('a')) {
          showProductDetail(id);
        }
      });
    });
  }

  /**
   * Render loading skeletons for initial appearance
   */
  function renderSkeletons() {
    let skeletonsHtml = '';
    for (let i = 0; i < 6; i++) {
      skeletonsHtml += `
        <div class="skeleton-card">
          <div class="skeleton-shimmer"></div>
          <div>
            <div class="skeleton-line title"></div>
            <div class="skeleton-line sub"></div>
            <div class="skeleton-line price"></div>
          </div>
          <div class="skeleton-line actions"></div>
        </div>
      `;
    }
    elements.productGrid.innerHTML = skeletonsHtml;
  }

  // ---------------------------------------------------------
  // Global Event Listeners & Setup
  // ---------------------------------------------------------

  function setupEventListeners() {
    // Toggle Add Form Visibility
    elements.btnToggleAddForm.addEventListener('click', () => {
      elements.addProductSection.classList.toggle('collapsed');
      if (!elements.addProductSection.classList.contains('collapsed')) {
        document.getElementById('inputName').focus();
      }
    });

    elements.btnCloseForm.addEventListener('click', () => {
      elements.addProductSection.classList.add('collapsed');
    });

    // Add Product Form Submission
    elements.addProductForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('inputName').value.trim();
      const url = document.getElementById('inputUrl').value.trim();
      const selector = document.getElementById('inputSelector').value.trim();
      const targetVal = document.getElementById('inputTargetPrice').value.trim();
      const currency = document.getElementById('inputCurrency').value;

      if (!name || !url || !selector) {
        showToast('Please fill in all required fields (Name, URL, Selector)', 'error');
        return;
      }

      const payload = {
        name,
        url,
        css_selector: selector,
        currency,
      };

      if (targetVal !== '') {
        const parsedTarget = parseFloat(targetVal);
        if (!isNaN(parsedTarget)) {
          payload.target_price = parsedTarget;
        }
      }

      const submitBtn = document.getElementById('btnSubmitProduct');
      submitBtn.disabled = true;
      try {
        await createProduct(payload);
      } finally {
        submitBtn.disabled = false;
      }
    });

    // Test Scrape Button in Form
    elements.btnTestScrape.addEventListener('click', () => {
      const url = document.getElementById('inputUrl').value.trim();
      const selector = document.getElementById('inputSelector').value.trim();
      testScrape(url, selector);
    });

    // Scrape All Button
    elements.btnScrapeAll.addEventListener('click', () => {
      scrapeAll();
    });

    // Search filter input
    elements.searchFilter.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      if (state.searchQuery) {
        elements.btnClearSearch.classList.remove('hidden');
      } else {
        elements.btnClearSearch.classList.add('hidden');
      }
      renderProductGrid();
    });

    elements.btnClearSearch.addEventListener('click', () => {
      elements.searchFilter.value = '';
      state.searchQuery = '';
      elements.btnClearSearch.classList.add('hidden');
      renderProductGrid();
    });

    // Filter Chips
    elements.filterChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        elements.filterChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        state.activeFilter = chip.dataset.filter;
        renderProductGrid();
      });
    });

    // Modal Events
    elements.btnCloseModal.addEventListener('click', closeDetailModal);
    elements.detailModal.addEventListener('click', (e) => {
      if (e.target === elements.detailModal) {
        closeDetailModal();
      }
    });

    // Scrape Now inside Modal
    elements.btnModalScrapeNow.addEventListener('click', () => {
      if (state.currentDetailId) {
        scrapeProduct(state.currentDetailId, elements.btnModalScrapeNow);
      }
    });

    // Refresh Chart inside Modal
    elements.btnRefreshChart.addEventListener('click', () => {
      if (state.currentDetailId) {
        loadChartImage(state.currentDetailId);
      }
    });

    // Keyboard Shortcuts (Escape closes modal)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !elements.detailModal.classList.contains('hidden')) {
        closeDetailModal();
      }
    });

    // Global helper exposed for empty state button
    window.openAddForm = function () {
      elements.addProductSection.classList.remove('collapsed');
      document.getElementById('inputName').focus();
      window.scrollTo({ top: elements.addProductSection.offsetTop - 30, behavior: 'smooth' });
    };

    window.resetFilters = function () {
      elements.searchFilter.value = '';
      state.searchQuery = '';
      state.activeFilter = 'all';
      elements.btnClearSearch.classList.add('hidden');
      elements.filterChips.forEach((c) => {
        if (c.dataset.filter === 'all') c.classList.add('active');
        else c.classList.remove('active');
      });
      renderProductGrid();
    };
  }

  // Auto-refresh timer every 60 seconds
  function startAutoRefresh() {
    if (state.autoRefreshInterval) clearInterval(state.autoRefreshInterval);
    state.autoRefreshInterval = setInterval(() => {
      // Background sync without disrupting user form interaction
      fetchProducts();
    }, 60000);
  }

  // Initial Boot
  function init() {
    renderSkeletons();
    setupEventListeners();
    fetchProducts();
    startAutoRefresh();
  }

  // Start app on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
