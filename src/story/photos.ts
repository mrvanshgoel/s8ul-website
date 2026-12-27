import crest from '../../img/s8ul-mascot-logo.webp';
import trophy from '../../img/esports-award-reference.png';

const houseSource = 'https://gurugamer.com/esports/take-a-look-at-team-s8ul-gaming-house-the-most-luxury-gaming-house-in-india-16538';
export const scenes = [
  { label: 'Downstairs', image: '/img/story/house.webp', alt: 'A long sofa beneath a wall of gaming photographs in the S8UL lobby', place: 'Navi Mumbai', year: '2021', x: 44, y: 45, note: 'The wall above the sofa is already full of pictures. This was the waiting area visitors saw on the first tour of Gaming House 2.0.', pin: 'The photo wall', source: houseSource },
  { label: 'Between games', image: '/img/story/pool.webp', alt: 'The founders gathered around the pool table during the gaming house tour', place: 'Navi Mumbai', year: '2021', x: 35, y: 72, note: 'Upstairs, a pool table took pride of place. During the house tour the founders stopped here to show where the crew could take a break between games.', pin: 'The pool table', source: houseSource },
  { label: 'With the fans', image: '/img/story/crowd.webp', alt: 'A group celebrates together on the blue-lit Gaming Fest stage in Bengaluru', place: 'Bengaluru', year: '2023', x: 51, y: 58, note: 'At Manpho Convention Centre, people who usually met in chat could meet in person. The two-day S8UL Gaming Fest brought fans together for games, cosplay and creator meet-and-greets.', pin: 'The festival stage', source: 'https://www.mykhel.com/cricket/s8ul-gaming-fest-captivates-bangalore-gamers-day-one-224249.html' },
  { label: 'Award night', image: '/img/story/award.webp', alt: 'MortaL on stage with the 2023 Esports Awards trophy', place: 'Las Vegas', year: '2023', x: 72, y: 38, note: 'MortaL held the trophy up in Las Vegas as S8UL picked up its second consecutive Esports Awards win. The first had come just a year earlier.', pin: 'The trophy', source: 'https://www.mykhel.com/football/s8ul-clinches-esports-content-creator-of-the-year-award-for-the-second-consecutive-year-at-esports-248929.html' }
];

export const moments = [
  { title: 'Look at the sleeves', category: 'The crest', image: crest, detail: 'Look closely at the mascot’s hands. One holds the SouL mark, the other the 8Bit mark. Put them together and the name on the front starts to make sense.', source: 'https://s8ul.gg/' },
  { title: 'Behind the camera', category: 'House life', image: '/img/story/room.webp', detail: 'The camera on the tripod shows what the stream usually leaves out. A viewer sees one person at a desk. Just outside that frame there is room for someone to film, direct or simply pull up a chair.', source: houseSource },
  { title: 'Back to back', category: 'Esports Awards', image: trophy, detail: 'The team already had one Content Group of the Year trophy when MortaL went to Las Vegas in 2023. Coming home with a second meant an entirely different year of streams and videos had found its audience too.', source: scenes[3].source },
  { title: 'Meet me at Manpho', category: 'Fan meet', image: scenes[2].image, detail: 'Entry to the Bengaluru fest was free. Fans could try racing simulators, watch the cosplay competition and meet creators. For once, getting into the same lobby meant walking through the same door.', source: scenes[2].source }
];
