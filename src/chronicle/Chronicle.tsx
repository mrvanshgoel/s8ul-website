import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { founders, scenes } from '../story/photos';
import Lantern from './Lantern';
import './chronicle.css';

const rooms = [
  scenes[0], scenes[1],
  { pin: 'The studio', image: '/img/story/room-cropped.webp', alt: 'Creator at a streaming desk, with a camera set up to record the session',
    note: 'A camera on a tripod faces the desk. After practice, a teammate could walk straight into a friend’s stream.', source: scenes[0].source }
];

const chapters = [
  { id: 'start', label: 'story', date: 'The S8UL story · 2018–2026', title: 'Two names.', accent: 'One crest.',
    copy: 'Team SouL brought a squad. 8Bit brought a community of creators. In Mumbai, they decided to build a home for both.' },
  { id: 'origins', label: 'origins', date: '2018–2019', title: 'Before the 8', accent: 'Team SouL',
    copy: 'Naman “MortaL” Mathur formed Team SouL in 2018. Fans followed the same players from their streams into tournament lobbies. In 2019, SouL won the PUBG Mobile India Series and the India Spring Split of the PUBG Mobile Club Open.',
    photo: '/img/story/origins-pmis-2019.webp', caption: 'Team SouL lift the PMIS 2019 trophy',
    source: 'https://www.techradar.com/news/team-s0ul-wins-the-pubg-mobile-india-series-2019' },
  { id: 'merger', label: 'merger', date: '2020', title: 'Joining forces', accent: 'SouL × 8Bit',
    copy: 'Animesh “Thug” Agarwal and Lokesh “Goldy” Jain had built 8Bit around players and creators. When they joined forces with MortaL’s squad, the two communities took a shared name. Look at the mascot’s hands and you can still see both emblems.',
    photo: founders.image, caption: 'S8UL co-founders Thug, Goldy and MortaL', source: founders.source },
  { id: 'house', label: 'house', date: 'Navi Mumbai · 2021', title: 'Under one roof', accent: 'Gaming House 2.0',
    copy: 'The second gaming house put four floors of living space, practice rooms and studios under one roof. Explore the rooms where the crew worked and lived.' },
  { id: 'fans', label: 'fans', date: '2022–2023', title: 'Beyond the chat', accent: 'Bengaluru',
    copy: 'In 2022, SouL won the Battlegrounds Mobile India Pro Series and S8UL earned its first Content Group of the Year award. A year later, fans met the people behind their favourite streams at the two-day S8UL Gaming Fest at Manpho Convention Centre.',
    photo: scenes[2].image, caption: 'S8UL Gaming Fest · 2023', source: scenes[2].source },
  { id: 'world', label: 'world', date: '2024–2026', title: 'A wider field', accent: 'The world stage',
    copy: 'S8UL won Content Group of the Year four years running, from 2022 to 2025. In 2025, Sumit Sovasaria joined as co-founder and S8UL entered the Esports World Cup Club Partner Program. The 2026 campaign spanned 12+ titles. Nihal Sarin reached the top eight in chess and iQOO SouL took India into the PUBG Mobile Global Championship finals.',
    photo: scenes[3].image, caption: 'MortaL with the second trophy · 2023', source: scenes[3].source }
];

export default function Chronicle() {
  const [room, setRoom] = useState(0);
  const [active, setActive] = useState('start');
  const story = useRef<HTMLDivElement>(null);
  const selected = rooms[room];

  useEffect(() => {
    const sections = story.current!.querySelectorAll('section');
    function updateChapter() {
      const middle = window.innerHeight * .55;
      const visible = Array.from(sections).find(section => {
        const box = section.getBoundingClientRect();
        return box.top <= middle && box.bottom > middle;
      });
      if (visible) setActive(visible.id.slice(6));
    }
    window.addEventListener('scroll', updateChapter, { passive: true });
    window.addEventListener('resize', updateChapter);
    const destination = Array.from(sections).find(section => '#' + section.id === location.hash);
    destination?.scrollIntoView({ behavior: 'instant' });
    updateChapter();
    return () => {
      window.removeEventListener('scroll', updateChapter);
      window.removeEventListener('resize', updateChapter);
    };
  }, []);

  return <div className="chronicle" ref={story}>
    <div className="chron-fixed">
      <Lantern/>
    </div>
      <nav className="chron-nav" aria-label="Story chapters">
        {chapters.map(({ id, label }) => <a href={'#chron-' + id} key={id}
          aria-current={active === id ? 'step' : undefined}>{label}</a>)}
      </nav>
    {chapters.map((chapter, index) => {
      const Heading = index === 0 ? 'h1' : 'h2';
      const next = chapters[index + 1];
      const house = chapter.id === 'house';
      const photo = house ? selected.image : chapter.photo;
      return <section key={chapter.id} id={'chron-' + chapter.id}>
        <div className="chron-copy">
          <small>{chapter.date}</small>
          <Heading>{chapter.title}<em>{chapter.accent}</em></Heading>
          <p>{chapter.copy}</p>
          {house && <div className="chron-rooms" role="group" aria-label="Gaming house rooms">
            {rooms.map((item, i) => <button key={item.pin} aria-pressed={room === i}
              onClick={() => setRoom(i)}>{item.pin}</button>)}
          </div>}
          {next ? <a className="chron-next" href={'#chron-' + next.id}>
            {index ? next.title : 'Follow the story'} <ArrowDown size={16}/>
          </a> : <div className="chron-links">
            <Link to="/teams">Teams ↗</Link><Link to="/creators">Creators ↗</Link><Link to="/trophies">Trophies ↗</Link>
          </div>}
        </div>
        {photo && <figure aria-live={house ? 'polite' : undefined}>
          <img src={photo} alt={house ? selected.alt : chapter.caption} loading="lazy"/>
          <figcaption>{house ? selected.note : chapter.caption}
            {(house || chapter.source) && <a href={house ? selected.source : chapter.source}>
              {house ? 'House tour' : 'Photo source'} <ArrowUpRight size={14}/>
            </a>}
          </figcaption>
        </figure>}
      </section>;
    })}
  </div>;
}
