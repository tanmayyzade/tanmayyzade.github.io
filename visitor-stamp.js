(() => {
  const status = document.getElementById('visitor-count');
  const button = document.getElementById('make-stamp');
  const download = document.getElementById('save-stamp');
  const canvas = document.getElementById('visitor-stamp');
  const nameField = document.getElementById('stamp-name');
  const scenes = [
    { title: 'KYOTO TORII', colors: ['#894033', '#512b2c', '#192d29'] },
    { title: 'CHERRY BLOSSOM', colors: ['#855161', '#503348', '#25223c'] },
    { title: 'MOUNT FUJI', colors: ['#3d6c77', '#35496a', '#20243e'] },
    { title: 'BONSAI', colors: ['#54613d', '#303e31', '#202b28'] },
    { title: 'PAGODA AT DUSK', colors: ['#874932', '#59343a', '#29293c'] },
    { title: 'BAMBOO GROVE', colors: ['#527965', '#344d42', '#202e2d'] },
    { title: 'LANTERN FESTIVAL', colors: ['#85523f', '#543645', '#29253d'] },
    { title: 'KOI POND', colors: ['#347776', '#1b4b57', '#172937'] },
    { title: 'OCEAN WAVES', colors: ['#376c92', '#254566', '#172440'] },
    { title: 'KITSUNE MASK', colors: ['#984536', '#572937', '#202c44'] }
  ];
  const logoPixels = [
    '#0b7a53', '#5fc19f', '#0b3d7a',
    '#5676d6', '#a8181a', '#a6686a',
    '#0b4c7a', '#dfe623', '#a910a1'
  ];
  // Static QR for https://tanmayyzade.github.io/ (version 3, error correction M).
  const qrModules = [
    '11111110001011001001001111111',
    '10000010110110111111101000001',
    '10111010010101101010101011101',
    '10111010011011110010001011101',
    '10111010100100100111001011101',
    '10000010011101000101101000001',
    '11111110101010101010101111111',
    '00000000010001101100100000000',
    '10101010011100110100100010010',
    '11101100101010110110111001001',
    '01110111100111000000101110111',
    '00010000110010010110100010010',
    '01101110000110001101111001011',
    '11000100001011011100001001001',
    '10010010100000111110000001011',
    '10100100000101101101100011010',
    '11101111000100110110111001011',
    '01011100100000110000101001101',
    '10101111110101000100100110011',
    '01110101110010010101100101010',
    '10101111110110001100111110000',
    '00000000101111011001100010111',
    '11111110001000111011101011011',
    '10000010001011101110100011011',
    '10111010100100111100111110010',
    '10111010011110110000000110100',
    '10111010100111100100110111001',
    '10000010000010101111111100010',
    '11111110110000111111100111011'
  ];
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

  function makeLandscape(scene, random) {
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
    // Fill each horizontal span on the pixel grid, including the curved fins
    // and the two mirrored halves of the mask.
    function polygon(color, points) {
      const ys = points.map(point => point[1]);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const cuts = [];
        let [ax, ay] = points[points.length - 1];
        for (const [bx, by] of points) {
          if ((ay > y) !== (by > y)) {
            cuts.push(Math.round(ax + (bx - ax) * (y - ay) / (by - ay)));
          }
          ax = bx;
          ay = by;
        }
        cuts.sort((a, b) => a - b);
        for (let i = 0; i < cuts.length; i += 2) {
          rect(cuts[i], y, cuts[i + 1] - cuts[i], 1, color);
        }
      }
    }

    const cream = '#fff6df', indigo = '#112e4a', scarlet = '#ea361d';
    if (scene === 7) {
      // Koi turning back through the current.
      rect(0, 0, 64, 64, '#51b5ad');
      for (const [x, y, r] of [[12,39,6], [49,12,4], [17,35,2], [54,45,7]]) {
        oval(x, y, r, r, '#ade2c8');
        oval(x, y, r - 1, r - 1, '#51b5ad');
      }
      polygon(cream, [[31,14],[38,6],[47,5],[44,13],[38,19]]);
      polygon(cream, [[24,26],[20,33],[24,41],[31,35],[33,28]]);
      polygon(cream, [[37,48],[31,50],[19,47],[10,48],[20,55],[12,60],[26,58],[34,54]]);
      polygon(scarlet, [[34,51],[22,50],[27,53],[20,56],[31,54]]);
      polygon(cream, [[10,14],[15,10],[24,9],[34,12],[43,19],[49,29],[49,39],[43,48],[34,54],[30,51],[37,43],[38,36],[35,30],[27,27],[17,25],[11,20]]);
      polygon(scarlet, [[11,14],[19,10],[26,11],[29,15],[24,20],[25,25],[17,23],[12,19]]);
      polygon(scarlet, [[31,14],[40,18],[47,28],[43,32],[38,30],[34,24],[29,22]]);
      polygon(indigo, [[35,18],[40,20],[43,26],[38,24]]);
      polygon(scarlet, [[40,33],[48,32],[47,40],[42,46],[37,45],[40,40]]);
      oval(17, 19, 2, 2, indigo);
      rect(16, 18, 1, 1, cream);
      branch(11, 19, 7, 23, 1, cream);
      branch(25, 29, 23, 35, 1, '#dc9956');
      branch(37, 12, 43, 7, 1, '#dc9956');
      return plate;
    }

    if (scene === 8) {
      // Three bands of surf curl around a vermilion sunset.
      rect(0, 0, 64, 64, '#ffe1a5');
      oval(43, 24, 11, 11, scarlet);
      rect(0, 36, 64, 28, '#498bad');
      for (let i = 0; i < 16; i++) rect(33 + random()*19, 36 + random()*8, 5, 1, cream);
      polygon(indigo, [[0,32],[9,23],[14,15],[23,10],[32,11],[38,16],[39,23],[34,19],[28,19],[24,24],[24,31],[30,40],[39,45],[49,45],[64,37],[64,64],[0,64]]);
      polygon('#127e9d', [[0,35],[12,24],[21,15],[29,14],[22,20],[18,28],[19,36],[26,46],[37,52],[48,53],[64,44],[64,49],[50,57],[36,57],[20,51],[13,40],[12,34],[0,47]]);
      polygon(cream, [[0,29],[9,20],[14,13],[21,9],[29,8],[36,11],[40,17],[40,24],[36,18],[32,15],[34,21],[29,17],[24,17],[21,22],[22,15],[16,20],[13,28],[13,22],[7,30],[0,35]]);
      for (const [x,y,r] of [[9,20,3],[18,13,4],[26,10,3],[36,15,3],[38,23,2],[33,22,1],[29,24,1],[3,26,2]]) oval(x,y,r,r,cream);
      polygon(cream, [[0,46],[10,34],[6,46],[0,52]]);
      polygon(cream, [[0,56],[10,48],[18,49],[30,56],[45,60],[57,55],[64,48],[64,53],[55,59],[44,62],[30,60],[14,53],[6,54],[0,61]]);
      return plate;
    }

    if (scene === 9) {
      // Kitsune festival mask with flame markings and knotted cords.
      rect(0, 0, 64, 64, '#11526a');
      oval(32, 31, 26, 26, '#13324c');
      function pair(color, points) {
        polygon(color, points);
        polygon(color, points.map(([x, y]) => [64 - x, y]));
      }
      pair(cream, [[32,14],[25,15],[13,5],[10,6],[9,17],[12,27],[12,36],[17,44],[27,55],[32,57]]);
      pair(scarlet, [[13,10],[22,17],[15,23],[13,18]]);
      pair(scarlet, [[14,26],[19,23],[24,25],[28,30],[20,27]]);
      pair(indigo, [[14,29],[22,31],[29,37],[22,37],[17,34]]);
      pair('#ffbd36', [[19,32],[25,34],[24,36],[21,35]]);
      pair(scarlet, [[14,36],[20,39],[25,40],[17,41]]);
      pair(scarlet, [[18,43],[25,42],[27,43],[22,46]]);
      pair(scarlet, [[32,17],[29,23],[32,31]]);
      pair(scarlet, [[26,18],[26,22],[29,27],[25,24],[24,21]]);
      pair(indigo, [[32,43],[28,43],[29,46],[32,48]]);
      pair(indigo, [[32,48],[28,50],[25,48],[28,52],[32,50]]);
      for (const x of [10,53]) {
        branch(x, 35, x, 49, 1, scarlet);
        oval(x, 42, 2, 2, '#ffc452');
        rect(x - 1, 47, 3, 7, scarlet);
      }
      return plate;
    }

    const jade = '#315b53', pine = '#213e42', bark = '#503e40';
    rect(0, 0, 64, 64, ['#f1ceb0','#efd7ca','#c1d8dc','#e5d8ba','#efb992','#d8e2bb','#efc3a2'][scene]);
    oval(10 + Math.floor(random()*12), 10 + Math.floor(random()*7), 6, 6, '#dc755c');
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
      const peak = 17 + Math.floor(random()*12);
      for (let y=16; y<=49; y++) {
        const depth=y-16, radius=3+depth*.66+depth*depth*.015;
        rect(peak-radius,y,2*radius+1,1,'#536a84');
        rect(peak-radius,y,radius*.88,1,'#738ba0');
        for(let dx=-Math.floor(radius);dx<=radius;dx++) {
          if(depth < 8+2*Math.cos(dx*1.1)+dx*.13) rect(peak+dx,y,1,1,'#fff2dc');
        }
      }
    } else if (scene === 3) {
      branch(28,48,36,39,5,bark); branch(36,39,28,29,4,bark); branch(29,29,35,18,3,bark);
      for (const [x,y,ex,ey,r] of [[31,34,16,30,12],[36,39,47,33,10],[30,27,42,22,10],[34,21,30,15,9]]) {
        branch(x,y,ex,ey,2,bark); oval(ex,ey-2,r,4,pine); oval(ex-2,ey-4,r-2,3,jade);
        rect(ex-4,ey-6,5,1,'#87a17b');
      }
      oval(31,48,14,2,jade); rect(14,49,34,3,'#a75744'); rect(17,52,28,5,'#804637');
      rect(19,57,4,2,bark); rect(39,57,4,2,bark);
    }
    if (scene === 4) {
      oval(20, 57, 35, 12, '#53504c');
      rect(23, 13, 1, 8, '#703c39');
      for (const [y, w] of [[21, 18], [31, 24], [41, 32]]) {
        rect(24 - w / 4, y + 4, w / 2, 8, '#b35743');
        rect(22, y + 6, 4, 5, '#ffe0a6');
        for (let x = -w / 2; x < w / 2; x++) {
          rect(24 + x, y + Math.round(3 - 3 * (2 * x / w) ** 2), 1, 3, pine);
        }
      }
    } else if (scene === 5) {
      for (const [x, lean] of [[6, 9], [17, -3], [27, 5], [39, -8]]) {
        branch(x, 63, x + lean, 4, 3, pine);
        for (const y of [18, 31, 44, 56]) {
          const stem = Math.round(x + lean * (63 - y) / 59);
          rect(stem - 1, y, 5, 1, '#91ae76');
          const side = y % 2 ? -1 : 1;
          branch(stem, y, stem + 10 * side, y - 7, 1, jade);
          for (const [dx, dy] of [[5, 9], [10, 5], [13, 3]]) {
            oval(stem + dx * side, y - dy, 4, 1, jade);
          }
        }
      }
    } else if (scene === 6) {
      branch(0, 7, 38, 17, 1, bark);
      for (const [x, y, width] of [[9, 13, 5], [21, 16, 8], [33, 18, 6]]) {
        rect(x, y - 4, 1, 6, bark);
        oval(x, y + 10, width, 9, '#b63e38');
        oval(x - 1, y + 10, width - 2, 8, '#f38a51');
        for (const offset of [5, 9, 13, 17]) {
          rect(x - width + 2, y + offset, 2 * width - 3, 1, '#ffd491');
        }
        rect(x - 2, y + 1, 5, 2, pine);
        rect(x - 2, y + 18, 5, 2, pine);
        rect(x, y + 20, 1, 5, '#aa493e');
      }
    }
    return plate;
  }

  function makeGrain(ctx) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const brush = tile.getContext('2d');
    const pixels = brush.createImageData(tile.width, tile.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const tone = Math.random() < 0.5 ? 0 : 255;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone;
      pixels.data[i + 3] = Math.floor(Math.random() * 24);
    }
    brush.putImageData(pixels, 0, 0);
    return ctx.createPattern(tile, 'repeat');
  }

  function drawLogo(ctx, x, y) {
    ctx.fillStyle = '#101015';
    ctx.fillRect(x, y, 48, 48);
    logoPixels.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + 4 + (i % 3) * 14, y + 4 + Math.floor(i / 3) * 14, 12, 12);
    });
  }

  function printLandscape(plate) {
    // Render the whole illustration in two tonal ranges. Each QR cell uses
    // the underlying pixel colors, including across the three finder marks.
    const size = 640;
    const cell = 14;
    const margin = (size - qrModules.length * cell) / 2;
    const print = document.createElement('canvas');
    print.width = print.height = size;
    const brush = print.getContext('2d');
    brush.imageSmoothingEnabled = false;
    brush.drawImage(plate, 0, 0, size, size);
    const image = brush.getImageData(0, 0, size, size);
    const pixels = image.data;
    for (let y = 0; y < size; y++) {
      const row = Math.floor((y - margin) / cell);
      for (let x = 0; x < size; x++) {
        const col = Math.floor((x - margin) / cell);
        const dark = qrModules[row]?.[col] === '1';
        const i = (y * size + x) * 4;
        const light = 0.22 * pixels[i] + 0.70 * pixels[i + 1] + 0.08 * pixels[i + 2];
        // Reserve brightness for scanning and preserve the hue of the source pixel.
        const target = light * 0.21 + (dark ? 53 : 165);
        const low = Math.min(pixels[i], pixels[i + 1], pixels[i + 2]);
        const high = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
        const saturation = Math.min(1.45, target / (light - low || 1), (255 - target) / (high - light || 1));
        for (let c = i; c < i + 3; c++) {
          pixels[c] = target + (pixels[c] - light) * saturation;
        }
      }
    }
    brush.putImageData(image, 0, 0);
    return print;
  }

  const ctx = canvas.getContext('2d');
  const grain = makeGrain(ctx);
  let landscape;

  function drawStamp() {
    let seed = Math.imul(number ^ 0x5bc8a4, 0x45d9f3b) >>> 0;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const scene = Math.floor(random() * scenes.length);
    const { title, colors } = scenes[scene];
    const paper = '#f1eddc';
    const serial = '#' + String(number).padStart(6, '0');
    const name = nameField.value.trim();

    ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 480, 0, 0);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 720, 480);

    const gradient = ctx.createLinearGradient(32, 32, 688, 448);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.56, colors[1]);
    gradient.addColorStop(1, colors[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(32, 32, 656, 416);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = grain;
    ctx.fillRect(32, 32, 656, 416);

    landscape ??= printLandscape(makeLandscape(scene, random));
    ctx.drawImage(landscape, 57, 80, 320, 320);
    drawLogo(ctx, 408, 64);

    ctx.fillStyle = paper;
    ctx.font = 'bold 16px monospace';
    ctx.fillText('VISITOR STAMP', 470, 94);
    ctx.fillText(title, 408, 380);
    ctx.font = 'bold 42px monospace';
    ctx.fillText(serial, 406, 249, 252);
    ctx.font = '500 21px system-ui, sans-serif';
    ctx.fillText(name, 408, 284, 252);
    ctx.fillStyle = 'rgba(241, 237, 220, 0.45)';
    ctx.fillRect(408, 334, 252, 1);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    function perforation(x, y) {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let x = 12; x < 720; x += 24) { perforation(x, 0); perforation(x, 480); }
    for (let y = 12; y < 480; y += 24) { perforation(0, y); perforation(720, y); }
    ctx.globalCompositeOperation = 'source-over';
    canvas.setAttribute('aria-label', [title, 'visitor stamp ' + serial, name].filter(Boolean).join(', '));
  }

  button.addEventListener('click', () => {
    if (!number) {
      initialize();
      return;
    }
    drawStamp();
    canvas.hidden = false;
    button.hidden = true;
    download.hidden = false;
    download.focus();
  });
  nameField.addEventListener('input', () => {
    if (!canvas.hidden) drawStamp();
  });
  download.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'visitor-stamp-' + number + '.png';
    link.click();
  });
  initialize();
})();
