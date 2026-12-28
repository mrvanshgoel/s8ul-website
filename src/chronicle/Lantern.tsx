import { useEffect, useRef } from 'react';
import sky from './assets/sky.png';
import arcade from './assets/arcade.png';
import guardian from './assets/guardian.png';

const layers = [
  { name: 'sky', src: sky, gain: -.28, half: 1120 },
  { name: 'arcade', src: arcade, gain: .175, half: 848.85 },
  { name: 'guardian', src: guardian, gain: .079, half: Infinity },
];

export default function Lantern() {
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = viewport.current!;
    const story = stage.closest<HTMLElement>('.chronicle')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const position = { x: 720, y: 470 };
    const target = { ...position };
    let unit = 1, left = 0, top = 0, halfVisible = 720, depth = 0;
    let previous = 0, frame = 0;

    function draw() {
      stage.style.setProperty('--mx', (position.x + 400) * unit + 'px');
      stage.style.setProperty('--my', position.y * unit + 'px');
      for (const layer of layers) {
        const limit = Math.max(0, layer.half - halfVisible);
        const shift = Math.max(-limit, Math.min(limit, layer.gain * depth));
        stage.style.setProperty('--' + layer.name, shift * unit + 'px');
      }
    }

    function layout() {
      const { clientWidth: width, clientHeight: height } = stage;
      const extra = Math.min(250, Math.max(0, (width / height - 1.6) * 400));
      unit = Math.max(width / (1440 + extra), height / 960);
      halfVisible = width / (2 * unit);
      left = (width - 1440 * unit) / 2;
      top = Math.min(0, Math.max(height - 900 * unit, -90 * unit));
      stage.style.setProperty('--unit', unit + 'px');
      stage.style.setProperty('--left', left + 'px');
      stage.style.setProperty('--top', top + 'px');
      stage.style.setProperty('--radius', Math.min(320 * unit, .45 * width, .54 * height) + 'px');
      draw();
    }

    function tick(now: number) {
      const dt = Math.min(.05, (now - previous) / 1000);
      previous = now;
      const blend = reduce.matches ? 1 : 1 - Math.exp(-dt / .13);
      position.x += (target.x - position.x) * blend;
      position.y += (target.y - position.y) * blend;
      depth = reduce.matches ? 0 : depth + (position.x - 720 - depth) * (1 - Math.exp(-dt / .18));
      draw();
      const moving = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) + Math.abs(position.x - 720 - depth);
      frame = !reduce.matches && moving > .05 ? requestAnimationFrame(tick) : 0;
    }

    function move(event: PointerEvent) {
      const box = stage.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      target.x = (x - left) / unit;
      target.y = (y - top) / unit;
      stage.style.setProperty('--cursor-x', x + 'px');
      stage.style.setProperty('--cursor-y', y + 'px');
      stage.classList.toggle('mouse', event.pointerType === 'mouse');
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function leave() { stage.classList.remove('mouse'); }
    function resetMotion() { cancelAnimationFrame(frame); tick(performance.now()); }
    const observer = new ResizeObserver(layout);
    observer.observe(stage);
    layout();
    const reveal = () => stage.classList.add('ready');
    const timer = window.setTimeout(reveal, 2500);
    Promise.allSettled(Array.from(stage.querySelectorAll('img'), image => image.decode())).then(reveal);
    story.addEventListener('pointermove', move);
    story.addEventListener('pointerdown', move);
    story.addEventListener('pointerleave', leave);
    reduce.addEventListener('change', resetMotion);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      story.removeEventListener('pointermove', move);
      story.removeEventListener('pointerdown', move);
      story.removeEventListener('pointerleave', leave);
      reduce.removeEventListener('change', resetMotion);
    };
  }, []);

  return <div className="qasr" ref={viewport} aria-hidden="true">
    <div className="qasr-frame">
      {['night', 'light'].map(mode => <div className={'qasr-stack ' + mode} key={mode}>
        {layers.map(layer => <img key={layer.name} className={'qasr-' + layer.name}
          src={layer.src} fetchPriority={mode === 'night' ? 'high' : 'auto'} alt="" draggable={false}/>)}
      </div>)}
    </div>
    <i className="qasr-orb"/>
  </div>;
}
