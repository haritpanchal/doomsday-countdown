// Incursion — keep the Sacred Timeline alive (TVA) or tear it apart (Doom).

const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );
const $ = ( id ) => document.getElementById( id );

// ---------------------------------------------------------------- tuning

const MODES = {
	tva: {
		label: 'TVA · Defend the timeline',
		duration: 150,
		destroyGoal: 20, // Doom forges Battleworld at this many dead universes
		energyRegen: 7,
		energyLabel: 'Energy',
		special: { name: 'Slow time', key: 'Space', cost: 55 },
		hint: 'Click branch: prune (8) · Click incursion: push apart (25)',
	},
	doom: {
		label: 'Doom · Forge Battleworld',
		duration: 120,
		destroyGoal: 16,
		energyRegen: 8,
		energyLabel: 'Will',
		special: { name: 'Splinter', key: 'Space', cost: 35 },
		hint: 'Click branch: seize (20) · Click incursion: accelerate (15)',
	},
};

const COST = { prune: 8, pruneSeized: 20, push: 25, seize: 20, accelerate: 15 };
const SCROLL = 70; // world px per second of timeline
const INCURSION_GAP = 36; // branch heads closer than this start an incursion
const INTEGRITY_HIT = 14;

const DOOM_LINES = [
	'“Your timeline is a rough draft. I am its editor.”',
	'“Every universe will kneel — or end.”',
	'“The TVA cannot prune what Doom has claimed.”',
	'“Order requires a single hand. Mine.”',
	'“Collide. Burn. Make room for something perfect.”',
];
const DOOM_DEFEAT = [ '“This is not over. Doom is never over.”', '“A delay. Nothing more.”' ];

// ---------------------------------------------------------------- canvas

let W = 0;
let H = 0;
let DPR = 1;
let stars = [];

function resize() {
	DPR = Math.min( window.devicePixelRatio || 1, 2 );
	W = window.innerWidth;
	H = window.innerHeight;
	canvas.width = W * DPR;
	canvas.height = H * DPR;
	ctx.setTransform( DPR, 0, 0, DPR, 0, 0 );
	stars = Array.from( { length: Math.round( ( W * H ) / 5000 ) }, () => ( {
		x: Math.random() * W,
		y: Math.random() * H,
		r: Math.random() * 1.2 + 0.2,
		a: Math.random() * 0.5 + 0.1,
	} ) );
}
window.addEventListener( 'resize', resize );
resize();

const cy = () => H * 0.54; // sacred timeline height on screen
const bound = () => Math.min( H * 0.36, 320 ); // how far branches may drift
const headX = () => W * 0.72; // "now" on screen

// ---------------------------------------------------------------- state

let S = null;
let mode = 'tva';
let running = false;
let paused = false;
let nextId = 1;

const rand = ( a, b ) => a + Math.random() * ( b - a );
const pick = ( arr ) => arr[ Math.floor( Math.random() * arr.length ) ];

function universeName() {
	const famous = [ 'Earth-838', 'Earth-1610', 'Earth-928', 'Earth-65', 'Earth-8311', 'Earth-14512', 'Earth-50101', 'Earth-42', 'Earth-1218', 'Earth-3145' ];
	return Math.random() < 0.25 ? pick( famous ) : `Earth-${ Math.floor( rand( 100, 99999 ) ) }`;
}

function newState() {
	const cfg = MODES[ mode ];
	return {
		cfg,
		t: 0,
		left: cfg.duration,
		now: 0,
		branches: [],
		incursions: [],
		particles: [],
		beams: [],
		integrity: 100,
		energy: 100,
		destroyed: 0,
		pruned: 0,
		resolved: 0,
		seized: 0,
		score: 0,
		spawnIn: 1.2,
		aiIn: mode === 'tva' ? 12 : 4,
		slow: 0,
		shake: 0,
		flash: 0,
		over: false,
	};
}

function spawnBranch( side ) {
	const s = side || ( Math.random() < 0.5 ? -1 : 1 );
	const b = {
		id: nextId++,
		name: universeName(),
		pts: [ { x: S.now, y: 0 } ],
		y: s * 2,
		vy: s * rand( 55, 105 ),
		state: 'alive',
		fade: 1,
		seized: false,
		pull: 0, // Doom-forced attraction timer
		cooldown: 0,
		born: S.t,
		hue: rand( 250, 300 ),
	};
	S.branches.push( b );
	return b;
}

const alive = () => S.branches.filter( ( b ) => b.state === 'alive' );
const inIncursion = ( b ) => S.incursions.some( ( i ) => i.a === b || i.b === b );

