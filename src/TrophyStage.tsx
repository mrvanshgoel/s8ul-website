import awardImage from '../img/esports-award-reference.png';
import { useState } from 'react';
import type { CSSProperties } from 'react';

export type TrophyAward = { year: string; title: string; subtitle: string; story: string };
const spots = [
  { left: '24.25%', bottom: '67.2%', width: '15.5%', height: '25%' },
  { left: '57.15%', bottom: '67.2%', width: '15.5%', height: '25%' },
  { left: '4.45%', bottom: '33%', width: '17.5%', height: '25%' },
  { left: '78.05%', bottom: '33%', width: '17.5%', height: '25%' },
];

export default function TrophyStage({ awards, selected, onSelect }: { awards: TrophyAward[]; selected: number; onSelect: (index: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  return <div className="trophy-wall" role="group" aria-label="Four Esports Awards trophies arranged on the S8UL trophy wall">
    {awards.map((award, index) => <button
      type="button"
      key={award.year}
      className={`trophy-spot ${selected === index ? 'is-selected' : ''} ${hovered === index ? 'is-hovered' : ''}`}
      style={spots[index] as CSSProperties}
      aria-label={`${award.year}: ${award.title}. Select for the story.`}
      aria-pressed={selected === index}
      onClick={() => onSelect(index)}
      onPointerEnter={() => setHovered(index)}
      onPointerLeave={() => setHovered(null)}
      onFocus={() => setHovered(index)}
      onBlur={() => setHovered(null)}
    >
      <img className="trophy-image" src={awardImage} alt="" draggable="false" />
      <span className="spot-year">{award.year}</span>
      <span className="spot-hint">Read the {award.year} story <b>↗</b></span>
    </button>)}
  </div>;
}

