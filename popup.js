// Flaex Clipper — Rich Popup (V0.1 spec compliant)
// Uses Convex HTTP routes exposed at /clipper/* on your Convex deployment.

const PRESETS = [
  'Favorites', 'Tools to try', 'Marketing stack', 'AI agents',
  'Design tools', 'Dev tools', 'Research tools', 'Competitors', 'Inspiration'
];

let currentTab = null;
let currentCheck = null; // result of /check-url
let selectedCollections = new Set();
let cfg = { token: '', convexUrl: 'https://hallowed-finch-683.convex.site' };

const els = {
  tokenSetup: document.getElementById('token-setup'),
  main: document.getElementById('main-content'),
  urlBar: document.getElementById('url-bar'),
  tokenInput: document.getElementById('token-input'),
  convexInput: document.getElementById('convex-url-input'),
  saveTokenBtn: document.getElementById('save-token-btn'),
  openSettings: document.getElementById('open-settings-btn'),

  statusRow: document.getElementById('status-row'),
  listedView: document.getElementById('listed-view'),
  unlistedView: document.getElementById('unlisted-view'),

  toolLogo: document.getElementById('tool-logo'),
  toolName: document.getElementById('tool-name'),
  toolMeta: document.getElementById('tool-meta'),
  toolDesc: document.getElementById('tool-desc'),
  toolRating: document.getElementById('tool-rating'),

  unlistedName: document.getElementById('unlisted-name'),
  unlistedHost: document.getElementById('unlisted-host'),
  unlistedAi: document.getElementById('unlisted-ai'),

  collections: document.getElementById('collections'),
  customCol: document.getElementById('custom-collection'),
  notes: document.getElementById('notes'),
  notify: document.getElementById('notify'),

  saveBtn: document.getElementById('save-btn'),
  suggestBtn: document.getElementById('suggest-btn'),
  searchBtn: document.getElementById('search-btn'),
  result: document.getElementById('result'),

  headerSettingsBtn: document.getElementById('header-settings-btn'),
  settingsView: document.getElementById('settings-view'),
  settingsTokenInput: document.getElementById('settings-token-input'),
  settingsSaveBtn: document.getElementById('settings-save-btn'),
  settingsDisconnectBtn: document.getElementById('settings-disconnect-btn'),
  settingsBackBtn: document.getElementById('settings-back-btn'),
  settingsGetTokenLink: document.getElementById('settings-get-token-link'),
  settingsResult: document.getElementById('settings-result'),
};

async function loadConfig() {
  return new Promise((res) => {
    chrome.runtime.sendMessage({ type: 'GET_CONFIG' }, (reply) => {
      if (reply) {
        cfg = { ...cfg, ...reply };
        // Only override the input if user has a custom value saved
        if (cfg.convexUrl && !cfg.convexUrl.includes('your-deployment') && !cfg.convexUrl.includes('production-convex')) {
          els.convexInput.value = cfg.convexUrl;
        }
      }
      res(cfg);
    });
  });
}

function saveConfig(token, convexUrl) {
  return new Promise((res) => {
    chrome.runtime.sendMessage({ type: 'SET_CONFIG', token, convexUrl }, res);
  });
}

// Production Convex URL - change this to your actual deployed Convex URL before releasing
const PRODUCTION_CONVEX_URL = 'https://hallowed-finch-683.convex.site';

function getCurrentTab() {
  return new Promise((r) => chrome.tabs.query({ active: true, currentWindow: true }, (t) => r(t[0] || null)));
}

function setResult(msg, isError = false) {
  els.result.textContent = msg;
  els.result.style.color = isError ? '#f87171' : '#64748b';
}

function renderCollections() {
  els.collections.innerHTML = '';
  PRESETS.forEach((name) => {
    const el = document.createElement('div');
    el.className = `chip`;
    el.textContent = name;
    if (selectedCollections.has(name)) el.style.background = 'rgba(13,148,136,.35)';
    el.onclick = () => {
      if (selectedCollections.has(name)) selectedCollections.delete(name);
      else selectedCollections.add(name);
      renderCollections();
    };
    els.collections.appendChild(el);
  });
}

function showListed(tool) {
  els.listedView.classList.remove('hidden');
  els.unlistedView.classList.add('hidden');

  els.toolName.textContent = tool.name || 'Tool';
  els.toolMeta.textContent = tool.pricingDetails || tool.pricing || '';
  els.toolDesc.textContent = tool.shortDescription || '';
  els.toolRating.textContent = tool.rating ? `★ ${tool.rating.toFixed(1)}` : '';

  if (tool.imageUrl) {
    els.toolLogo.src = tool.imageUrl;
    els.toolLogo.style.display = 'block';
  } else {
    els.toolLogo.style.display = 'none';
  }

  els.statusRow.innerHTML = `<span class="status-pill listed">Listed on Flaex</span>`;
}

