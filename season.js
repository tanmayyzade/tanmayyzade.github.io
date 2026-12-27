(() => {
  const start = new Date(2027, 0, 1).getTime();
  const end = new Date(2027, 0, 2).getTime();
  const button = document.querySelector('#snow-toggle');
  const layer = document.querySelector('#season-effects');
  const greeting = document.querySelector('#new-year');
  const colors = ['#39ff88', '#679aff', '#ffca48', '#ff75ba'];
  let phase, boundaryTimer, greetingTimer;

  function particles(snow) {
    layer.replaceChildren();
    for (let i = 0; i < (snow ? 45 : 80); i++) {
      const piece = document.createElement('i');
      const size = snow ? 2 + Math.random() * 4 : 7;
      const duration = snow ? 5 + Math.random() * 5 : 2 + Math.random() * 2;
      Object.assign(piece.style, {
        left: Math.random() * 100 + '%',
        width: size + 'px',
        height: (snow ? size : 11) + 'px',
        background: snow ? '#fff' : colors[i % colors.length],
        borderRadius: snow ? '50%' : '0',
        opacity: snow ? 0.7 : 1
      });
      piece.style.setProperty('--time', duration + 's');
      piece.style.setProperty('--delay', (snow ? -Math.random() * duration : Math.random()) + 's');
      piece.style.setProperty('--loops', snow ? 'infinite' : '1');
      piece.style.setProperty('--turn', snow ? '0deg' : '540deg');
      piece.style.setProperty('--drift', (Math.random() - 0.5) * 140 + 'px');
      piece.style.setProperty('--still', Math.random() * 100 + '%');
      layer.append(piece);
    }
  }

  function sync() {
    const now = Date.now();
    const next = now < start ? 'snow' : now < end ? 'celebrate' : 'done';
    if (phase !== next) {
      phase = next;
      clearTimeout(greetingTimer);
      layer.replaceChildren();
      button.hidden = phase !== 'snow';
      button.setAttribute('aria-pressed', 'false');
      greeting.hidden = phase !== 'celebrate';
      if (phase === 'celebrate') {
        particles(false);
        greetingTimer = setTimeout(() => {
          greeting.hidden = true;
          layer.replaceChildren();
        }, 6000);
      }
    }
    clearTimeout(boundaryTimer);
    if (phase !== 'done') {
      boundaryTimer = setTimeout(sync, Math.min(86400000, (phase === 'snow' ? start : end) - now));
    }
  }

  button.addEventListener('click', () => {
    sync();
    if (phase !== 'snow') return;
    const enabled = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(enabled));
    if (enabled) particles(true);
    else layer.replaceChildren();
  });
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });
  sync();
})();
