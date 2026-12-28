import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { scenes } from '../photos';

const captions = [
  ['Inside the bootcamp.', 'Team SouL came up through PUBG Mobile. 8Bit Creatives worked with players and streamers. In 2020, they became S8UL. A year later, the door to this house in Navi Mumbai opened.'],
  ['Between scrims.', 'A pool table upstairs, streaming desks down the hall. Putting everyone under one roof meant that a teammate finishing practice could walk straight into a friend’s stream.'],
  ['Out of the chat.', 'At the S8UL Gaming Fest in Bengaluru, people who knew each other by username met face to face. At Manpho Convention Centre, the crowd finally fit in the same frame.'],
  ['Called up in Vegas.', 'In 2023, MortaL stepped on stage for S8UL’s second consecutive Esports Awards win. The crew would bring the trophy home again in 2024 and 2025.']
];
function StoryOpening() {
  const reduced=useReducedMotion();
  const pointerX=useMotionValue(0), pointerY=useMotionValue(0);
  const x=useSpring(pointerX,{stiffness:90,damping:22,mass:.8});
  const y=useSpring(pointerY,{stiffness:90,damping:22,mass:.8});
  const imageX=useTransform(x,[-1,1],['-2.4%','2.4%']);
  const imageY=useTransform(y,[-1,1],['-1.8%','1.8%']);
  const tiltX=useTransform(y,[-1,1],[3,-3]);
  const tiltY=useTransform(x,[-1,1],[-4,4]);
  function move(e:PointerEvent<HTMLElement>){if(reduced||e.pointerType!=='mouse')return;const r=e.currentTarget.getBoundingClientRect();pointerX.set(((e.clientX-r.left)/r.width-.5)*2);pointerY.set(((e.clientY-r.top)/r.height-.5)*2)}
  function reset(){pointerX.set(0);pointerY.set(0)}
  return <section className="story-opening" onPointerMove={move} onPointerLeave={reset} aria-labelledby="story-opening-title">
    <motion.div className="opening-photo" style={reduced?{}:{x:imageX,y:imageY}}><img src={scenes[2].image} alt="S8UL fans and creators together at Gaming Fest in Bengaluru" fetchPriority="high"/></motion.div>
    <div className="opening-shade"/><div className="opening-grain" aria-hidden="true"/>
    <motion.div className="opening-emblem" style={reduced?{}:{rotateX:tiltX,rotateY:tiltY}} aria-hidden="true">S<span>8</span>UL</motion.div>
    <div className="opening-meta"><span><i/> THE ORIGIN STORY</span><span>INDIA · EST. 2020</span></div>
    <div className="opening-copy"><span className="opening-eyebrow">TWO WORLDS. ONE SQUAD.</span><h1 id="story-opening-title">Built by<br/><em>the people.</em></h1><p>From late-night scrims to a name known around the world. This is how SouL and 8Bit became S8UL.</p><a href="#story-film"><span>ENTER THE STORY</span><ArrowDown size={16}/></a></div>
    <div className="opening-side-note"><span>01—04</span><i/> SCROLL TO EXPLORE</div>
    <div className="opening-bottom"><span>TEAM SOUL</span><i/><span>8BIT CREATIVES</span><i/><b>S8UL</b></div>
  </section>;
}
function Scene({ index, progress, active }: { index: number; progress: MotionValue<number>; active: boolean }) {
  const scene = scenes[index];
  const reduced = useReducedMotion();
  const enter = index - .5;
  const opacity = useTransform(progress,[enter-.27,enter+.27],[0,1]);
  const rise = useTransform(progress,[enter-.27,enter+.27],['8%','0%']);
  const zoom = useTransform(progress,[index-.5,index+.65],[1,1.07]);
  const textOpacity = useTransform(progress,[index-.43,index-.20,index+.21,index+.46],[index===0?1:0,1,1,index===scenes.length-1?1:0]);
  return <motion.article className={'film-scene film-'+index} aria-hidden={!active} style={{opacity:index===0?1:reduced?Number(active):opacity,y:index===0||reduced?0:rise}}>
    <motion.img style={{scale:reduced?1:zoom}} src={scene.image} srcSet={index===3?undefined:scene.image.replace(".webp","-720.webp")+" 720w, "+scene.image+" "+(index===2?1200:1440)+"w"} sizes="100vw" alt={scene.alt} decoding="async" fetchPriority={index===0?'high':'low'}/>
    <motion.div className="film-copy" style={{opacity:reduced?1:textOpacity}}> <span className="ss-kicker">{scene.place} <i/> {scene.year}</span>
      {index===0?<h1>{captions[index][0]}</h1>:<h2>{captions[index][0]}</h2>}
      <p>{captions[index][1]}</p></motion.div>
  </motion.article>;
}
export default function PhotoRoom() {
  const track=useRef<HTMLElement>(null);

  const [active,setActive]=useState(0);
  const reduced=useReducedMotion();
  const {scrollYProgress}=useScroll({target:track,offset:['start start','end end']});
  const progress=useTransform(scrollYProgress,[0,1],[0,scenes.length-1]);
  useMotionValueEvent(progress,'change',value=>setActive(Math.max(0,Math.min(scenes.length-1,Math.round(value)))));
  function jump(i:number) {
    if(!track.current)return;
    const rect=track.current.getBoundingClientRect();
    window.scrollTo({top:scrollY+rect.top+(rect.height-innerHeight)*i/(scenes.length-1),behavior:reduced?'instant':'smooth'});
  }
  return <><StoryOpening/><section className="film-track" id="story-film" ref={track} aria-label="The S8UL story in four scenes">
    <div className="film-stage">
      {scenes.map((scene,i)=><Scene key={scene.image} index={i} progress={progress} active={active===i}/>)}
      <div className="film-top"><span className="film-brand"><b>S8UL</b><i/> THE STORY</span><a href="#story-moments">Skip to the archive <ArrowUpRight size={14}/></a></div>
      <div className="film-index" aria-hidden="true"><strong>0{active+1}</strong><i/>0{scenes.length}</div>
      <div className="film-rail"><nav aria-label="Jump to scene">{scenes.map((scene,i)=><button key={scene.image} onClick={()=>jump(i)} aria-current={active===i?'step':undefined} aria-label={'Scene '+(i+1)+', '+scene.label}><i/><span>{scene.label}</span></button>)}</nav><a href={scenes[active].source} target="_blank" rel="noreferrer">Photo source <ArrowUpRight size={13}/></a></div>
      <button className="film-next" aria-label="Continue the story" onClick={()=>active<scenes.length-1?jump(active+1):document.querySelector('#story-moments')?.scrollIntoView({behavior:reduced?'instant':'smooth'})}><span>{active<scenes.length-1?'NEXT SCENE':'THE ARCHIVE'}</span><ArrowDown size={17}/></button>
    </div>
  </section></>;
}