// ---------------------------------------------------------------- messages

const logEl = $( 'log' );
function log( text, kind = '' ) {
	const li = document.createElement( 'li' );
	li.textContent = text;
	if ( kind ) {
		li.className = kind;
	}
	logEl.append( li );
	while ( logEl.children.length > 3 ) {
		logEl.firstChild.remove();
	}
	setTimeout( () => {
		li.style.opacity = '0';
		setTimeout( () => li.remove(), 700 );
	}, 3800 );
}

// ---------------------------------------------------------------- effects

function burst( x, y, color, n = 60, speed = 260 ) {
	for ( let i = 0; i < n; i++ ) {
		const a = Math.random() * Math.PI * 2;
		const v = Math.random() * speed;
		S.particles.push( { x, y, vx: Math.cos( a ) * v, vy: Math.sin( a ) * v, life: 1, decay: rand( 0.6, 1.4 ), color, r: rand( 1, 3 ) } );
	}
}

function beam( target, color, dur = 0.9 ) {
	S.beams.push( { target, color, t: dur, dur } );
}

// ---------------------------------------------------------------- actions

function prune( b, byAI = false ) {
	b.state = 'pruned';
	S.pruned++;
	S.incursions = S.incursions.filter( ( i ) => i.a !== b && i.b !== b );
	burst( headX(), cy() + b.y, byAI ? '#ff9a3c' : '#ffb35c', 30, 140 );
	if ( byAI ) {
		beam( b, '#ff9a3c' );
	}
}

function pushApart( inc, byAI = false ) {
	const dir = inc.a.y < inc.b.y ? -1 : 1;
	inc.a.vy = dir * 230;
	inc.b.vy = -dir * 230;
	inc.a.cooldown = inc.b.cooldown = 2.5;
	inc.a.pull = inc.b.pull = 0;
	S.incursions = S.incursions.filter( ( i ) => i !== inc );
	S.resolved++;
	const y = cy() + ( inc.a.y + inc.b.y ) / 2;
	burst( headX(), y, byAI ? '#ff9a3c' : '#f2c45a', 40, 200 );
	if ( byAI ) {
		beam( inc.a, '#ff9a3c' );
		beam( inc.b, '#ff9a3c' );
	}
}

function seize( b, byAI = false ) {
	b.seized = true;
	S.seized++;
	beam( b, '#3ddc84' );
	burst( headX(), cy() + b.y, '#3ddc84', 30, 120 );
	if ( ! byAI ) {
		log( `${ b.name } now answers to Doom.`, 'doom' );
	}
}

function splinter() {
	for ( let i = 0; i < 3; i++ ) {
		spawnBranch( i % 2 ? 1 : -1 ).vy *= rand( 0.6, 1.4 );
	}
	burst( headX(), cy(), '#3ddc84', 50, 220 );
}

function explode( inc ) {
	for ( const b of [ inc.a, inc.b ] ) {
		b.state = 'destroyed';
	}
	S.incursions = S.incursions.filter( ( i ) => i !== inc );
	S.destroyed += 2;
	S.integrity = Math.max( 0, S.integrity - INTEGRITY_HIT );
	const y = cy() + ( inc.a.y + inc.b.y ) / 2;
	burst( headX(), y, '#ff4b4b', 90, 340 );
	burst( headX(), y, '#ffffff', 30, 180 );
	S.shake = 0.55;
	S.flash = 0.6;
	if ( mode === 'doom' ) {
		S.score += 200;
	}
	log( `Incursion — ${ inc.a.name } and ${ inc.b.name } are gone.`, mode === 'doom' ? 'doom' : 'bad' );
}

// ---------------------------------------------------------------- AI opponents

// TVA mode: Doom sabotages every so often, with a warning beam first.
function doomAct() {
	const live = alive();
	const roll = Math.random();
	if ( roll < 0.42 && live.length >= 2 ) {
		// Force the two closest universes together.
		let best = null;
		for ( let i = 0; i < live.length; i++ ) {
			for ( let j = i + 1; j < live.length; j++ ) {
				const d = Math.abs( live[ i ].y - live[ j ].y );
				if ( ! best || d < best.d ) {
					best = { a: live[ i ], b: live[ j ], d };
				}
			}
		}
		best.a.pull = best.b.pull = 3.2;
		best.a.pullTo = best.b;
		best.b.pullTo = best.a;
		beam( best.a, '#3ddc84' );
		beam( best.b, '#3ddc84' );
		log( `${ pick( DOOM_LINES ) } — Doom drags ${ best.a.name } toward ${ best.b.name }.`, 'doom' );
	} else if ( roll < 0.75 && live.some( ( b ) => ! b.seized ) ) {
		const b = pick( live.filter( ( x ) => ! x.seized ) );
		seize( b, true );
		log( `${ pick( DOOM_LINES ) } — ${ b.name } is seized.`, 'doom' );
	} else {
		splinter();
		log( `${ pick( DOOM_LINES ) } — the timeline splinters.`, 'doom' );
	}
	S.aiIn = Math.max( 6.5, 14 - S.t * 0.05 ) + rand( -1.5, 1.5 );
}

