import heroRocket from '../img/rocket-hero.webp';
import logo from '../img/s8ul-mascot-logo.webp';
import eightBit from '../img/8bit-logo.png';
import awardImage from '../img/esports-award-reference.png';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react';
import archive from './data/archive.json';
const Story = lazy(() => import('./story/Story'));
function RocketLoader() { return <div className="rocket-loader" role="status"><img src="/img/rocket-loading.webp" width="72" height="72" alt="" /><span>Loading…</span></div>; }
const TrophyStage = lazy(() => import('./TrophyStage'));

type Achievement = { year?: string; place?: number; text: string };
type Team = { game: string; status?: string; roster?: { name: string; role?: string; tag?: string; isCoach?: boolean }[]; achievements?: Achievement[]; hasDetailView?: boolean; teamJourney?: { tagline?: string; milestones?: { year: string; title: string; text: string }[] } };
type Creator = { name: string; role?: string; game?: string; image?: string; links?: { label: string; url: string }[] };
type Owner = { name: string; role: string; archetype?: string; joined?: string; note?: string; story?: string; image?: string; links?: { label: string; url: string }[] };
const data = archive as { tagline: string; highlights: { value: string; label: string; note: string }[]; story: { lead: string; merger: { badge: string; name: string; subtitle: string; desc: string }[]; chapters: { num: string; title: string; text: string }[] }; timeline: { year: string; title: string; text: string; tag?: string }[]; owners: Owner[]; creators: Creator[]; teams: Team[] };
const signatureAwards = [
  { year: '2022', title: 'Content Group of the Year', subtitle: 'The first one.', story: 'S8UL took home its first Esports Awards Content Group of the Year trophy. A new name, already making noise well beyond India.' },
  { year: '2023', title: 'Content Group of the Year', subtitle: 'Back to back.', story: 'The second win made the first feel like a beginning. S8UL returned to the stage and kept the title in its hands.' },
  { year: '2024', title: 'Content Group of the Year', subtitle: 'Three in a row.', story: 'S8UL became the first organisation to win the category three years running, extending the streak in Riyadh.' },
  { year: '2025', title: 'Content Group of the Year', subtitle: 'Four straight.', story: 'The fourth consecutive win completed a run no other organisation had matched. Co-founder Thug also won Esports Personality of the Year.' },
];
const navItems = [['/', 'Home'], ['/story', 'The story'], ['/trophies', 'Trophy room'], ['/teams', 'Teams'], ['/creators', 'Creators'], ['/founders', 'Founders'], ['/partners', 'Partner with us']];
const founderPhotos: Record<string,string> = Object.fromEntries(['thug','mortal','goldy','sumit'].map(name => ["assets/img/"+name+".jpg", "/img/founders/"+name+".webp"]));
const imagePath = (path?: string) => path ? founderPhotos[path] || (/^https?:\/\//i.test(path) ? path : (path.startsWith('/') ? path : `/${path.replace(/^\/?(public\/|assets\/)/, '')}`)) : '';

function Brand() { return <Link to="/" className="brand" aria-label="S8UL home"><img className="brand-logo" src={logo} alt="S8UL" /></Link>; }
function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  return <header className="header"><div className="header-inner"><Brand /><nav className={`nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">{navItems.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><span className="nav-roll"><span>{label}</span><span aria-hidden="true">{label}</span></span></NavLink>)}</nav><Link className="header-note" to="/trophies"><span>4×</span> Content Group of the Year <ArrowUpRight size={13} /></Link><button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div></header>;
}
function Footer() { const footerRef = useRef<HTMLElement>(null); const frame = useRef(0); const moveGlow = (event: React.PointerEvent<HTMLElement>) => { const footer = footerRef.current; if (!footer) return; const box = footer.getBoundingClientRect(); const x = event.clientX - box.left; const y = event.clientY - box.top; if (frame.current) cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(() => { footer.style.setProperty('--glow-x', `${x}px`); footer.style.setProperty('--glow-y', `${y}px`); frame.current = 0; }); }; return <footer ref={footerRef} className="footer" id="disclaimer" onPointerMove={moveGlow}><div className="footer-panel"><div className="footer-brand-row"><Brand /><span>Teams · Creators · Competition</span><Link to="/partners" className="footer-cta">Partner with us <ArrowUpRight size={16} /></Link></div><div className="footer-link-columns"><div><b>EXPLORE</b><Link to="/story">The story</Link><Link to="/teams">Teams</Link><Link to="/trophies">Trophy room</Link></div><div><b>PEOPLE</b><Link to="/creators">Creators</Link><Link to="/founders">Founders</Link><Link to="/partners">Partner with us</Link></div><div><b>CONNECT</b><a href="mailto:connect@s8ul.gg">Get in touch</a><Link to="/">Back to home</Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} · S8UL</span><small>This is a fan-made, unofficial site and is not affiliated with S8UL. Avatars by <a href="https://unavatar.io">Unavatar</a>.</small></div></div><div className="footer-wordmark" aria-hidden="true"><span>S8UL</span><span className="footer-wordmark-fill">S8UL</span></div></footer>; }
function Layout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.title = ({ '/': 'Home', '/story': 'The story', '/trophies': 'Trophy room', '/teams': 'Teams', '/creators': 'Creators', '/founders': 'Founders', '/partners': 'Partner with us' } as Record<string, string>)[location.pathname] || 'S8UL'; }, [location.pathname]);
  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const timer = window.setTimeout(() => {
      const selector = '.home-strip,.home-origin,.home-feature,.home-links,.origin-grid,.timeline-section,.trophy-immersive,.team-list,.creator-carousel,.founder-feature,.founder-note,.next-page,.partner-section';
      const targets = document.querySelectorAll<HTMLElement>(selector);
      document.documentElement.classList.add('motion-ready');
      const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
      observer = revealObserver;
      targets.forEach((target, index) => {
        target.classList.add('scroll-motion');
        target.style.setProperty('--motion-delay', `${Math.min(index % 3, 2) * 90}ms`);
        revealObserver.observe(target);
      });
    }, 320);
    return () => { window.clearTimeout(timer); observer?.disconnect(); };
  }, [location.pathname]);
  return <><Header /><main><Suspense fallback={<RocketLoader/>}><Routes><Route path="/" element={<Home />} /><Route path="/story" element={<Story />} /><Route path="/trophies" element={<TrophyRoom />} /><Route path="/teams" element={<Teams />} /><Route path="/creators" element={<Creators />} /><Route path="/founders" element={<Founders />} /><Route path="/partners" element={<Partners />} /><Route path="*" element={<Home />} /></Routes></Suspense></main><Footer /></>;
}
function Eyebrow({ children }: { children: ReactNode }) { return <p className="eyebrow"><span />{children}</p>; }
function PageIntro({ label, title, detail }: { label: string; title: ReactNode; detail: string }) { return <section className="page-intro"><Eyebrow>{label}</Eyebrow><h1>{title}</h1><p>{detail}</p></section>; }
function Home() {
  return <>
    <section className="hero-launch">
      <div className="hero-launch-copy">
        <h1 className="hero-minimal"><span className="hero-word">S8UL</span></h1>
        <p className="hero-subheading">S8UL is a Mumbai-based esports and gaming content organisation, home to championship teams and some of India’s best-known creators.</p>
        <div className="hero-actions"><Link to="/teams" className="button button-gold">Meet the teams <ArrowRight size={17} /></Link><Link to="/story" className="text-link">How it started <ArrowDownRight size={18} /></Link></div>
        <div className="hero-tag-row">
          <span><span className="hero-star">★</span> EST. 2020</span><i />
          <span><span className="hero-star">★</span> MUMBAI, IN</span><i />
          <span><span className="hero-star">★</span> 4× CONTENT GROUP OF THE YEAR</span><i />
          <span><span className="hero-star">★</span> MULTI-TITLE ESPORTS</span>
        </div>
      </div>
      <div className="hero-launch-stage" aria-label="S8UL rocket mascot launching forward">
        <div className="rocket-halo" /><div className="rocket-orbit rocket-orbit-one" /><div className="rocket-orbit rocket-orbit-two" />
        <span className="rocket-particle rocket-particle-one" /><span className="rocket-particle rocket-particle-two" /><span className="rocket-particle rocket-particle-three" />
        <img className="rocket-mascot" src={heroRocket} fetchPriority="high" alt="S8UL rocket mascot flying with a fiery trail" />
      </div>
      <a className="hero-scroll-label" href="#home-proof"><span />MORE BELOW</a>
    </section>
    <section className="home-strip"><div className="strip-label">S8UL at a glance</div><div className="strip-items">{data.highlights.slice(0, 3).map((item) => <div className="strip-item" key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div><Link to="/story" className="circle-link" aria-label="Explore the story"><ArrowUpRight size={22} /></Link></section>
    <section className="home-origin section-wrap" id="home-proof"><div className="home-origin-heading"><div><Eyebrow>THE SHORT VERSION</Eyebrow><h2>Two teams.<br /><span>A lot of people.</span></h2></div><p>Team SouL had its players and its fans. 8Bit had its creators and its own close-knit crew. In 2020, they brought it all together.</p></div><div className="home-origin-grid"><article className="home-origin-card"><span className="home-origin-number">TEAM</span><h3>Team SouL</h3><p>A competitive team with a fanbase that always made itself heard.</p><span className="home-origin-mark">S</span></article><article className="home-origin-card"><span className="home-origin-number">CREW</span><img className="home-origin-logo" src={eightBit} loading="lazy" alt="8Bit" /><h3>8Bit</h3><p>Creators, players and the people helping them find their feet.</p><span className="home-origin-mark">8</span></article><article className="home-origin-card home-origin-final"><span className="home-origin-number">TOGETHER</span><img className="home-origin-logo home-origin-logo-s8ul" src={logo} alt="S8UL" /><h3>S8UL</h3><p>Both sides, under one name. The community came with them.</p><Link to="/story" aria-label="Read the S8UL origin story"><ArrowUpRight size={21} /></Link></article></div></section>
    <section className="home-feature"><div className="feature-copy"><Eyebrow>2022 · 2023 · 2024 · 2025</Eyebrow><h2>Four years<br />in a row.</h2><p>The Esports Awards named S8UL Content Group of the Year four years running.</p><Link to="/trophies" className="button button-outline">See the trophies <ArrowRight size={16} /></Link></div><div className="feature-medal"><div className="feature-ring"><img className="feature-award-img" src={awardImage} loading="lazy" alt="Esports Awards trophy" /></div><span>2022 · 2023 · 2024 · 2025</span></div></section>
    <section className="home-links section-wrap"><div className="section-heading"><div><Eyebrow>TAKE A LOOK AROUND</Eyebrow><h2>Find your<br /><span>corner.</span></h2></div><p>Here’s a little more about the teams, creators and people who make up S8UL.</p></div><div className="home-route-grid">{[['/story','01','The story','How SouL and 8Bit came together.'],['/teams','02','Teams','The games and lineups.'],['/creators','03','Creators','The people behind the streams.'],['/founders','04','Founders','Meet the people who started it.']].map(([to,num,title,desc]) => <Link to={to} className="home-route-card" key={to}><span>{num} <ArrowUpRight size={16} /></span><strong>{title}</strong><small>{desc}</small></Link>)}</div></section>
  </>;
}
function TrophyRoom() {
  const [selected, setSelected] = useState(0);
  const current = signatureAwards[selected];
  return <div className="trophy-page">
    <section className="trophy-heading"><div><Eyebrow>THE ESPORTS AWARDS · 2022—2025</Eyebrow><h1>Four years.<br /><span>One wall.</span></h1></div><p>Every trophy here started as a scrim, a late night and a team that believed. Choose one on the shelves.</p><strong className="trophy-run">4× <small>CONTENT GROUP<br />OF THE YEAR</small></strong></section>
    <section className="trophy-immersive" aria-label="Interactive S8UL trophy wall"><Suspense fallback={<RocketLoader/>}><TrophyStage awards={signatureAwards} selected={selected} onSelect={setSelected} /></Suspense><div className="trophy-caption"><span>S8UL · ESPORTS AWARDS</span><strong>THE FOUR-TIME RUN</strong></div><aside className="trophy-selected" aria-live="polite"><div className="trophy-story-meta"><span>ESPORTS AWARDS · {current.title}</span><strong>{current.year}</strong></div><h2>{current.subtitle}</h2><p>{current.story}</p><a href="https://esportsawards.com/meet-the-2025-esports-awards-winners/" target="_blank" rel="noreferrer" className="award-source">Official 2025 winners <ArrowUpRight size={13} /></a></aside><div className="trophy-wall-controls" aria-label="Select award year">{signatureAwards.map((award, index) => <button key={award.year} className={selected === index ? 'trophy-year-active' : ''} aria-pressed={selected === index} onClick={() => setSelected(index)}>{award.year}</button>)}</div></section>
  </div>;
}
function Teams() {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(data.teams.findIndex((team) => team.hasDetailView));
  const filtered = data.teams.filter((team) => `${team.game} ${team.status || ''} ${team.roster?.map((p) => p.name).join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="inner-page"><PageIntro label="COMPETITIVE DIVISIONS" title={<>Teams behind<br /><span>S8UL.</span></>} detail="Browse the teams and players listed here. Rosters can change, so check official team channels for current lineups." /><div className="directory-tools"><span>{filtered.length} divisions</span><label className="search-box"><span className="sr-only">Search teams or players</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a game or player" /><span>⌕</span></label></div><div className="team-list">{filtered.map((team) => { const idx = data.teams.indexOf(team); const open = expanded === idx; return <article className={`team-entry ${open ? 'team-open' : ''}`} key={team.game}><button className="team-summary" aria-expanded={open} onClick={() => setExpanded(open ? -1 : idx)}><span className="team-index">{String(idx + 1).padStart(2, '0')}</span><span className="team-title"><strong>{team.game}</strong><small>{team.roster?.length || 0} listed {team.roster?.length === 1 ? 'player' : 'players'}</small></span><span className="team-status">{team.status || 'Active'}</span><span className="team-awards">{team.achievements?.length || 0} results</span><span className="team-expand">{open ? '−' : '+'}</span></button>{open && <div className="team-detail"><div className="roster-list"><span className="detail-label">ROSTER</span>{(team.roster || []).map((player, i) => <div className="roster-person" key={`${player.name}-${i}`}><span>{String(i + 1).padStart(2, '0')}</span><strong>{player.name}</strong><small>{player.role || player.tag || (player.isCoach ? 'Coach' : '')}</small></div>)}</div><div className="team-results"><span className="detail-label">RECORDED RESULTS</span>{team.achievements?.length ? team.achievements.map((award, i) => <div className="team-result" key={`${award.text}-${i}`}><b>{award.year || '—'}</b><span>{award.text}</span></div>) : <p>No results are listed for this division yet.</p>}</div>{team.teamJourney?.tagline && <p className="team-note">{team.teamJourney.tagline}</p>}</div>}</article>; })}</div></div>;
}
function Creators() {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Creator | null>(null);
  useEffect(() => { if (!selected) return; const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [selected]);
  const creators = data.creators.filter((person) => `${person.name} ${person.role || ''} ${person.game || ''}`.toLowerCase().includes(query.toLowerCase()));
  const safeIndex = creators.length ? index % creators.length : 0;
  return <div className="inner-page"><PageIntro label="PEOPLE · CREATOR DIRECTORY" title={<>Creators and<br /><span>their games.</span></>} detail="Meet the people behind the streams, then open a card for their socials." /><div className="directory-tools"><span>{creators.length} profiles</span><label className="search-box"><span className="sr-only">Search creators</span><input value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} placeholder="Search the directory" /><span>⌕</span></label></div><div className="fan-carousel"><div className="fan-carousel-stage">{creators.slice(0, Math.min(5, creators.length)).map((_, slot) => { const personIndex = (safeIndex + slot - 2 + creators.length) % creators.length; const person = creators[personIndex]; const offset = slot - Math.min(2, Math.floor((creators.length - 1) / 2)); const shownOffset = creators.length < 5 ? slot - Math.floor(creators.length / 2) : offset; return <motion.button key={person.name} className={`creator-card fan-card ${shownOffset === 0 ? 'fan-card-active' : ''}`} onClick={() => shownOffset === 0 ? setSelected(person) : setIndex(personIndex)} onDragEnd={(_, info) => { if (shownOffset !== 0) return; if (info.offset.x < -55) setIndex((safeIndex + 1) % creators.length); else if (info.offset.x > 55) setIndex((safeIndex - 1 + creators.length) % creators.length); }} drag={shownOffset === 0 ? 'x' : false} dragMomentum={false} whileTap={shownOffset === 0 ? { scale: .97 } : undefined} animate={{ x: shownOffset * (window.innerWidth < 760 ? 112 : 205), rotate: shownOffset * 6, scale: shownOffset === 0 ? 1 : .82, opacity: 1, zIndex: 5 - Math.abs(shownOffset) }} transition={{ type: 'spring', stiffness: 120, damping: 26, mass: .9 }} aria-label={`${shownOffset === 0 ? 'Open' : 'Select'} profile for ${person.name}`}><div className="creator-image"><span className="creator-initial">{person.name.slice(0, 1).toUpperCase()}</span>{person.image && <img src={imagePath(person.image)} alt={`${person.name} profile`} loading="lazy" decoding="async" onError={(event) => event.currentTarget.remove()} />}<span className="creator-count">{String(personIndex + 1).padStart(2, '0')}</span><ArrowUpRight className="creator-arrow" size={19} /></div><h2>{person.name}</h2><p>{person.role && person.role !== person.name ? person.role : 'Creator'}</p></motion.button>; })}</div><div className="fan-carousel-controls"><button onClick={() => setIndex((safeIndex - 1 + creators.length) % creators.length)} disabled={!creators.length} aria-label="Previous creator">←</button><span>{creators.length ? `${String(safeIndex + 1).padStart(2, '0')} / ${String(creators.length).padStart(2, '0')}` : 'No creators found'}</span><button onClick={() => setIndex((safeIndex + 1) % creators.length)} disabled={!creators.length} aria-label="Next creator">→</button></div></div>{selected && <div className="profile-overlay" role="presentation" onClick={() => setSelected(null)}><section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-name" onClick={(event) => event.stopPropagation()}><button className="profile-close" onClick={() => setSelected(null)} aria-label="Close creator profile"><X /></button>{selected.image && <img className="profile-avatar" src={imagePath(selected.image)} alt={`${selected.name} profile`} onError={(event) => event.currentTarget.remove()} />}<Eyebrow>CREATOR PROFILE</Eyebrow><h2 id="profile-name">{selected.name}</h2><p className="profile-role">{selected.role && selected.role !== selected.name ? selected.role : 'Creator'}{selected.game ? ` · ${selected.game}` : ''}</p><p className="profile-copy">{selected.name} is listed as part of the S8UL creator roster.</p><div className="profile-socials">{selected.links?.filter((link) => link.url).map((link) => <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={14} /></a>)}{!selected.links?.some((link) => link.url) && <span>Social links are not listed here yet.</span>}</div></section></div>}</div>;
}
function Founders() {
  const [active, setActive] = useState(0);
  const person = data.owners[active];
  return <div className="inner-page founder-page"><PageIntro label="THE FOUNDERS · PEOPLE BEHIND THE NAME" title={<>Four founders.<br /><span>One organisation.</span></>} detail="Select a co-founder to read the short profile." /><div className="founder-feature"><div className="founder-portrait"><img src={imagePath(person.image)} alt={person.name} /><div className="portrait-index">0{active + 1} <i>/ 0{data.owners.length}</i></div></div><div className="founder-bio"><Eyebrow>{person.archetype || 'CO-FOUNDER'}</Eyebrow><h2>{person.name}</h2><p className="founder-role">{person.role}{person.joined ? ` · ${person.joined}` : ''}</p><p className="founder-story">{person.story || person.note}</p><div className="founder-select">{data.owners.map((owner, i) => <button className={active === i ? 'founder-active' : ''} onClick={() => setActive(i)} key={owner.name}><span>0{i + 1}</span>{owner.name.split(' "')[0].split(' ')[0]} {owner.name.includes('"') ? owner.name.split('"')[1] : owner.name.split(' ').slice(-1)[0]}<ArrowUpRight size={15} /></button>)}</div></div></div><div className="founder-note"><span>THE PEOPLE</span><p>These profiles give a short view of each founder's role in the organisation.</p></div></div>;
}
function Partners() {
  const ways = [['Team and jersey sponsorship','Visibility through every tournament.'],['Creator campaigns','Streams, videos and social content in each creator’s own voice.'],['Product integration','Hardware, drinks, apparel and apps used in real play.'],['On-ground experiences','Watch parties, city tours and fan meets.'],['Original content','Branded series and behind-the-scenes films.']];
  const partners = [
    { name: 'AMD', logo: '/img/partners/amd.png', role: 'Strategic Hardware Partner · 2026', desc: 'Hardware partner for players & creators' },
    { name: 'Campa Energy', logo: '/img/partners/campa.png', role: 'Title Sponsor · EWC 2026', desc: 'Title sponsor for Esports World Cup 2026' },
    { name: 'YouTube', logo: '/img/partners/youtube.png', role: 'Campaign Partner · 2026', desc: 'Watch parties & 15-city tour plan' },
    { name: 'iQOO', logo: '/img/partners/iqoo.png', role: 'Naming Partner · iQOO SouL', desc: 'Official naming partner of the BGMI team' }
  ];
  return <div className="inner-page partner-page">
    <PageIntro label="PARTNER WITH S8UL" title={<>Reach India’s gamers<br /><span>through people they trust.</span></>} detail="S8UL brings together competitive teams, creators and live fan experiences, so your brand can show up as part of the story." />
    <div className="partner-ribbon" aria-label="Teams, creators, live experiences"><div>TEAMS <i>✳</i> CREATORS <i>✳</i> LIVE EXPERIENCES <i>✳</i> COMMUNITY <i>✳</i> TEAMS <i>✳</i> CREATORS <i>✳</i> LIVE EXPERIENCES <i>✳</i></div></div>
    <section className="partner-logos" aria-label="Recent partners">
      {partners.map(p => (
        <div className="partner-logo-plate" key={p.name} data-brand={p.name.toLowerCase()}>
          <div className="partner-logo-img-wrap">
            <img src={p.logo} alt={`${p.name} logo`} className="partner-logo-img" />
          </div>
          <strong className="partner-logo-brand">{p.name}</strong>
          <small className="partner-logo-meta">{p.role}</small>
          <span className="partner-logo-desc">{p.desc}</span>
        </div>
      ))}
    </section>
    <section className="partner-section"><div className="partner-section-head"><Eyebrow>WAYS TO WORK TOGETHER</Eyebrow><span>01 — 05</span></div><div className="partner-ways">{ways.map(([title,body],i)=><motion.article key={title} whileHover={{ y: -6 }} transition={{ type:'spring', stiffness:260, damping:20 }}><span>0{i+1}</span><h2>{title}</h2><p>{body}</p><b aria-hidden="true">↗</b></motion.article>)}</div></section><section className="partner-feature"><div><Eyebrow>MADE TO FIT YOUR BRAND</Eyebrow><h2>Show up where<br />the game is.</h2><p>From a jersey to a creator’s stream, build something that feels like it belongs.</p><a className="button button-gold" href="mailto:connect@s8ul.gg?subject=S8UL%20partnership%20enquiry">Start a conversation <ArrowUpRight size={16} /></a></div><div className="partner-orbit" aria-hidden="true"><span>PLAY</span><i>CREATE</i><b>CONNECT</b></div></section><section className="partner-section partner-contact"><div><Eyebrow>CONTACT</Eyebrow><h2>Let’s talk.</h2><p>For brand enquiries, reach S8UL at <a href="mailto:connect@s8ul.gg">connect@s8ul.gg</a>.</p><p className="partner-note">Partner logos and audience figures can be added once approved and supplied.</p></div><a className="button button-gold" href="mailto:connect@s8ul.gg?subject=S8UL%20partnership%20enquiry">Get in touch <ArrowUpRight size={16} /></a></section></div>;
}
export default function App() { return <Layout />; }


