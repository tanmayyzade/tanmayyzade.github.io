import { createRoot } from 'react-dom/client';
import PixelLedDisplay from './components/originkit/ui/pixel-led-display';
import './preview.css';

const preview = document.getElementById('led-preview');
if (preview) createRoot(preview).render(<PixelLedDisplay />);

const left = document.querySelector('.rail.l .marq');
const right = document.querySelector('.rail.r .vlabel');
const percentage = document.getElementById('pct');

if (left && right && percentage) {
  const desktop = matchMedia('(min-width:1480px)');
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  let cleanup = () => {};

  function mountRail(host: Element, length: string) {
    const mount = document.createElement('div');
    mount.className = 'led-board';
    host.classList.add('led-active');
    host.setAttribute('style', '--board-length:' + length);
    host.appendChild(mount);
    const root = createRoot(mount);
    return { root, remove() {
      root.unmount();
      mount.remove();
      host.classList.remove('led-active');
    }};
  }

  function updateRails() {
    cleanup();
    cleanup = () => {};
    if (!desktop.matches) return;
    const topics = mountRail(left!, '62vh');
    const scroll = mountRail(right!, '14vh');
    const settings = { textSize: 14, dotSize: 1.65, onColor: '#a7b7b1', speed: motion.matches ? 0 : 13 };
    topics.root.render(<PixelLedDisplay {...settings} items={['ServiceNow','GRC','IRM','Flow Designer','UI Builder','Policy & Compliance','Risk','Audit','SecOps']} />);
    const updateScroll = () => scroll.root.render(<PixelLedDisplay {...settings} items={['SCROLL ' + percentage!.textContent]} />);
    updateScroll();
    const observer = new MutationObserver(updateScroll);
    observer.observe(percentage!, { childList: true });
    cleanup = () => { observer.disconnect(); topics.remove(); scroll.remove(); };
  }
  desktop.addEventListener('change', updateRails);
  motion.addEventListener('change', updateRails);
  updateRails();
}