// Doom mode: the TVA hunts your work.
function tvaAct() {
	const urgent = S.incursions.filter( ( i ) => i.t > 0.8 ).sort( ( a, b ) => b.t / b.dur - a.t / a.dur )[ 0 ];
	if ( urgent && Math.random() < 0.72 ) {
		pushApart( urgent, true );
		log( `TVA agents separate ${ urgent.a.name } and ${ urgent.b.name }.`, 'tva' );
	} else {
		const live = alive();
		const seizedOnes = live.filter( ( b ) => b.seized );
		const target = seizedOnes.length && Math.random() < 0.7 ? pick( seizedOnes ) : live.length > 6 ? pick( live ) : null;
		if ( target ) {
			prune( target, true );
			log( `The TVA prunes ${ target.name }.`, 'tva' );
		}
	}
	S.aiIn = Math.max( 1.9, 4.6 - S.t * 0.025 ) + rand( -0.6, 0.6 );
}

// ---------------------------------------------------------------- simulation

function update( rawDt ) {
	const dt = rawDt * ( S.slow > 0 ? 0.4 : 1 );
	S.slow = Math.max( 0, S.slow - rawDt );
	S.t += dt;
	S.left = Math.max( 0, S.cfg.duration - S.t );
	S.now += SCROLL * dt;
	S.energy = Math.min( 100, S.energy + S.cfg.energyRegen * rawDt );
	S.shake = Math.max( 0, S.shake - rawDt );
	S.flash = Math.max( 0, S.flash - rawDt * 1.8 );

	// New branches arrive faster as Doomsday approaches.
	S.spawnIn -= dt;
	if ( S.spawnIn <= 0 && alive().length < 16 ) {
		spawnBranch();
		S.spawnIn = Math.max( 1.25, 3.3 - S.t * 0.016 ) * rand( 0.7, 1.3 );
	}

	S.aiIn -= dt;
	if ( S.aiIn <= 0 ) {
		if ( mode === 'tva' ) {
			doomAct();
		} else {
			tvaAct();
		}
	}

	const B = bound();
	const live = alive();
	for ( const b of S.branches ) {
		if ( b.state !== 'alive' ) {
			b.fade = Math.max( 0, b.fade - rawDt * 0.6 );
			continue;
		}
		b.cooldown = Math.max( 0, b.cooldown - dt );

		// Random drift.
		b.vy += ( Math.random() - 0.5 ) * 150 * dt;
		b.vy *= 1 - 0.35 * dt;

		// Keep clear of the Sacred Timeline and the screen edges.
		if ( Math.abs( b.y ) < 40 && S.t - b.born > 0.6 ) {
			b.vy += Math.sign( b.y || 1 ) * 260 * dt;
		}
		if ( Math.abs( b.y ) > B ) {
			b.vy -= Math.sign( b.y ) * 420 * dt;
		}

		// Seized universes hunt the nearest neighbor on their side.
		if ( b.seized ) {
			let target = null;
			for ( const o of live ) {
				if ( o !== b && Math.sign( o.y ) === Math.sign( b.y ) && ( ! target || Math.abs( o.y - b.y ) < Math.abs( target.y - b.y ) ) ) {
					target = o;
				}
			}
			if ( target ) {
				b.vy += Math.sign( target.y - b.y ) * 150 * dt;
			}
		}

		// Doom's forced pull.
		if ( b.pull > 0 && b.pullTo && b.pullTo.state === 'alive' ) {
			b.pull -= dt;
			b.vy += Math.sign( b.pullTo.y - b.y ) * 420 * dt;
		}

		b.vy = Math.max( -240, Math.min( 240, b.vy ) );
		b.y += b.vy * dt;

		const last = b.pts[ b.pts.length - 1 ];
		if ( S.now - last.x >= 3 ) {
			b.pts.push( { x: S.now, y: b.y } );
		} else {
			last.y = b.y;
		}
	}

	// Trim history that has scrolled off screen; drop finished branches.
	const camX = S.now - headX();
	for ( const b of S.branches ) {
		while ( b.pts.length > 2 && b.pts[ 1 ].x - camX < -30 ) {
			b.pts.shift();
		}
	}
	S.branches = S.branches.filter( ( b ) => b.state === 'alive' || ( b.fade > 0 && b.pts[ b.pts.length - 1 ].x - camX > -30 ) );

	// Detect new incursions.
	for ( let i = 0; i < live.length; i++ ) {
		for ( let j = i + 1; j < live.length; j++ ) {
			const a = live[ i ];
			const b = live[ j ];
			if ( a.cooldown > 0 || b.cooldown > 0 || inIncursion( a ) || inIncursion( b ) ) {
				continue;
			}
			if ( Math.abs( a.y - b.y ) < INCURSION_GAP && Math.sign( a.y ) === Math.sign( b.y ) ) {
				const dur = Math.max( 3.2, 5.6 - S.t * 0.012 );
				S.incursions.push( { a, b, t: 0, dur } );
				if ( mode === 'tva' ) {
					log( `Incursion forming: ${ a.name } × ${ b.name }`, 'bad' );
				}
			}
		}
	}

	// Incursions pull their universes together until resolved or detonated.
	for ( const inc of [ ...S.incursions ] ) {
		inc.t += dt;
		const mid = ( inc.a.y + inc.b.y ) / 2;
		for ( const b of [ inc.a, inc.b ] ) {
			b.vy += Math.sign( mid - b.y ) * 90 * dt;
		}
		if ( inc.t >= inc.dur ) {
			explode( inc );
		}
	}

	for ( const p of S.particles ) {
		p.x += p.vx * rawDt;
		p.y += p.vy * rawDt;
		p.vx *= 1 - 2 * rawDt;
		p.vy *= 1 - 2 * rawDt;
		p.life -= p.decay * rawDt;
	}
	S.particles = S.particles.filter( ( p ) => p.life > 0 );
	for ( const bm of S.beams ) {
		bm.t -= rawDt;
	}
	S.beams = S.beams.filter( ( bm ) => bm.t > 0 );

	// Score: TVA earns for every universe kept alive.
	if ( mode === 'tva' ) {
		S.score += alive().length * dt;
	}

	checkEnd();
}