function showUnlisted(info) {
  els.listedView.classList.add('hidden');
  els.unlistedView.classList.remove('hidden');

  els.unlistedName.textContent = info?.signal?.displayName || currentTab?.title || 'Unknown tool';
  els.unlistedHost.textContent = currentTab ? new URL(currentTab.url).hostname : '';
  els.unlistedAi.textContent = info?.signal
    ? `${info.signal.saveCount || 0} other saves • ${info.signal.category || 'Uncategorized'}`
    : 'First to save — this will create a community demand signal.';

  els.statusRow.innerHTML = `<span class="status-pill unlisted">Not listed yet</span>`;
}

async function checkCurrentPage() {
  if (!currentTab?.url || !cfg.token) return;

  // Handle browser system pages gracefully
  if (currentTab.url.startsWith('chrome://') || 
      currentTab.url.startsWith('chrome-extension://') || 
      currentTab.url.startsWith('about:')) {
    els.urlBar.textContent = 'System Page';
    els.statusRow.innerHTML = `<span class="status-pill unlisted">Cannot clip browser system pages</span>`;
    els.listedView.classList.add('hidden');
    els.unlistedView.classList.add('hidden');
    return;
  }

  els.urlBar.textContent = new URL(currentTab.url).hostname;

  const base = (cfg.convexUrl || '').replace(/\/$/, '').replace('.cloud', '.site');

  // Fetch both check + current limits/status in parallel
  const checkUrl = `${base}/clipper/check-url?url=${encodeURIComponent(currentTab.url)}`;
  const statusUrl = `${base}/clipper/status`;

  try {
    const [checkRes, statusRes] = await Promise.all([
      fetch(checkUrl, {
        headers: { 'Authorization': `Bearer ${cfg.token}` }
      }),
      fetch(statusUrl, {
        headers: { 'Authorization': `Bearer ${cfg.token}` }
      })
    ]);

    const checkData = await checkRes.json();
    const statusData = await statusRes.json();

    if (checkRes.status === 401 || statusRes.status === 401 || checkData.error?.includes('token') || statusData.error?.includes('token')) {
      els.statusRow.innerHTML = `<span class="status-pill unlisted" style="background:rgba(239,68,68,.15); color:#f87171;">Invalid token. Please reconnect.</span>`;
      els.listedView.classList.add('hidden');
      els.unlistedView.classList.add('hidden');
      return;
    }

    currentCheck = checkData;
    window.__clipperStatus = statusData.status; // expose for save handling

    if (checkData.listed && checkData.tool) {
      showListed(checkData.tool);
    } else {
      showUnlisted(checkData);
    }

    // Show live usage in the main UI
    renderUsageStatus(statusData.status);
  } catch (e) {
    console.error('Clipper page check failed:', e);
    els.statusRow.innerHTML = `<span class="status-pill unlisted">Could not reach Flaex (check token + endpoint)</span>`;
  }
}

