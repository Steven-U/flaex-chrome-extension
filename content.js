function getToolName() {
  const title = document.title || '';
  const h1 = document.querySelector('h1')?.innerText || '';
  const meta = document.querySelector('meta[name="description"]')?.content || '';
  
  if (title.length > 0) return title.split(' - ')[0].split(' | ')[0];
  return h1 || window.location.hostname;
}

function vibeCheck() {
  const toolName = getToolName();
  const currentDomain = window.location.hostname;
  
  console.log("Flaex Companion: Vibe-checking " + toolName);

  const badge = document.createElement('div');
  badge.id = 'flaex-badge';
  badge.innerHTML = `✨ ${toolName} on Flaex`;
  badge.style.cssText = `position: fixed; bottom: 20px; right: 20px; background: rgba(124, 58, 237, 0.8); backdrop-filter: blur(12px); color: white; padding: 10px 18px; border-radius: 30px; box-shadow: 0 8px 32px rgba(124, 58, 237, 0.3); z-index: 999999; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; cursor: pointer; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 8px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: 1px solid rgba(255,255,255,0.2);`;
  
  badge.onmouseover = () => { badge.style.transform = 'translateY(-4px) scale(1.02)'; badge.style.background = 'rgba(124, 58, 237, 0.9)'; badge.style.boxShadow = '0 12px 40px rgba(124, 58, 237, 0.5)'; };
  badge.onmouseout = () => { badge.style.transform = 'translateY(0) scale(1)'; badge.style.background = 'rgba(124, 58, 237, 0.8)'; badge.style.boxShadow = '0 8px 32px rgba(124, 58, 237, 0.3)'; };
  badge.onclick = () => { window.open(`https://www.flaex.ai/?q=${encodeURIComponent(toolName)}`, '_blank'); };

  document.body.appendChild(badge);
}

if (!window.location.hostname.includes('flaex.ai')) {
  if (document.readyState === 'complete') { vibeCheck(); } else { window.addEventListener('load', vibeCheck); }
}