function checkEnd() {
	if ( S.over ) {
		return;
	}
	const battleworld = S.destroyed >= S.cfg.destroyGoal;
	const collapsed = S.integrity <= 0;
	if ( mode === 'tva' ) {
		if ( battleworld ) {
			return finish( 'lose', 'Battleworld', 'Doom gathered the wreckage of the multiverse and forged a world of his own.' );
		}
		if ( collapsed ) {
			return finish( 'lose', 'Timeline lost', 'The Sacred Timeline unravelled. Somewhere, Doom is smiling behind the mask.' );
		}
		if ( S.left <= 0 ) {
			S.score += S.integrity * 5;
			log( pick( DOOM_DEFEAT ), 'doom' );
			return finish( 'win', 'The line holds', 'You kept the Sacred Timeline alive until Doomsday. For now.' );
		}
	} else {
		if ( battleworld || collapsed ) {
			S.score += Math.round( S.left ) * 20;
			return finish( 'doom', 'Battleworld rises', 'The multiverse collapses into a single world — and it bows to you.' );
		}
		if ( S.left <= 0 ) {
			return finish( 'lose', 'Thwarted', 'The TVA held the line. Doom will remember this.' );
		}
	}
}

// ---------------------------------------------------------------- rendering

function glowLine( pts, color, width, alpha ) {
	if ( pts.length < 2 ) {
		return;
	}
	ctx.beginPath();
	ctx.moveTo( pts[ 0 ][ 0 ], pts[ 0 ][ 1 ] );
	for ( let i = 1; i < pts.length; i++ ) {
		ctx.lineTo( pts[ i ][ 0 ], pts[ i ][ 1 ] );
	}
	ctx.strokeStyle = color;
	ctx.globalAlpha = alpha * 0.12;
	ctx.lineWidth = width * 5;
	ctx.stroke();
	ctx.globalAlpha = alpha * 0.3;
	ctx.lineWidth = width * 2.2;
	ctx.stroke();
	ctx.globalAlpha = alpha;
	ctx.lineWidth = width;
	ctx.stroke();
	ctx.globalAlpha = 1;
}

function branchColor( b ) {
	if ( b.state === 'destroyed' ) {
		return '#ff4b4b';
	}
	if ( b.state === 'pruned' ) {
		return '#ff9a3c';
	}
	if ( b.seized ) {
		return '#3ddc84';
	}
	if ( inIncursion( b ) ) {
		return '#ff6b6b';
	}
	return `hsl(${ b.hue }, 85%, 70%)`;
}

