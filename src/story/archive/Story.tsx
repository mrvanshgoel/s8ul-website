import { useEffect, useRef, useState } from 'react';

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { moments } from '../photos';
import PhotoRoom from './PhotoRoom';
import './story.css';

const ease = [0.22, 1, 0.36, 1] as const;
function Artifacts() {
  const [selected,setSelected] = useState<number|null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLButtonElement|null)[]>([]);
  const last = useRef(0);
  useEffect(() => {
    if (selected === null) return;
    const el = dialog.current!;
    el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = old; };
  },[selected]);
  const item = selected === null ? null : moments[selected];
  return <section className="ss-moments" id="story-moments">
    <span className="ss-kicker">From the house</span><h2>Artifacts &amp; moments.</h2>
    <LayoutGroup id="story-moments"><div className="ss-grid">{moments.map((m,i) =>
      <motion.button layoutId={'artifact-'+i} key={m.title} className={'ss-card ss-art-'+i} ref={el=>{triggers.current[i]=el;}} aria-haspopup="dialog" onClick={()=>{last.current=i;setSelected(i);}}>
        <img src={m.image} alt="" loading="lazy"/><span><small>{m.category}</small><strong>{m.title}</strong></span><Plus size={20}/>
      </motion.button>)}</div>
      <AnimatePresence onExitComplete={()=>triggers.current[last.current]?.focus({preventScroll:true})}>{item && <motion.dialog ref={dialog} className="ss-dialog" aria-labelledby="ss-detail-title" onCancel={e=>{e.preventDefault();setSelected(null);}} onClick={e=>{if(e.target===dialog.current)setSelected(null);}} exit={{opacity:0}} transition={{duration:.18}}>
        <motion.article layoutId={'artifact-'+selected} className={'ss-detail ss-art-'+selected} transition={{duration:.4,ease}}>
          <img src={item.image} alt=""/><div><small>{item.category}</small><h2 id="ss-detail-title">{item.title}</h2><p>{item.detail}</p><a className="ss-source" href={item.source} target="_blank" rel="noreferrer">Photo source ↗</a></div>
          <button autoFocus aria-label="Close story" onClick={()=>setSelected(null)}><X/></button>
        </motion.article>
      </motion.dialog>}</AnimatePresence>
    </LayoutGroup>
  </section>;
}

export default function Story() {
  return <MotionConfig reducedMotion="user"><div className="ss-story"><PhotoRoom/><Artifacts/>
    <section className="ss-close"><span className="ss-kicker">Still playing</span><h2>There’s room<br/>in the squad.</h2><div className="ss-links flex flex-wrap"><Link to="/teams">Meet the teams <ArrowUpRight/></Link><Link to="/creators">Watch the creators <ArrowUpRight/></Link></div></section>
  </div></MotionConfig>;
}