function renderUsageStatus(status) {
  if (!status) return;

  const isPro = status.isPro;
  const remaining = status.savesRemaining;
  const limit = status.dailyLimit;

  const pillColor = isPro ? 'pro-pill' : (remaining <= 3 ? 'danger-pill' : 'warn-pill');
  const saveText = isPro ? '∞ saves today (Pro)' : `${remaining}/${limit} saves today`;

  els.statusRow.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; font-size:11px;">
      <span class="status-pill ${pillColor}">
        ${isPro ? 'PRO' : 'FREE'} • ${saveText}
      </span>
      ${!isPro && remaining <= 5 ? `<button id="upgrade-hint" style="font-size:10px; padding:1px 6px; border-radius:4px; background:#0d9488; color:white; border:none; cursor:pointer;">Upgrade</button>` : ''}
    </div>
  `;

  const upgradeBtn = document.getElementById('upgrade-hint');
  if (upgradeBtn) {
    upgradeBtn.onclick = () => window.open('https://www.flaex.ai/pricing', '_blank');
  }
}

async function performSave(isSuggest = false) {
  if (!currentTab?.url || !cfg.token) {
    setResult('Missing token or page URL', true);
    return;
  }

  const base = (cfg.convexUrl || '').replace(/\/$/, '').replace('.cloud', '.site');
  const endpoint = isSuggest ? '/clipper/suggest' : '/clipper/save';

  const payload = {
    url: currentTab.url,
    name: currentTab.title,
    collection: [...selectedCollections].join(', ') || els.customCol.value.trim() || undefined,
    personalNotes: els.notes.value.trim() || undefined,
    notifyOnListing: els.notify.checked,
  };

  setResult('Saving…');

  try {
    const res = await fetch(`${base}${endpoint}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cfg.token}`
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();

    if (json.success) {
      let msg = json.listed
        ? 'Saved! Added to your bookmarks & collections on Flaex.'
        : 'Saved privately. Signal created for the community.';

      if (json.proEnrichment) {
        msg += ' (Pro: richer data applied)';
        // Could expand the result with more details
      }

      setResult(msg, false);

      // Refresh status after successful save
      const statusUrl = `${base}/clipper/status`;
      try {
        const sRes = await fetch(statusUrl, {
          headers: { 'Authorization': `Bearer ${cfg.token}` }
        });
        const sData = await sRes.json();
        window.__clipperStatus = sData.status;
        renderUsageStatus(sData.status);
      } catch (_) {}

      // Show quick pro enrichment note if present
      if (json.proEnrichment) {
        const extra = document.createElement('div');
        extra.style.cssText = 'margin-top:6px;font-size:10px;color:#64748b;';
        extra.textContent = 'Pro enrichment: better description + screenshot ready';
        els.result.appendChild(extra);
      }

      // Optional: open saved tools page
      // setTimeout(() => window.open('https://www.flaex.ai/dashboard/saved-tools', '_blank'), 800);
    } else if (json.error === 'DAILY_LIMIT_REACHED' || json.error === 'COLLECTION_LIMIT_REACHED') {
      // === UPSELL MESSAGING ===
      const upgradeUrl = 'https://www.flaex.ai/pricing';
      els.result.innerHTML = `
        <div style="padding:8px 10px; border-radius:8px; background:rgba(13,148,136,0.1); border:1px solid rgba(13,148,136,0.3); font-size:12px;">
          <div style="font-weight:600; color:#5eead4; margin-bottom:4px;">${json.error === 'DAILY_LIMIT_REACHED' ? 'Daily limit reached' : 'Collection limit reached'}</div>
          <div style="color:#64748b; margin-bottom:6px;">${json.message || 'Upgrade for more power.'}</div>
          <button id="upsell-btn" style="background:#0d9488; color:white; border:none; padding:4px 10px; border-radius:6px; font-size:11px; cursor:pointer;">Upgrade to Pro →</button>
        </div>
      `;
      const btn = document.getElementById('upsell-btn');
      if (btn) btn.onclick = () => window.open(upgradeUrl, '_blank');
    } else {
      setResult(json.message || json.error || 'Save failed', true);
    }
  } catch (e) {
    setResult('Network error — verify Convex URL and token', true);
  }
}

function doSearch() {
  const q = currentTab?.title || '';
  window.open(`https://www.flaex.ai/?q=${encodeURIComponent(q)}`, '_blank');
}

