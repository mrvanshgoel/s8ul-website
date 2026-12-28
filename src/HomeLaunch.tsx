import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDownRight, ArrowDown, Rocket } from 'lucide-react';
import heroRocket from '../img/rocket-hero.webp';
import { siteCopy } from './siteCopy';

export default function HomeLaunch() {
  const flight = useRef<HTMLSpanElement>(null);

  function launch() {
    const ship = flight.current;
    if (!ship || ship.getAnimations().length) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ship.animate([{ filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], 450);
      return;
    }
    ship.animate([
      { transform: 'none' },
      { transform: 'translate(3%, 6%) rotate(-4deg)', offset: .18 },
      { transform: 'translate(-75vw, -115vh) scale(.55)', offset: .55, opacity: 1 },
      { transform: 'translate(40vw, 75vh) scale(.4)', offset: .56, opacity: 0 },
      { transform: 'translate(14%, 22%) scale(.8)', offset: .8, opacity: 1 },
      { transform: 'none' }
    ], { duration: 1650, easing: 'ease-in-out' });
  }

  return <section className="launch" onPointerMove={event => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--x', String((event.clientX-box.left)/box.width - .5));
    event.currentTarget.style.setProperty('--y', String((event.clientY-box.top)/box.height - .5));
  }} onPointerLeave={event => {
    event.currentTarget.style.removeProperty('--x');
    event.currentTarget.style.removeProperty('--y');
  }}>
    <div className="launch-sky" aria-hidden="true"/>
    <div className="launch-horizon" aria-hidden="true"/>
    <div className="launch-copy">
      <div className="launch-place">Mumbai, IN <span>✦</span> Est. 2020</div>
      <h1>S8UL</h1>
      <p>{siteCopy.home.introduction}</p>
      <div className="launch-actions">
        <Link to="/teams">Meet the teams <ArrowRight size={18}/></Link>
        <Link to="/story">How it started <ArrowDownRight size={18}/></Link>
      </div>
    </div>
    <button className="launch-control" onClick={launch} aria-label="Launch the S8UL rocket mascot">
      <span className="launch-parallax">
        <span ref={flight} className="launch-ship">
          <img src={heroRocket} alt="" draggable={false} fetchPriority="high"/>
        </span>
      </span>
      <span className="launch-hint"><Rocket size={15}/> Launch</span>
    </button>
    <div className="launch-base">
      <span>4× Content Group of the Year</span>
      <span>Multi-title esports</span>
      <a href="#home-proof">More below <ArrowDown size={16}/></a>
    </div>
  </section>;
}
