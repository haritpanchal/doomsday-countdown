import { forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY } from 'd3-force';
import { UNIVERSES, CHARACTERS } from './data.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById( 'graph' );
const panel = document.getElementById( 'panel' );
const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

// ---------------------------------------------------------------- graph data

const byId = new Map();
const nodes = [];
const links = [];

for ( const u of UNIVERSES ) {
	const n = { ...u, type: 'universe', r: u.finale ? 30 : u.id === 'sacred' ? 26 : 20 };
	nodes.push( n );
	byId.set( n.id, n );
}

CHARACTERS.forEach( ( c, i ) => {
	const home = c.home ? byId.get( c.home ) : null;
	const n = { ...c, id: `c${ i }`, type: 'character', r: 6, color: home ? home.color : '#d8d4e4' };
	nodes.push( n );
	byId.set( n.id, n );
	if ( c.home ) {
		links.push( { source: n.id, target: c.home, kind: 'home' } );
	}
	for ( const v of c.visits ) {
		links.push( { source: n.id, target: v, kind: 'visit' } );
	}
	if ( c.expected ) {
		links.push( { source: n.id, target: 'doomsday', kind: 'expected' } );
	}
} );

const label = ( n ) => ( n.type === 'character' && n.note && n.name === 'Peter Parker' ? `Peter (${ n.note.split( ' ' )[ 0 ] })` : n.name );

// ---------------------------------------------------------------- SVG

function make( tag, attrs, parent ) {
	const el = document.createElementNS( NS, tag );
	for ( const [ k, v ] of Object.entries( attrs ) ) {
		el.setAttribute( k, v );
	}
	if ( parent ) {
		parent.append( el );
	}
	return el;
}

const defs = make( 'defs', {}, svg );
const glow = make( 'filter', { id: 'glow', x: '-100%', y: '-100%', width: '300%', height: '300%' }, defs );
make( 'feGaussianBlur', { stdDeviation: '6' }, glow );

const linkLayer = make( 'g', {}, svg );
const nodeLayer = make( 'g', {}, svg );

for ( const l of links ) {
	const target = byId.get( l.target );
	l.el = make( 'path', { class: `link ${ l.kind }` }, linkLayer );
	if ( l.kind !== 'expected' ) {
		l.el.style.stroke = target.color;
	}
}

for ( const n of nodes ) {
	const g = make( 'g', { class: `node ${ n.type }${ n.finale ? ' finale' : '' }`, tabindex: '0', role: 'button' }, nodeLayer );
	g.setAttribute( 'aria-label', n.type === 'universe' ? `${ n.name }, universe` : `${ n.name }${ n.note ? `, ${ n.note }` : '' }` );
	make( 'circle', { class: 'halo', r: n.r * ( n.type === 'universe' ? 2.2 : 2.6 ), fill: n.color, filter: 'url(#glow)' }, g );
	make( 'circle', { class: 'core', r: n.r, fill: n.type === 'universe' ? `color-mix(in srgb, ${ n.color } 35%, #0b0914)` : n.color }, g );
	if ( n.type === 'universe' ) {
		make( 'circle', { r: n.r * 0.35, fill: n.color }, g );
	}
	const t = make( 'text', n.type === 'universe' ? { 'text-anchor': 'middle', dy: n.r + 18 } : { dx: 10, dy: 4 }, g );
	t.textContent = label( n );
	n.el = g;
}

// ---------------------------------------------------------------- layout

let W = 0;
let H = 0;
const doomsday = byId.get( 'doomsday' );
const sacred = byId.get( 'sacred' );

const sim = forceSimulation( nodes )
	.force(
		'link',
		forceLink( links )
			.id( ( d ) => d.id )
			.distance( ( l ) => ( l.kind === 'home' ? 52 : l.kind === 'expected' ? 190 : 160 ) )
			.strength( ( l ) => ( l.kind === 'home' ? 0.9 : 0.12 ) )
	)
	.force( 'charge', forceManyBody().strength( ( d ) => ( d.type === 'universe' ? -1000 : -110 ) ) )
	.force( 'collide', forceCollide( ( d ) => d.r + ( d.type === 'universe' ? 34 : 16 ) ) )
	.force( 'x', forceX( () => W / 2 ).strength( 0.07 ) )
	.force( 'y', forceY( () => H / 2 ).strength( 0.1 ) )
	.on( 'tick', render );

function resize() {
	W = window.innerWidth;
	H = window.innerHeight;
	svg.setAttribute( 'viewBox', `0 0 ${ W } ${ H }` );
	// d3 caches force targets, so re-set them whenever the size changes.
	sim.force( 'x' ).x( W / 2 );
	sim.force( 'y' ).y( H * 0.5 );
	// Doomsday anchors the map; the main timeline sits just above it.
	doomsday.fx = W / 2;
	doomsday.fy = H * ( W < 700 ? 0.6 : 0.56 );
	if ( sacred.x === undefined ) {
		sacred.x = W / 2;
		sacred.y = H * 0.35;
	}
	sim.alpha( 0.6 ).restart();
}
window.addEventListener( 'resize', resize );
resize();

if ( reducedMotion ) {
	sim.stop();
	for ( let i = 0; i < 300; i++ ) {
		sim.tick();
	}
	render();
}

