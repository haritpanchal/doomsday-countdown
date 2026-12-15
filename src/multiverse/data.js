// Universes and the characters who crossed between them.
// `home` = universe of origin (solid link), `visits` = places they crossed into
// (dashed link), `expected` = heading to Doomsday (dotted link).

export const UNIVERSES = [
	{ id: 'sacred', name: 'Sacred Timeline', sub: 'Main MCU universe · Earth-616', color: '#e8b83a', desc: 'Where most of the saga happens. After Loki’s finale it branches endlessly, and other universes start bleeding in.' },
	{ id: 'tva', name: 'The TVA', sub: 'Outside time · the Void', color: '#d9873a', desc: 'A bureaucracy that prunes stray timelines. Whatever it prunes ends up in the Void.' },
	{ id: 'citadel', name: 'Citadel at the End of Time', sub: 'Beyond the timeline', color: '#c45a2d', desc: 'Where the one who built the TVA kept every timeline in check — until he didn’t.' },
	{ id: 'e838', name: 'Earth-838', sub: 'Multiverse of Madness', color: '#29c6d8', desc: 'A world guarded by its own Illuminati, who know exactly how dangerous incursions are.' },
	{ id: 'raimi', name: 'Raimi universe', sub: 'Earth-96283', color: '#ff4f4f', desc: 'Home of the first big-screen Spider-Man trilogy.' },
	{ id: 'webb', name: 'Webb universe', sub: 'Earth-120703', color: '#ff7ab8', desc: 'Home of The Amazing Spider-Man films.' },
	{ id: 'sony', name: 'Venom’s universe', sub: 'Sony’s Spider-Man Universe', color: '#9aa0a6', desc: 'Where Eddie Brock and his symbiote come from.' },
	{ id: 'fox', name: 'Fox X-Men universe', sub: 'Earth-10005', color: '#ffcc33', desc: 'Home of Deadpool and two decades of X-Men films.' },
	{ id: 'e828', name: 'Earth-828', sub: 'Retro-futurist', color: '#4fa3ff', desc: 'A 1960s-style future where the Fantastic Four are the world’s heroes.' },
	{ id: 'quantum', name: 'Quantum Realm', sub: 'Beneath reality', color: '#a874ff', desc: 'A subatomic world with its own cities, rebels — and one very dangerous exile.' },
	{ id: 'doomsday', name: 'Doomsday', sub: 'Convergence · Dec 18, 2026', color: '#3ddc84', desc: 'Where the threads are heading.', finale: true },
];

export const CHARACTERS = [
	{ name: 'Peter Parker', note: 'Tom Holland', home: 'sacred', visits: [] },
	{ name: 'Peter Parker', note: 'Tobey Maguire', home: 'raimi', visits: [ 'sacred' ] },
	{ name: 'Peter Parker', note: 'Andrew Garfield', home: 'webb', visits: [ 'sacred' ] },
	{ name: 'Doctor Octopus', home: 'raimi', visits: [ 'sacred' ] },
	{ name: 'Green Goblin', home: 'raimi', visits: [ 'sacred' ] },
	{ name: 'Sandman', home: 'raimi', visits: [ 'sacred' ] },
	{ name: 'Electro', home: 'webb', visits: [ 'sacred' ] },
	{ name: 'Lizard', home: 'webb', visits: [ 'sacred' ] },
	{ name: 'Eddie Brock', note: 'Venom', home: 'sony', visits: [ 'sacred' ] },
	{ name: 'Doctor Strange', home: 'sacred', visits: [ 'e838' ] },
	{ name: 'Wanda Maximoff', home: 'sacred', visits: [ 'e838' ] },
	{ name: 'America Chavez', note: 'Home universe unknown', home: null, visits: [ 'e838', 'sacred' ] },
	{ name: 'Loki', home: 'sacred', visits: [ 'tva', 'citadel' ] },
	{ name: 'Sylvie', note: 'A Loki variant', home: null, visits: [ 'tva', 'citadel' ] },
	{ name: 'Mobius', home: 'tva', visits: [] },
	{ name: 'He Who Remains', home: 'citadel', visits: [] },
	{ name: 'Kang the Conqueror', note: 'Exiled', home: null, visits: [ 'quantum' ] },
	{ name: 'Scott Lang', home: 'sacred', visits: [ 'quantum' ] },
	{ name: 'Deadpool', home: 'fox', visits: [ 'tva' ] },
	{ name: 'Wolverine', note: 'A variant', home: null, visits: [ 'fox', 'tva' ] },
	{ name: 'The Fantastic Four', home: 'e828', visits: [], expected: true },
	{ name: 'Legacy X-Men', home: 'fox', visits: [], expected: true },
	{ name: 'Doctor Doom', note: 'Origin unrevealed', home: null, visits: [], expected: true },
	{ name: 'The Avengers', home: 'sacred', visits: [], expected: true },
];
