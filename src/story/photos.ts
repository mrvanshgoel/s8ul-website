import crest from '../../img/s8ul-mascot-logo.webp';
import trophy from '../../img/esports-award-reference.png';

const houseSource = 'https://www.hindustantimes.com/lifestyle/art-culture/extended-play-inside-india-s-plush-new-gaming-houses-101662205157711.html';
const poolSource = 'https://gurugamer.com/esports/take-a-look-at-team-s8ul-gaming-house-the-most-luxury-gaming-house-in-india-16538';
export const founders = {
  image: '/img/story/founders-2023.webp',
  source: 'https://www.linkedin.com/posts/8bitthug_s8ulesports-s8ulgamingfestival-esports-activity-7092479278272962560-d0tj'
};
export const scenes = [
  { label: 'Downstairs', image: '/img/story/house-team-2022.webp', alt: 'S8UL creators together on the Gaming House lounge sofa, in front of the team’s game-photo wall', place: 'Navi Mumbai', year: '2021', x: 44, y: 45, note: 'The lounge held the team’s game-photo wall, sofas and room to gather between streams. This was one of the first spaces visitors saw at Gaming House 2.0.', pin: 'The photo wall', source: houseSource },
  { label: 'Between games', image: '/img/story/pool-cropped.webp', alt: 'S8UL creators show the pool table during a tour of Gaming House 2.0', place: 'Navi Mumbai', year: '2021', x: 35, y: 72, note: 'Upstairs, a pool table gave the crew a place to reset between games and streams.', pin: 'The pool table', source: poolSource },
  { label: 'With the fans', image: '/img/story/festival-2023.webp', alt: 'Creators and fans celebrate together beneath the blue lights at S8UL Gaming Fest in Bengaluru', place: 'Bengaluru', year: '2023', x: 51, y: 58, note: 'At Manpho Convention Centre, people who usually met in chat could meet in person. The two-day S8UL Gaming Fest brought fans together for games, cosplay and creator meet-and-greets.', pin: 'The festival stage', source: 'https://www.mykhel.com/cricket/s8ul-gaming-fest-captivates-bangalore-gamers-day-one-224249.html' },
  { label: 'Award night', image: '/img/story/award-2023.webp', alt: 'MortaL holds S8UL’s 2023 Esports Awards trophy on stage in Las Vegas', place: 'Las Vegas', year: '2023', x: 72, y: 38, note: 'MortaL held the trophy up in Las Vegas as S8UL picked up its second consecutive Esports Awards win. The first had come just a year earlier.', pin: 'The trophy', source: 'https://thebridge.in/esports/8ul-bags-esports-content-creator-award-consecutively-esports-awards-23-44975' }
];

export const moments = [
  { title: 'Look at the sleeves', category: 'The crest', image: crest, detail: 'Look closely at the mascot’s hands. One holds the SouL mark, the other the 8Bit mark. Put them together and the name on the front starts to make sense.', source: 'https://s8ul.gg/' },
  { title: 'Behind the camera', category: 'House life', image: '/img/story/room.webp', detail: 'The camera on the tripod shows what the stream usually leaves out. A viewer sees one person at a desk. Just outside that frame there is room for someone to film, direct or simply pull up a chair.', source: houseSource },
  { title: 'Back to back', category: 'Esports Awards', image: trophy, detail: 'The team already had one Content Group of the Year trophy when MortaL went to Las Vegas in 2023. Coming home with a second meant an entirely different year of streams and videos had found its audience too.', source: scenes[3].source },
  { title: 'Meet me at Manpho', category: 'Fan meet', image: scenes[2].image, detail: 'Entry to the Bengaluru fest was free. Fans could try racing simulators, watch the cosplay competition and meet creators. For once, getting into the same lobby meant walking through the same door.', source: scenes[2].source }
];
