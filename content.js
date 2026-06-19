// Flaex Clipper — teaser badge + rich page metadata extraction (V0.1+)
// The popup primarily uses chrome.tabs for URL/title. Content script enables future deep extraction + auth bridge.

function getToolName() {
  const title = document.title || '';
  const h1 = document.querySelector('h1')?.innerText || '';
  if (title.length > 0) return title.split(' - ')[0].split(' | ')[0].trim();
  return h1 || window.location.hostname;
}

// === Auth bridge for /clipper/connect page ===
// This allows the web app to send the token directly to the extension (no manual paste).
const isAllowedHost = window.location.hostname.includes('flaex.ai') || 
                      window.location.hostname === 'localhost' || 
                      window.location.hostname === '127.0.0.1';

if (isAllowedHost) {
  window.addEventListener('message', (event) => {
    // Only accept messages from our own origin for security
    if (event.origin !== window.location.origin) return;

    const data = event.data;
    if (data?.type === 'FLAEX_CLIPPER_AUTH' && data.token) {
      // Forward to background service worker
      chrome.runtime.sendMessage({ 
        type: 'SET_CLIPPER_TOKEN', 
        token: data.token,
        convexUrl: data.convexUrl
      });

      // Optional: visual feedback on the page (the connect page handles most of this)
      console.log('[Flaex Clipper] Token + Convex URL received from web page');
    }
  }, false);
}

function extractPageMetadata() {
  const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
  const ogDesc = document.querySelector('meta[property="og:description"]')?.content || '';
  const h1 = document.querySelector('h1')?.innerText?.trim() || '';
  const favicon = document.querySelector('link[rel~="icon"]')?.href ||
                  document.querySelector('link[rel="shortcut icon"]')?.href || '';

  // Light pricing / social / contact hints (best-effort, client side)
  const bodyText = (document.body?.innerText || '').toLowerCase();
  const hasPricing = /\$|pricing|free|pro|enterprise|monthly|yearly/.test(bodyText.slice(0, 4000));

  const socials = [];
  document.querySelectorAll('a[href*="twitter.com"],a[href*="x.com"],a[href*="linkedin.com"],a[href*="github.com"]').forEach(a => {
    if (a.href && socials.length < 4) socials.push(a.href);
  });

  return {
    title: document.title,
    name: getToolName(),
    h1,
    description: metaDesc || ogDesc,
    favicon,
    hasPricingHint: hasPricing,
    socials: [...new Set(socials)].slice(0, 3),
    extractedAt: Date.now(),
  };
}



// Expose for potential future side panel / advanced use
window.__flaexClipperExtract = extractPageMetadata;