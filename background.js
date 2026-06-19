/**
 * Flaex Clipper — Background Service Worker (MV3)
 * Responsibilities (V0.1):
 * - Store/retrieve clipper token + convex URL
 * - Orchestrate network calls from popup / future content
 * - Basic message relay
 *
 * In production the extension should call the Convex HTTP routes directly
 * using the user's clipperToken.
 */

const DEFAULT_CONVEX_URL = 'https://hallowed-finch-683.convex.site'
function normalizeConvexUrl(url) {
  let normalized = url || DEFAULT_CONVEX_URL
  if (normalized.endsWith('/')) normalized = normalized.slice(0, -1)
  normalized = normalized.replace('.cloud', '.site')
  return normalized
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Flaex Clipper] Installed / updated')
})

// Message API used by popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_CONFIG') {
    chrome.storage.local.get(['clipperToken', 'convexUrl'], (res) => {
      sendResponse({
        token: res.clipperToken || '',
        convexUrl: normalizeConvexUrl(res.convexUrl),
      })
    })
    return true
  }

  if (msg.type === 'SET_CONFIG') {
    chrome.storage.local.set(
      {
        clipperToken: msg.token || '',
        convexUrl: normalizeConvexUrl(msg.convexUrl),
      },
      () => sendResponse({ ok: true })
    )
    return true
  }

  // New: Direct token from web /clipper/connect page (OAuth-like flow)
  if (msg.type === 'SET_CLIPPER_TOKEN') {
    chrome.storage.local.set(
      { 
        clipperToken: msg.token || '',
        convexUrl: normalizeConvexUrl(msg.convexUrl)
      },
      () => {
        console.log('[Flaex Clipper] Token + Convex URL saved via web connect page');
        sendResponse({ ok: true });
      }
    );
    return true;
  }

  if (msg.type === 'SAVE_TOOL') {
    // The popup does the fetch itself for simplicity in V0.1.
    // This is a hook for future background-only network + retries.
    sendResponse({ ok: true })
  }

  return false
})

// Optional: context menu "Save to Flaex" (nice to have)
chrome.contextMenus?.create?.({
  id: 'flaex-clipper-save',
  title: 'Save to Flaex (Clipper)',
  contexts: ['page', 'link'],
})

chrome.contextMenus?.onClicked?.addListener?.((info, tab) => {
  if (info.menuItemId === 'flaex-clipper-save' && tab?.url) {
    chrome.storage.local.get(['clipperToken', 'convexUrl'], async (cfg) => {
      if (!cfg.clipperToken) {
        chrome.action.openPopup?.()
        return
      }
      // Fire and forget a save
      try {
        const base = (cfg.convexUrl || DEFAULT_CONVEX_URL).replace(/\/$/, '').replace('.cloud', '.site')
        await fetch(`${base}/clipper/save`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cfg.clipperToken}`
          },
          body: JSON.stringify({
            url: tab.url,
            name: tab.title,
          }),
        })
      } catch (e) {
        console.warn('Clipper context save failed', e)
      }
    })
  }
})

console.log('[Flaex Clipper] Background ready')
