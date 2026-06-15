/* ══════════════════════════════════════
   UI / VISUAL EFFECTS
   ══════════════════════════════════════ */

/* ── Spawn floating background bubbles ── */
function initBubbles() {
  const wrap = document.getElementById('bubbles');
  if (!wrap) return;
  wrap.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const b = document.createElement('div');
    b.className = 'bubble';
    const sz = 6 + Math.random() * 20;
    b.style.cssText = `
      left:${Math.random()*100}%;
      width:${sz}px; height:${sz}px;
      animation-duration:${8+Math.random()*14}s;
      animation-delay:${Math.random()*12}s;
    `;
    wrap.appendChild(b);
  }
}

// Automatically spawn bubbles on script load if container is present
(function() {
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    initBubbles();
  } else {
    document.addEventListener('DOMContentLoaded', initBubbles);
  }
})();

/* ── Toast notifications ── */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg; 
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ── HTML escaping ── */
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── Number counting animations ── */
function animateNum(id, to, fmt) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
  el.textContent = fmt(to);
}
