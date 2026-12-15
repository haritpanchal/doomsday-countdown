// In-universe order of the main films and series leading into Doomsday.
// `when` = in-universe time (approximate; fans argue about several of these).
// `year` = real-world release year.
// `branch` = the story happens on a different Earth / outside the main timeline.
// `split` = the moment the single timeline breaks into a multiverse.
// Blurbs are original, spoiler-light summaries.

export const ERAS = {
	origin: { name: 'The Origin Era', span: '1943 – 1995' },
	infinity: { name: 'The Infinity Saga', span: '2010 – 2023' },
	multiverse: { name: 'The Multiverse Saga', span: '2023 – ?' },
	convergence: { name: 'Convergence', span: 'December 18, 2026' },
};

export const TIMELINE = [
	{ era: 'origin', title: 'Captain America: The First Avenger', kind: 'Film', when: '1943 – 1945', year: 2011, blurb: 'A frail volunteer becomes a super-soldier and goes down with a plane full of Hydra weapons.' },
	{ era: 'origin', title: 'Captain Marvel', kind: 'Film', when: '1995', year: 2019, blurb: 'A Kree soldier crash-lands on Earth and starts remembering a human life.' },

	{ era: 'infinity', title: 'Iron Man', kind: 'Film', when: '2010', year: 2008, blurb: 'An arms dealer escapes captivity in armor he built from scrap — and tells the world who he is.' },
	{ era: 'infinity', title: 'Iron Man 2', kind: 'Film', when: '2011', year: 2010, blurb: 'Tony Stark faces a rival, a failing heart, and a government that wants his suit.' },
	{ era: 'infinity', title: 'The Incredible Hulk', kind: 'Film', when: '2011', year: 2008, blurb: 'Bruce Banner runs from the army and from the monster inside him.' },
	{ era: 'infinity', title: 'Thor', kind: 'Film', when: '2011', year: 2011, blurb: 'An arrogant god is banished to Earth without his hammer.' },
	{ era: 'infinity', title: 'The Avengers', kind: 'Film', when: '2012', year: 2012, blurb: 'Six heroes learn to fight as a team when an army pours through a portal over New York.' },
	{ era: 'infinity', title: 'Iron Man 3', kind: 'Film', when: '2012', year: 2013, blurb: 'Haunted by New York, Tony faces a terrorist who may not be what he seems.' },
	{ era: 'infinity', title: 'Thor: The Dark World', kind: 'Film', when: '2013', year: 2013, blurb: 'An ancient enemy hunts a weapon older than the universe.' },
	{ era: 'infinity', title: 'Captain America: The Winter Soldier', kind: 'Film', when: '2014', year: 2014, blurb: 'Steve Rogers discovers the agency he serves has been rotten all along.' },
	{ era: 'infinity', title: 'Guardians of the Galaxy', kind: 'Film', when: '2014', year: 2014, blurb: 'Five misfits steal an orb and accidentally save the galaxy.' },
	{ era: 'infinity', title: 'Guardians of the Galaxy Vol. 2', kind: 'Film', when: '2014', year: 2017, blurb: 'Peter Quill finally meets his father. It goes badly.' },
	{ era: 'infinity', title: 'Avengers: Age of Ultron', kind: 'Film', when: '2015', year: 2015, blurb: 'A peacekeeping AI decides humanity is the problem.' },
	{ era: 'infinity', title: 'Ant-Man', kind: 'Film', when: '2015', year: 2015, blurb: 'A thief gets a suit that shrinks him — and a heist that could save the world.' },
	{ era: 'infinity', title: 'Captain America: Civil War', kind: 'Film', when: '2016', year: 2016, blurb: 'The Avengers split over who should hold them accountable.' },
	{ era: 'infinity', title: 'Black Widow', kind: 'Film', when: '2016', year: 2021, blurb: 'On the run, Natasha returns to the program that made her.' },
	{ era: 'infinity', title: 'Black Panther', kind: 'Film', when: '2016', year: 2018, blurb: 'A new king of Wakanda is challenged for the throne.' },
	{ era: 'infinity', title: 'Spider-Man: Homecoming', kind: 'Film', when: '2016', year: 2017, blurb: 'A teenage hero tries to prove he belongs with the Avengers.' },
	{ era: 'infinity', title: 'Doctor Strange', kind: 'Film', when: '2016 – 2017', year: 2016, blurb: 'A broken surgeon turns to the mystic arts.' },
	{ era: 'infinity', title: 'Thor: Ragnarok', kind: 'Film', when: '2017', year: 2017, blurb: 'Hammerless and imprisoned on a junk planet, Thor races to stop the end of Asgard.' },
	{ era: 'infinity', title: 'Ant-Man and the Wasp', kind: 'Film', when: '2018', year: 2018, blurb: 'A rescue mission into the Quantum Realm.' },
	{ era: 'infinity', title: 'Avengers: Infinity War', kind: 'Film', when: '2018', year: 2018, blurb: 'Thanos comes for the six Infinity Stones.' },
	{ era: 'infinity', title: 'Avengers: Endgame', kind: 'Film', when: '2018 / 2023', year: 2019, blurb: 'Five years after the Snap, the survivors attempt a heist through time.' },

	{ era: 'multiverse', title: 'Loki', kind: 'Series', when: 'Outside time', year: 2021, split: true, blurb: 'A stray Loki variant is arrested by the Time Variance Authority. By the finale, the single timeline is gone.' },
	{ era: 'multiverse', title: 'WandaVision', kind: 'Series', when: '2023', year: 2021, blurb: 'A grieving Wanda builds a sitcom reality — and traps a town inside it.' },
	{ era: 'multiverse', title: 'The Falcon and the Winter Soldier', kind: 'Series', when: '2024', year: 2021, blurb: 'Who carries the shield now?' },
	{ era: 'multiverse', title: 'Spider-Man: Far From Home', kind: 'Film', when: '2024', year: 2019, blurb: 'A school trip to Europe meets a new hero with a story too good to be true.' },
	{ era: 'multiverse', title: 'Shang-Chi and the Legend of the Ten Rings', kind: 'Film', when: '2024', year: 2021, blurb: 'A man who ran from his father’s empire is pulled back in.' },
	{ era: 'multiverse', title: 'Eternals', kind: 'Film', when: '2024', year: 2021, blurb: 'Immortal guardians who have hidden among humans for 7,000 years reunite.' },
	{ era: 'multiverse', title: 'Hawkeye', kind: 'Series', when: '2024', year: 2021, blurb: 'Clint Barton just wants to get home for Christmas.' },
	{ era: 'multiverse', title: 'Spider-Man: No Way Home', kind: 'Film', when: '2024', year: 2021, blurb: 'A spell to erase a secret cracks the walls between universes.' },
	{ era: 'multiverse', title: 'Doctor Strange in the Multiverse of Madness', kind: 'Film', when: '2024', year: 2022, blurb: 'Strange protects a girl who can travel between universes.' },
	{ era: 'multiverse', title: 'Thor: Love and Thunder', kind: 'Film', when: '2025', year: 2022, blurb: 'A god-killer is on the hunt, and Thor’s ex has his old hammer.' },
	{ era: 'multiverse', title: 'Black Panther: Wakanda Forever', kind: 'Film', when: '2025', year: 2022, blurb: 'A grieving Wakanda faces a hidden undersea nation.' },
	{ era: 'multiverse', title: 'Ant-Man and the Wasp: Quantumania', kind: 'Film', when: '2025', year: 2023, blurb: 'Lost in the Quantum Realm, the family meets a conqueror who has killed versions of himself.' },
	{ era: 'multiverse', title: 'Guardians of the Galaxy Vol. 3', kind: 'Film', when: '2026', year: 2023, blurb: 'The Guardians fight for Rocket’s life — and his past.' },
	{ era: 'multiverse', title: 'The Marvels', kind: 'Film', when: '2026', year: 2023, blurb: 'Three heroes swap places every time they use their powers.' },
	{ era: 'multiverse', title: 'Deadpool & Wolverine', kind: 'Film', when: 'Earth-10005', year: 2024, branch: 'Earth-10005', blurb: 'The TVA comes for Deadpool’s world, and he recruits the worst Wolverine to save it.' },
	{ era: 'multiverse', title: 'Captain America: Brave New World', kind: 'Film', when: '2027', year: 2025, blurb: 'Sam Wilson’s first mission as Captain America drags him into a global crisis.' },
	{ era: 'multiverse', title: 'Thunderbolts*', kind: 'Film', when: '2027', year: 2025, blurb: 'A crew of disposable operatives is set up to die — and becomes a team instead.' },
	{ era: 'multiverse', title: 'The Fantastic Four: First Steps', kind: 'Film', when: 'Earth-828', year: 2025, branch: 'Earth-828', blurb: 'In a retro-futurist world, Marvel’s first family faces a planet-eater.' },
	{ era: 'multiverse', title: 'Spider-Man: Brand New Day', kind: 'Film', when: 'TBA', year: 2026, blurb: 'A world that forgot Peter Parker. A hero starting over from zero.' },
];

export const FINALE = {
	title: 'Avengers: Doomsday',
	release: new Date( 2026, 11, 18, 0, 0, 0 ),
	blurb: 'Every thread pulls toward one point.',
};
