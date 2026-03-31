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
  badge.style.cssText = `position: fixed; bottom: 20px; right: 20px; background: #7c3aed; color: white; padding: 10px 16px; border-radius: 30px; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.4); z-index: 999999; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; cursor: pointer; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 8px; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); border: 2px solid rgba(255,255,255,0.2);`;
  
  badge.onmouseover = () => { badge.style.transform = 'translateY(-4px)'; badge.style.background = '#6d28d9'; };
  badge.onmouseout = () => { badge.style.transform = 'translateY(0)'; badge.style.background = '#7c3aed'; };
  badge.onclick = () => { window.open(`https://www.flaex.ai/?q=${encodeURIComponent(toolName)}`, '_blank'); };

  document.body.appendChild(badge);
}

if (!window.location.hostname.includes('flaex.ai')) {
  if (document.readyState === 'complete') { vibeCheck(); } else { window.addEventListener('load', vibeCheck); }
}