(() => {
  const status = document.getElementById('visitor-count');
  const button = document.getElementById('make-stamp');
  const download = document.getElementById('save-stamp');
  const canvas = document.getElementById('visitor-stamp');
  const storageKey = 'tz.portfolio.visitor.v1';
  let number;
  let busy = false;

  async function count(action) {
    const response = await fetch(
      'https://abacus.jasoncameron.dev/' + action + '/tanmayyzade-portfolio/visitors',
      { cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) }
    );
    if (!response.ok) throw new Error('Counter unavailable');
    const { value } = await response.json();
    if (!Number.isSafeInteger(value) || value < 1) throw new Error('Invalid count');
    return value;
  }

  async function register() {
    const saved = Number(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(saved) && saved > 0) {
      number = saved;
      return count('get').catch(() => null);
    }
    number = await count('hit');
    localStorage.setItem(storageKey, String(number));
    return number;
  }

  async function initialize() {
    if (busy) return;
    busy = true;
    button.disabled = true;
    try {
      const total = navigator.locks
        ? await navigator.locks.request(storageKey, register)
        : await register();
      status.textContent = 'You are visitor #' + number.toLocaleString() +
        (total ? ' · Total visitors: ' + total.toLocaleString() : ' · Total currently unavailable');
      button.textContent = 'Generate my stamp';
    } catch {
      number = undefined;
      status.textContent = 'Couldn’t get your number. Check your connection and allow browser storage.';
      button.textContent = 'Retry visitor counter';
    } finally {
      busy = false;
      button.disabled = false;
    }
  }

  function makeStamp() {
    const ctx = canvas.getContext('2d');
    let seed = number >>> 0;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const hue = Math.floor(random() * 360 + number * 137.508) % 360;
    const ink = '#141923';
    const paper = '#f1eddc';
    const serial = '#' + String(number).padStart(6, '0');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 720, 480);
    ctx.fillStyle = ink;
    ctx.fillRect(32, 32, 656, 416);
    const colors = [paper, 'hsl(' + hue + ' 85% 66%)', 'hsl(' + ((hue + 75) % 360) + ' 75% 57%)'];
    for (let row = 0; row < 13; row++) {
      for (let col = 0; col < 7; col++) {
        if (random() < 0.38) continue;
        ctx.fillStyle = colors[Math.floor(random() * colors.length)];
        for (const x of [col, 12 - col]) ctx.fillRect(72 + 22*x, 97 + 22*row, 21, 21);
      }
    }
    ctx.fillStyle = paper;
    ctx.font = '20px monospace';
    ctx.fillText('TANMAY ZADE', 398, 144);
    ctx.fillRect(398, 164, 239, 2);
    ctx.fillText('VISITOR STAMP', 398, 226);
    ctx.font = 'bold 44px monospace';
    ctx.fillText(serial, 394, 290, 250);
    ctx.globalCompositeOperation = 'destination-out';
    function perforation(x, y) {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI*2);
      ctx.fill();
    }
    for (let x = 12; x < 720; x += 24) { perforation(x, 0); perforation(x, 480); }
    for (let y = 12; y < 480; y += 24) { perforation(0, y); perforation(720, y); }
    ctx.globalCompositeOperation = 'source-over';
    canvas.hidden = false;
    download.href = canvas.toDataURL('image/png');
    download.download = 'tanmay-zade-visitor-' + number + '.png';
    download.hidden = false;
    download.focus();
    button.hidden = true;
  }

  button.addEventListener('click', () => number ? makeStamp() : initialize());
  initialize();
})();