function curve( a, b, bend ) {
	const mx = ( a.x + b.x ) / 2;
	const my = ( a.y + b.y ) / 2;
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	return `M ${ a.x } ${ a.y } Q ${ mx - dy * bend } ${ my + dx * bend } ${ b.x } ${ b.y }`;
}

function render() {
	const pad = 30;
	for ( const n of nodes ) {
		n.x = Math.max( pad, Math.min( W - pad, n.x ) );
		n.y = Math.max( pad + 90, Math.min( H - pad - 20, n.y ) );
		n.el.setAttribute( 'transform', `translate(${ n.x.toFixed( 1 ) },${ n.y.toFixed( 1 ) })` );
	}
	for ( const l of links ) {
		const a = l.source;
		const b = l.target;
		l.el.setAttribute( 'd', l.kind === 'home' ? `M ${ a.x } ${ a.y } L ${ b.x } ${ b.y }` : curve( a, b, 0.18 ) );
	}
}

// ---------------------------------------------------------------- selection

const $ = ( id ) => document.getElementById( id );
let selected = null;

function neighbors( n ) {
	return links.filter( ( l ) => l.source === n || l.target === n );
}

function select( n ) {
	selected = n;
	for ( const x of nodes ) {
		x.el.classList.remove( 'lit', 'selected' );
	}
	for ( const l of links ) {
		l.el.classList.remove( 'lit' );
	}

	if ( ! n ) {
		svg.classList.remove( 'focus' );
		panel.hidden = true;
		return;
	}

	svg.classList.add( 'focus' );
	n.el.classList.add( 'lit', 'selected' );
	const rel = neighbors( n );
	for ( const l of rel ) {
		l.el.classList.add( 'lit' );
		l.source.el.classList.add( 'lit' );
		l.target.el.classList.add( 'lit' );
	}

	panel.style.setProperty( '--sel', n.color );
	$( 'panel-title' ).textContent = n.name;
	const list = $( 'panel-list' );
	list.replaceChildren();

	const KIND_LABEL =
		n.type === 'universe'
			? { home: 'From here', visit: 'Crossed in', expected: 'Arriving' }
			: { home: 'Home', visit: 'Crossed into', expected: 'Heading to' };

	if ( n.type === 'universe' ) {
		$( 'panel-sub' ).textContent = n.sub;
		$( 'panel-desc' ).textContent = n.desc;
	} else {
		$( 'panel-sub' ).textContent = n.note || 'Character';
		const home = rel.find( ( l ) => l.kind === 'home' );
		const went = rel.filter( ( l ) => l.kind !== 'home' ).map( ( l ) => l.target.name );
		$( 'panel-desc' ).textContent =
			( home ? `From the ${ home.target.name }.` : 'Origin unknown.' ) +
			( went.length ? ` Crossed paths with the ${ went.join( ', the ' ) }.` : ' Has not left home — yet.' );
	}

	for ( const l of rel ) {
		const other = l.source === n ? l.target : l.source;
		const li = document.createElement( 'li' );
		li.style.setProperty( '--c', other.color );
		const name = document.createElement( 'span' );
		name.textContent = other.type === 'character' && other.note ? `${ other.name } · ${ other.note }` : other.name;
		const tag = document.createElement( 'small' );
		tag.textContent = KIND_LABEL[ l.kind ];
		li.append( name, tag );
		li.addEventListener( 'click', () => select( other ) );
		list.append( li );
	}

	panel.hidden = false;
}

$( 'close' ).addEventListener( 'click', () => select( null ) );
window.addEventListener( 'keydown', ( e ) => {
	if ( e.key === 'Escape' ) {
		select( null );
	}
} );

// ---------------------------------------------------------------- drag + click

let drag = null;

svg.addEventListener( 'pointerdown', ( e ) => {
	const g = e.target.closest( '.node' );
	if ( ! g ) {
		select( null );
		return;
	}
	const n = nodes.find( ( x ) => x.el === g );
	drag = { n, x: e.clientX, y: e.clientY, moved: false, wasFixed: n.fx !== undefined && n.fx !== null };
	svg.setPointerCapture( e.pointerId );
} );

svg.addEventListener( 'pointermove', ( e ) => {
	if ( ! drag ) {
		return;
	}
	if ( ! drag.moved && Math.hypot( e.clientX - drag.x, e.clientY - drag.y ) > 4 ) {
		drag.moved = true;
		sim.alphaTarget( 0.25 ).restart();
	}
	if ( drag.moved ) {
		drag.n.fx = e.clientX;
		drag.n.fy = e.clientY;
	}
} );

svg.addEventListener( 'pointerup', () => {
	if ( ! drag ) {
		return;
	}
	if ( drag.moved ) {
		sim.alphaTarget( 0 );
		if ( ! drag.n.finale ) {
			drag.n.fx = null;
			drag.n.fy = null;
		}
	} else {
		select( selected === drag.n ? null : drag.n );
	}
	drag = null;
} );

nodeLayer.addEventListener( 'keydown', ( e ) => {
	if ( e.key === 'Enter' || e.key === ' ' ) {
		const n = nodes.find( ( x ) => x.el === e.target );
		if ( n ) {
			e.preventDefault();
			select( n );
		}
	}
} );