async function init() {
  await loadConfig();

  // Set a sensible default Convex URL (production) if needed
  if (!els.convexInput.value || els.convexInput.value.includes('your-deployment') || els.convexInput.value.includes('production-convex')) {
    els.convexInput.value = PRODUCTION_CONVEX_URL;
  }
  cfg.convexUrl = els.convexInput.value;

  currentTab = await getCurrentTab();

  // === FIRST TIME SETUP (much simpler for normal users) ===
  if (!cfg.token) {
    els.tokenSetup.classList.remove('hidden');
    els.main.classList.add('hidden');

    // Primary button: Open the nice OAuth-like connect page (recommended)
    els.openSettings.onclick = () => {
      window.open('https://www.flaex.ai/clipper/connect', '_blank');
    };

    // "I already have a token" reveals the minimal manual paste UI (fallback)
    const alreadyHave = document.getElementById('already-have-token');
    const pasteArea = document.getElementById('token-paste-area');
    if (alreadyHave && pasteArea) {
      alreadyHave.onclick = (e) => {
        e.preventDefault();
        pasteArea.style.display = 'block';
        alreadyHave.style.display = 'none';
      };
    }

    // Show advanced (Convex URL) only if user clicks the link
    const advancedLink = document.getElementById('show-advanced');
    const advancedArea = document.getElementById('advanced-area');
    if (advancedLink && advancedArea) {
      advancedLink.onclick = (e) => {
        e.preventDefault();
        advancedArea.style.display = advancedArea.style.display === 'block' ? 'none' : 'block';
      };
    }

    // Manual token save (fallback only)
    els.saveTokenBtn.onclick = async () => {
      const t = els.tokenInput.value.trim();
      const u = els.convexInput.value.trim() || PRODUCTION_CONVEX_URL;

      if (!t) {
        return alert('Please paste the token from the connect page');
      }

      window.__manuallySavingToken = true;
      await saveConfig(t, u);
      cfg.token = t;
      cfg.convexUrl = u;

      els.tokenSetup.classList.add('hidden');
      els.main.classList.remove('hidden');
      renderCollections();
      await checkCurrentPage();
      
      setTimeout(() => { window.__manuallySavingToken = false; }, 500);
    };

  } else {
    // Already connected → show the normal UI
    els.tokenSetup.classList.add('hidden');
    els.main.classList.remove('hidden');
    renderCollections();
    await checkCurrentPage();
  }

  // Main action buttons (only visible after connection)
  els.saveBtn.onclick = () => performSave(false);
  els.suggestBtn.onclick = () => performSave(true);
  els.searchBtn.onclick = doSearch;

  // Keyboard shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      performSave(false);
    }
  });

  // Auto-refresh popup if token was set from the web connect page (via content script)
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.clipperToken?.newValue && !window.__manuallySavingToken) {
      // Token was just set externally — reload to show main UI
      window.location.reload();
    }
  });

  // === SETTINGS VIEW EVENT LISTENERS ===
  let viewBeforeSettings = 'token-setup';

  els.headerSettingsBtn.onclick = () => {
    // If settings view is already active, act like clicking 'Back'
    if (!els.settingsView.classList.contains('hidden')) {
      goBackFromSettings();
      return;
    }

    // Determine current view before settings
    if (!els.tokenSetup.classList.contains('hidden')) {
      viewBeforeSettings = 'token-setup';
    } else if (!els.main.classList.contains('hidden')) {
      viewBeforeSettings = 'main';
    }

    // Hide others, show settings
    els.tokenSetup.classList.add('hidden');
    els.main.classList.add('hidden');
    els.settingsView.classList.remove('hidden');

    // Populate values
    els.settingsTokenInput.value = cfg.token || '';
    els.settingsResult.textContent = '';
  };

  els.settingsGetTokenLink.onclick = (e) => {
    e.preventDefault();
    window.open('https://www.flaex.ai/clipper/connect', '_blank');
  };

  function goBackFromSettings() {
    els.settingsView.classList.add('hidden');
    if (cfg.token) {
      els.main.classList.remove('hidden');
      els.tokenSetup.classList.add('hidden');
    } else {
      els.tokenSetup.classList.remove('hidden');
      els.main.classList.add('hidden');
    }
  }

  els.settingsBackBtn.onclick = () => {
    goBackFromSettings();
  };

  els.settingsSaveBtn.onclick = async () => {
    const t = els.settingsTokenInput.value.trim();
    // Keep current convexUrl or fallback to default
    const u = cfg.convexUrl || PRODUCTION_CONVEX_URL;

    window.__manuallySavingToken = true;
    await saveConfig(t, u);
    cfg.token = t;
    cfg.convexUrl = u;

    // update other inputs in case they go back to first setup
    els.tokenInput.value = t;
    els.convexInput.value = u;

    els.settingsResult.style.color = '#34d399';
    els.settingsResult.textContent = 'Settings saved!';

    setTimeout(() => {
      window.__manuallySavingToken = false;
      goBackFromSettings();
      if (cfg.token) {
        renderCollections();
        checkCurrentPage();
      }
    }, 800);
  };

  els.settingsDisconnectBtn.onclick = async () => {
    if (confirm('Are you sure you want to disconnect your Flaex account?')) {
      window.__manuallySavingToken = true;
      await saveConfig('', PRODUCTION_CONVEX_URL);
      cfg.token = '';
      cfg.convexUrl = PRODUCTION_CONVEX_URL;

      els.tokenInput.value = '';
      els.convexInput.value = PRODUCTION_CONVEX_URL;
      els.settingsTokenInput.value = '';

      els.settingsResult.style.color = '#f87171';
      els.settingsResult.textContent = 'Disconnected.';

      setTimeout(() => {
        window.__manuallySavingToken = false;
        els.settingsView.classList.add('hidden');
        els.main.classList.add('hidden');
        els.tokenSetup.classList.remove('hidden');
        
        // Reset manual paste area state
        const pasteArea = document.getElementById('token-paste-area');
        const alreadyHave = document.getElementById('already-have-token');
        if (pasteArea && alreadyHave) {
          pasteArea.style.display = 'none';
          alreadyHave.style.display = 'block';
        }
      }, 800);
    }
  };
}

init();