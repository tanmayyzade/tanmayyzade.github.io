(() => {
  const status = document.getElementById('visitor-count');
  const button = document.getElementById('make-stamp');
  const download = document.getElementById('save-stamp');
  const canvas = document.getElementById('visitor-stamp');
  const storageKey = 'tz.portfolio.japan-stamps-01';
  let number;
  let busy = false;

  async function count(action) {
    const response = await fetch(
      'https://abacus.jasoncameron.dev/' + action + '/tanmayyzade-portfolio/japan-stamps-01',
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

  function drawLandscape(ctx, scene, random) {
    // 64-square print plate. Integer scanlines keep every contour pixel-sharp.
    const plate = document.createElement('canvas');
    plate.width = plate.height = 64;
    const brush = plate.getContext('2d');
    function rect(x, y, w, h, color) {
      brush.fillStyle = color;
      brush.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function oval(x, y, rx, ry, color) {
      for (let dy = -ry; dy <= ry; dy++) {
        const dx = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2));
        rect(x - dx, y + dy, 2 * dx + 1, 1, color);
      }
    }
    function branch(x, y, ex, ey, width, color) {
      const steps = Math.max(Math.abs(ex - x), Math.abs(ey - y), 1);
      for (let i = 0; i <= steps; i++) rect(x + (ex-x)*i/steps, y + (ey-y)*i/steps, width, width, color);
    }
    const jade = '#315b53', pine = '#213e42', bark = '#503e40';
    rect(0, 0, 64, 64, ['#f1ceb0','#efd7ca','#c1d8dc','#e5d8ba'][scene]);
    oval(43 + Math.floor(random()*12), 10 + Math.floor(random()*7), 6, 6, '#dc755c');
    for (let x = 0; x < 64; x++) {
      const ridge = 39 + 4*Math.sin(x/11) + 3*Math.cos(x/7);
      rect(x, ridge, 1, 64, '#94aaa0');
    }
    rect(0, 48, 64, 16, '#849fa0');
    for (let i = 0; i < 33; i++) rect(random()*64, 49+random()*14, 2+random()*7, 1, '#bbcbc1');
    if (scene === 0) {
      // Vermilion torii with upturned roof ends, crossbeam and stone footings.
      for (const x of [17,44]) {
        rect(x, 24, 4, 32, '#ad402f'); rect(x, 24, 1, 31, '#e77c4c');
        rect(x-1, 54, 6, 4, bark);
      }
      rect(11, 30, 43, 3, '#b94d36'); rect(30, 23, 4, 8, '#aa432d');
      for (let x = 7; x < 58; x++) {
        const y = 20 - 3*(Math.abs(x-32)/25)**3;
        rect(x, y, 1, 6, '#c95738'); rect(x, y-1, 1, 2, pine);
      }
    } else if (scene === 1) {
      // A flowering bough sweeping in from outside the print.
      branch(-3,56,20,33,5,bark); branch(19,34,40,22,3,bark);
      for (const [x,y,ex,ey] of [[10,43,8,23],[16,37,25,14],[29,29,44,30],[38,23,52,12]]) {
        branch(x,y,ex,ey,2,bark);
        for(let i=0;i<18;i++) {
          const t=random(), bx=x+(ex-x)*t+random()*10-5, by=y+(ey-y)*t+random()*9-6;
          oval(bx,by,3,2,'#c16d81'); oval(bx,by-1,2,2,'#fac5ce'); rect(bx,by-1,1,1,'#fff2dc');
        }
      }
      for(let i=0;i<14;i++) rect(random()*64,30+random()*28,2,1,'#f8b8c2');
    } else if (scene === 2) {
      const peak = 25 + Math.floor(random()*12);
      for (let y=16; y<=49; y++) {
        const depth=y-16, radius=3+depth*.66+depth*depth*.015;
        rect(peak-radius,y,2*radius+1,1,'#536a84');
        rect(peak-radius,y,radius*.88,1,'#738ba0');
        for(let dx=-Math.floor(radius);dx<=radius;dx++) {
          if(depth < 8+2*Math.cos(dx*1.1)+dx*.13) rect(peak+dx,y,1,1,'#fff2dc');
        }
      }
    } else {
      branch(28,48,36,39,5,bark); branch(36,39,28,29,4,bark); branch(29,29,35,18,3,bark);
      for (const [x,y,ex,ey,r] of [[31,34,16,30,12],[36,39,47,33,10],[30,27,42,22,10],[34,21,30,15,9]]) {
        branch(x,y,ex,ey,2,bark); oval(ex,ey-2,r,4,pine); oval(ex-2,ey-4,r-2,3,jade);
        rect(ex-4,ey-6,5,1,'#87a17b');
      }
      oval(31,48,14,2,jade); rect(14,49,34,3,'#a75744'); rect(17,52,28,5,'#804637');
      rect(19,57,4,2,bark); rect(39,57,4,2,bark);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(plate, 60, 80, 320, 320);
    return ['KYOTO TORII','CHERRY BLOSSOM','MOUNT FUJI','BONSAI'][scene];
  }

  function makeStamp() {
    const ctx = canvas.getContext('2d');
    let seed = Math.imul(number ^ 0x5bc8a4, 0x45d9f3b) >>> 0;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const scene = Math.floor(random() * 4);
    const ink = '#141923';
    const paper = '#f1eddc';
    const serial = '#' + String(number).padStart(6, '0');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 720, 480);
    ctx.fillStyle = ink;
    ctx.fillRect(32, 32, 656, 416);
    const title = drawLandscape(ctx, scene, random);
    ctx.fillStyle = paper;
    ctx.font = '20px monospace';
    ctx.fillText('TANMAY ZADE', 398, 144);
    ctx.fillRect(398, 164, 239, 2);
    ctx.fillText('VISITOR STAMP', 398, 226);
    ctx.font = 'bold 44px monospace';
    ctx.fillText(serial, 394, 290, 250);
    ctx.fillStyle = '#f4b8a6';
    ctx.font = '18px monospace';
    ctx.fillText(title, 398, 354);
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