function draw() {
	const t = performance.now() / 1000;
	ctx.save();
	if ( S && S.shake > 0 ) {
		const k = S.shake * 14;
		ctx.translate( rand( -k, k ), rand( -k, k ) );
	}

	ctx.fillStyle = '#07060c';
	ctx.fillRect( -20, -20, W + 40, H + 40 );
	const grad = ctx.createRadialGradient( W * 0.6, cy(), 0, W * 0.6, cy(), Math.max( W, H ) * 0.7 );
	grad.addColorStop( 0, 'rgba(48, 30, 90, 0.35)' );
	grad.addColorStop( 1, 'rgba(7, 6, 12, 0)' );
	ctx.fillStyle = grad;
	ctx.fillRect( 0, 0, W, H );

	const drift = S ? S.now * 0.08 : t * 6;
	for ( const s of stars ) {
		ctx.globalAlpha = s.a * ( 0.7 + 0.3 * Math.sin( t * 2 + s.x ) );
		ctx.fillStyle = '#cfc8ff';
		ctx.fillRect( ( ( s.x - drift ) % W + W ) % W, s.y, s.r, s.r );
	}
	ctx.globalAlpha = 1;

	if ( ! S ) {
		drawIdle( t );
		ctx.restore();
		requestAnimationFrame( loop );
		return;
	}

	const camX = S.now - headX();
	const Y = cy();
	const hx = headX();

	// "Now" marker.
	ctx.strokeStyle = 'rgba(255,255,255,0.07)';
	ctx.lineWidth = 1;
	ctx.setLineDash( [ 4, 6 ] );
	ctx.beginPath();
	ctx.moveTo( hx, 70 );
	ctx.lineTo( hx, H - 70 );
	ctx.stroke();
	ctx.setLineDash( [] );

	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	ctx.globalCompositeOperation = 'lighter';

	// Branches.
	for ( const b of S.branches ) {
		const pts = b.pts.map( ( p ) => [ p.x - camX, Y + p.y ] );
		const alpha = b.state === 'alive' ? 0.95 : b.fade * 0.8;
		glowLine( pts, branchColor( b ), b.seized ? 2.6 : 2, alpha );
		if ( b.state === 'alive' ) {
			const [ x, y ] = pts[ pts.length - 1 ];
			ctx.fillStyle = branchColor( b );
			ctx.beginPath();
			ctx.arc( x, y, b.seized ? 5 : 3.5, 0, Math.PI * 2 );
			ctx.fill();
		}
	}

	// Sacred Timeline: brighter, thicker, shimmering; dims as integrity drops.
	const integ = S.integrity / 100;
	const sacred = [];
	for ( let x = 0; x <= hx; x += 8 ) {
		const jitter = ( 1 - integ ) * 6 * Math.sin( x * 0.08 + t * 9 ) * Math.sin( t * 3 + x * 0.01 );
		sacred.push( [ x, Y + Math.sin( ( x + camX ) * 0.01 + t ) * 1.5 + jitter ] );
	}
	glowLine( sacred, integ > 0.35 ? '#f2c45a' : '#ff6b4b', 3.2, 0.5 + integ * 0.5 );
	ctx.fillStyle = '#fff3d0';
	ctx.beginPath();
	ctx.arc( hx, Y, 5 + Math.sin( t * 4 ) * 1, 0, Math.PI * 2 );
	ctx.fill();

	// Beams from above (Doom green / TVA orange).
	for ( const bm of S.beams ) {
		if ( bm.target.state === 'alive' || bm.target.fade > 0 ) {
			const y = Y + bm.target.y;
			const a = bm.t / bm.dur;
			ctx.globalAlpha = a * 0.7;
			const g = ctx.createLinearGradient( hx, 0, hx, y );
			g.addColorStop( 0, 'rgba(0,0,0,0)' );
			g.addColorStop( 1, bm.color );
			ctx.strokeStyle = g;
			ctx.lineWidth = 3 + ( 1 - a ) * 8;
			ctx.beginPath();
			ctx.moveTo( hx + ( bm.color === '#3ddc84' ? -30 : 30 ), 0 );
			ctx.lineTo( hx, y );
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
	}

	// Incursion rings with countdown arcs.
	for ( const inc of S.incursions ) {
		const y = Y + ( inc.a.y + inc.b.y ) / 2;
		const k = inc.t / inc.dur;
		const pulse = 1 + Math.sin( t * ( 6 + k * 14 ) ) * 0.12;
		const r = ( 24 + k * 16 ) * pulse;
		ctx.strokeStyle = '#ff4b4b';
		ctx.globalAlpha = 0.25;
		ctx.lineWidth = 10;
		ctx.beginPath();
		ctx.arc( hx, y, r, 0, Math.PI * 2 );
		ctx.stroke();
		ctx.globalAlpha = 1;
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.arc( hx, y, r, -Math.PI / 2, -Math.PI / 2 + ( 1 - k ) * Math.PI * 2 );
		ctx.stroke();
	}

	// Particles.
	for ( const p of S.particles ) {
		ctx.globalAlpha = Math.max( 0, p.life );
		ctx.fillStyle = p.color;
		ctx.fillRect( p.x - p.r / 2, p.y - p.r / 2, p.r, p.r );
	}
	ctx.globalAlpha = 1;
	ctx.globalCompositeOperation = 'source-over';

	// Labels (normal blending so text stays crisp).
	ctx.font = '10px "JetBrains Mono", monospace';
	ctx.textBaseline = 'middle';
	for ( const b of S.branches ) {
		if ( b.state !== 'alive' ) {
			continue;
		}
		ctx.fillStyle = b.seized ? '#3ddc84' : 'rgba(220, 214, 240, 0.65)';
		ctx.fillText( b.seized ? `${ b.name } ◆` : b.name, hx + 10, Y + b.y );
	}
	for ( const inc of S.incursions ) {
		const y = Y + ( inc.a.y + inc.b.y ) / 2;
		ctx.fillStyle = '#ff6b6b';
		ctx.font = 'bold 11px "JetBrains Mono", monospace';
		ctx.textAlign = 'center';
		ctx.fillText( `${ Math.ceil( inc.dur - inc.t ) }`, hx, y );
		ctx.textAlign = 'left';
		ctx.font = '10px "JetBrains Mono", monospace';
	}
	ctx.fillStyle = 'rgba(242, 196, 90, 0.7)';
	ctx.fillText( 'SACRED TIMELINE', 16, Y - 14 );

	if ( S.slow > 0 ) {
		ctx.fillStyle = `rgba(120, 160, 255, ${ 0.08 + 0.04 * Math.sin( t * 6 ) })`;
		ctx.fillRect( 0, 0, W, H );
	}
	if ( S.flash > 0 ) {
		ctx.fillStyle = `rgba(255, 80, 80, ${ S.flash * 0.35 })`;
		ctx.fillRect( 0, 0, W, H );
	}

	ctx.restore();
}

// Background for menus: a lazy animated timeline.
function drawIdle( t ) {
	const Y = cy();
	ctx.globalCompositeOperation = 'lighter';
	ctx.lineCap = 'round';
	const sacred = [];
	for ( let x = 0; x <= W; x += 10 ) {
		sacred.push( [ x, Y + Math.sin( x * 0.01 + t ) * 2 ] );
	}
	glowLine( sacred, '#f2c45a', 3, 0.6 );
	for ( let k = 0; k < 7; k++ ) {
		const pts = [];
		const start = ( ( k * 230 + t * 40 ) % ( W + 400 ) ) - 400;
		const dir = k % 2 ? 1 : -1;
		for ( let s = 0; s < 60; s++ ) {
			const x = start + s * 8;
			pts.push( [ x, Y + dir * ( Math.pow( s / 60, 0.6 ) * ( 80 + k * 22 ) + Math.sin( s * 0.2 + k ) * 6 ) ] );
		}
		glowLine( pts, `hsl(${ 250 + k * 8 }, 80%, 68%)`, 1.6, 0.5 );
	}
	ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- HUD

const hud = {
	root: $( 'hud' ),
	mode: $( 'hud-mode' ),
	integrity: $( 'integrity' ),
	energy: $( 'energy' ),
	energyLabel: $( 'energy-label' ),
	clock: $( 'clock' ),
	alive: $( 'alive' ),
	destroyed: $( 'destroyed' ),
	goal: $( 'destroy-goal' ),
	score: $( 'score' ),
	special: $( 'special' ),
	abilities: $( 'abilities' ),
	hint: $( 'hint-row' ),
	clockLabel: $( 'clock-label' ),
};

function updateHud() {
	const m = Math.floor( S.left / 60 );
	const s = Math.floor( S.left % 60 );
	hud.clock.textContent = `${ m }:${ String( s ).padStart( 2, '0' ) }`;
	hud.integrity.style.width = `${ S.integrity }%`;
	hud.integrity.classList.toggle( 'low', S.integrity < 35 );
	hud.energy.style.width = `${ S.energy }%`;
	hud.alive.textContent = alive().length;
	hud.destroyed.textContent = S.destroyed;
	hud.score.textContent = Math.round( S.score ).toLocaleString();
	hud.special.disabled = S.energy < S.cfg.special.cost;
}

// ---------------------------------------------------------------- input

function pointerToHit( clientX, clientY, touch ) {
	if ( ! S || S.over || paused ) {
		return null;
	}
	const Y = cy();
	const hx = headX();
	// Incursions first.
	for ( const inc of S.incursions ) {
		const y = Y + ( inc.a.y + inc.b.y ) / 2;
		if ( Math.hypot( clientX - hx, clientY - y ) < ( touch ? 52 : 42 ) ) {
			return { inc };
		}
	}
	// Then branches: nearest line segment within reach.
	const camX = S.now - hx;
	const reach = touch ? 26 : 16;
	let best = null;
	for ( const b of alive() ) {
		for ( let i = b.pts.length - 1; i >= 0; i -= 2 ) {
			const sx = b.pts[ i ].x - camX;
			if ( sx < clientX - 60 ) {
				break;
			}
			const d = Math.hypot( sx - clientX, Y + b.pts[ i ].y - clientY );
			if ( d < reach && ( ! best || d < best.d ) ) {
				best = { b, d };
			}
		}
	}
	return best ? { branch: best.b } : null;
}

function spend( cost ) {
	if ( S.energy < cost ) {
		log( `Not enough ${ S.cfg.energyLabel.toLowerCase() }.` );
		return false;
	}
	S.energy -= cost;
	return true;
}

canvas.addEventListener( 'pointerdown', ( e ) => {
	const hit = pointerToHit( e.clientX, e.clientY, e.pointerType !== 'mouse' );
	if ( ! hit ) {
		return;
	}
	if ( mode === 'tva' ) {
		if ( hit.inc && spend( COST.push ) ) {
			pushApart( hit.inc );
			S.score += 50;
			log( `Incursion averted: ${ hit.inc.a.name } × ${ hit.inc.b.name }`, 'good' );
		} else if ( hit.branch ) {
			const cost = hit.branch.seized ? COST.pruneSeized : COST.prune;
			if ( spend( cost ) ) {
				if ( hit.branch.seized ) {
					log( `Doom’s grip on ${ hit.branch.name } is cut.`, 'good' );
				}
				prune( hit.branch );
			}
		}
	} else if ( hit.inc ) {
		if ( spend( COST.accelerate ) ) {
			hit.inc.t = Math.min( hit.inc.dur - 0.05, hit.inc.t + 1.6 );
			burst( headX(), cy() + ( hit.inc.a.y + hit.inc.b.y ) / 2, '#3ddc84', 24, 120 );
		}
	} else if ( hit.branch && ! hit.branch.seized && spend( COST.seize ) ) {
		seize( hit.branch );
	}
} );

canvas.addEventListener( 'pointermove', ( e ) => {
	if ( e.pointerType !== 'mouse' ) {
		return;
	}
	canvas.style.cursor = pointerToHit( e.clientX, e.clientY, false ) ? 'pointer' : 'crosshair';
} );

function useSpecial() {
	if ( ! S || S.over || paused || ! spend( S.cfg.special.cost ) ) {
		return;
	}
	if ( mode === 'tva' ) {
		S.slow = 4;
		log( 'Time slows to a crawl.', 'good' );
	} else {
		splinter();
		log( 'You shatter the timeline into three new universes.', 'doom' );
	}
}
hud.special.addEventListener( 'click', useSpecial );

window.addEventListener( 'keydown', ( e ) => {
	if ( e.code === 'Space' && running ) {
		e.preventDefault();
		useSpecial();
	} else if ( ( e.key === 'Escape' || e.key === 'p' ) && running ) {
		togglePause();
	}
} );

// ---------------------------------------------------------------- flow

const screens = { start: $( 'start' ), end: $( 'end' ), paused: $( 'paused' ) };

function bestKey() {
	return `incursion-best-${ mode }`;
}
function readBest( m = mode ) {
	try {
		return Number( localStorage.getItem( `incursion-best-${ m }` ) ) || 0;
	} catch {
		return 0;
	}
}
function writeBest( v ) {
	try {
		localStorage.setItem( bestKey(), String( v ) );
	} catch {
		// Storage blocked; best score just won't persist.
	}
}
function showBest() {
	const tva = readBest( 'tva' );
	const doom = readBest( 'doom' );
	$( 'best' ).textContent = tva || doom ? `Best — TVA ${ tva.toLocaleString() } · Doom ${ doom.toLocaleString() }` : '';
}

function start( m ) {
	mode = m;
	document.body.dataset.mode = m;
	S = newState();
	nextId = 1;
	for ( const k of Object.values( screens ) ) {
		k.hidden = true;
	}
	logEl.replaceChildren();
	hud.root.hidden = false;
	hud.abilities.hidden = false;
	hud.mode.textContent = S.cfg.label;
	hud.energyLabel.textContent = S.cfg.energyLabel;
	hud.goal.textContent = S.cfg.destroyGoal;
	hud.clockLabel.textContent = m === 'tva' ? 'Doomsday in' : 'TVA lockdown in';
	hud.special.textContent = `${ S.cfg.special.name } · ${ S.cfg.special.cost }`;
	hud.hint.textContent = S.cfg.hint;
	running = true;
	paused = false;
	spawnBranch( 1 );
	spawnBranch( -1 );
	log( m === 'tva' ? 'Protect the Sacred Timeline. Doom is watching.' : 'The multiverse is yours to break.', m === 'tva' ? 'good' : 'doom' );
}

function finish( result, title, text ) {
	S.over = true;
	running = false;
	const score = Math.round( S.score );
	const best = readBest();
	if ( score > best ) {
		writeBest( score );
	}
	setTimeout( () => {
		const end = screens.end;
		end.dataset.result = result;
		$( 'end-kicker' ).textContent = result === 'lose' ? 'Defeat' : result === 'doom' ? 'Doom victorious' : 'Victory';
		$( 'end-title' ).textContent = title;
		$( 'end-text' ).textContent = text + ( score > best ? ' New best score!' : '' );
		const stats = [
			[ 'Score', score.toLocaleString() ],
			[ 'Destroyed', S.destroyed ],
			[ mode === 'tva' ? 'Averted' : 'Seized', mode === 'tva' ? S.resolved : S.seized ],
			[ 'Pruned', S.pruned ],
		];
		$( 'end-stats' ).replaceChildren(
			...stats.map( ( [ k, v ] ) => {
				const d = document.createElement( 'div' );
				const dt = document.createElement( 'dt' );
				const dd = document.createElement( 'dd' );
				dt.textContent = k;
				dd.textContent = v;
				d.append( dt, dd );
				return d;
			} )
		);
		hud.abilities.hidden = true;
		end.hidden = false;
		$( 'again' ).focus();
	}, 1400 );
}

function togglePause() {
	if ( ! S || S.over ) {
		return;
	}
	paused = ! paused;
	screens.paused.hidden = ! paused;
}

function quit() {
	paused = false;
	running = false;
	S = null;
	hud.root.hidden = true;
	hud.abilities.hidden = true;
	logEl.replaceChildren();
	for ( const k of Object.values( screens ) ) {
		k.hidden = true;
	}
	screens.start.hidden = false;
	showBest();
}

document.querySelectorAll( '[data-pick]' ).forEach( ( b ) => b.addEventListener( 'click', () => start( b.dataset.pick ) ) );
$( 'again' ).addEventListener( 'click', () => start( mode ) );
$( 'switch' ).addEventListener( 'click', () => start( mode === 'tva' ? 'doom' : 'tva' ) );
$( 'pause' ).addEventListener( 'click', togglePause );
$( 'resume' ).addEventListener( 'click', togglePause );
$( 'quit' ).addEventListener( 'click', quit );
document.addEventListener( 'visibilitychange', () => {
	if ( document.hidden && running && ! paused ) {
		togglePause();
	}
} );

// ---------------------------------------------------------------- loop

let last = performance.now();
function loop( now ) {
	const dt = Math.min( 0.05, ( now - last ) / 1000 );
	last = now;
	if ( S && ! paused && ! S.over ) {
		update( dt );
	} else if ( S && S.over ) {
		// Let the last explosion play out behind the end screen.
		for ( const p of S.particles ) {
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.life -= p.decay * dt;
		}
		S.shake = Math.max( 0, S.shake - dt );
		S.flash = Math.max( 0, S.flash - dt );
	}
	if ( S ) {
		draw();
		updateHud();
		requestAnimationFrame( loop );
	} else {
		draw();
	}
}

// Test hook: ?debug exposes live state for automated play-testing.
if ( new URLSearchParams( location.search ).has( 'debug' ) ) {
	window.__incursion = { state: () => S, headX, cy };
}

showBest();
requestAnimationFrame( loop );
