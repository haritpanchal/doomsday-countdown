// Clickable objects in the throne room. Lore is from the comics, summarized
// in original wording. `view` = where the camera flies to inspect the object.

export const OVERVIEW = { pos: [ 0, 3.2, 10 ], look: [ 0, 1.8, -6 ] };

export const OBJECTS = [
	{
		id: 'throne',
		title: 'The Throne of Latveria',
		kicker: 'Seat of power',
		text: 'Victor von Doom rules Latveria as its absolute monarch. His people are fed, housed and watched. He calls it order; the rest of the world calls it tyranny. He has never cared which.',
		view: { pos: [ 0, 2.6, -5.6 ], look: [ 0, 2.2, -11 ] },
	},
	{
		id: 'armor',
		title: 'The Armor',
		kicker: 'Forged in shame',
		text: 'After an experiment scarred his face, Victor fled to a remote monastery and forged a suit of armor. He put the mask on while it was still glowing from the forge. He is rarely seen without it.',
		view: { pos: [ -1.3, 2.1, -3.2 ], look: [ -3.4, 1.6, -6 ] },
	},
	{
		id: 'map',
		title: 'Latveria',
		kicker: 'A small kingdom',
		text: 'A tiny mountain nation in Eastern Europe, ruled from Castle Doom above the capital, Doomstadt. Diplomatic immunity has saved its ruler more often than any armor.',
		view: { pos: [ 3.4, 3.5, 0.3 ], look: [ 3.4, 1, -2 ] },
	},
	{
		id: 'book',
		title: 'The Spellbook',
		kicker: 'His mother’s legacy',
		text: 'Victor’s mother, Cynthia, was a sorceress. That makes Doom a rare villain who masters both science and sorcery — and he spent years trying to free her soul.',
		view: { pos: [ -2.3, 2.5, 3 ], look: [ -3.4, 1.25, 1 ] },
	},
	{
		id: 'platform',
		title: 'The Time Platform',
		kicker: 'Built to rewrite history',
		text: 'Doom built a working time machine in his own castle. Of everything in this room, it is the object the multiverse should fear most.',
		view: { pos: [ 1.3, 2.7, -3.9 ], look: [ 3.6, 0.6, -7.5 ] },
	},
	{
		id: 'doombot',
		title: 'Doombot',
		kicker: 'Which one is real?',
		text: 'Robot doubles that are indistinguishable from their maker. Whenever Doom is defeated, the first question is always whether it was really him.',
		view: { pos: [ 2.5, 2.1, -8.2 ], look: [ 4.6, 1.6, -11.4 ] },
	},
	{
		id: 'portrait',
		title: 'The Rival',
		kicker: 'An old photograph',
		text: 'At university, Victor’s classmate Reed Richards warned him his calculations were wrong. Victor ran the experiment anyway. He has blamed Reed for the scars ever since.',
		view: { pos: [ -3.4, 3, -2.5 ], look: [ -6.85, 3, -2.5 ] },
	},
];
