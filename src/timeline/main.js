import { ERAS, TIMELINE, FINALE } from './data.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const THREAD_COLORS = [ '#29c6d8', '#ff4fa3', '#3ddc84', '#ffb547', '#a874ff' ];
const BRANCH_COLORS = { 'Earth-10005': '#ff4f4f', 'Earth-828': '#4fa3ff' };

const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
const timeline = document.getElementById( 'timeline' );
const spine = document.getElementById( 'spine' );
const finale = document.getElementById( 'finale' );
const progressFill = document.getElementById( 'progress' );

// ---------------------------------------------------------------- render

function el( tag, className, text ) {
	const node = document.createElement( tag );
	if ( className ) {
		node.className = className;
	}
	if ( text !== undefined ) {
		node.textContent = text;
	}
	return node;
}

let currentEra = null;
let side = 0;

for ( const item of TIMELINE ) {
	if ( item.era !== currentEra ) {
		currentEra = item.era;
		const chapter = el( 'section', 'chapter' );
		chapter.dataset.era = item.era;
		chapter.append( el( 'p', 'eyebrow', 'Chapter' ) );
		chapter.append( el( 'br' ) );
		chapter.append( el( 'h2', '', ERAS[ item.era ].name ) );
		chapter.append( el( 'br' ) );
		chapter.append( el( 'p', 'span', ERAS[ item.era ].span ) );
		timeline.append( chapter );
	}

	const entry = el( 'article', `entry ${ side++ % 2 ? 'right' : 'left' }` );
	entry.dataset.era = item.era;
	if ( item.split ) {
		entry.classList.add( 'split' );
	}
	if ( item.branch ) {
		entry.classList.add( 'branch' );
		entry.style.setProperty( '--branch', BRANCH_COLORS[ item.branch ] || '#29c6d8' );
	}

	const ghost = el( 'div', 'ghost-year', ( item.when.match( /\d{4}/ ) || [ '' ] )[ 0 ] );
	ghost.setAttribute( 'aria-hidden', 'true' );

	const card = el( 'div', 'card' );
	const meta = el( 'div', 'meta' );
	meta.append( el( 'span', 'when', item.when ) );
	meta.append( el( 'span', '', `${ item.kind } · ${ item.year }` ) );
	card.append( meta, el( 'h3', '', item.title ), el( 'p', '', item.blurb ) );
	if ( item.split ) {
		card.append( el( 'span', 'tag', 'The timeline splits' ) );
	} else if ( item.branch ) {
		card.append( el( 'span', 'tag', `Another universe · ${ item.branch }` ) );
	}

	entry.append( ghost, el( 'div', 'dot' ), card );
	timeline.append( entry );
}

document.getElementById( 'finale-title' ).textContent = FINALE.title;
document.getElementById( 'finale-blurb' ).textContent = FINALE.blurb;

const daysLeft = Math.ceil( ( FINALE.release - Date.now() ) / 864e5 );
document.getElementById( 'finale-count' ).textContent =
	daysLeft > 0 ? `${ daysLeft } ${ daysLeft === 1 ? 'day' : 'days' } away` : 'Now in theaters';

// ---------------------------------------------------------------- reveal

const entries = [ ...timeline.querySelectorAll( '.entry' ) ];

if ( reducedMotion || ! ( 'IntersectionObserver' in window ) ) {
	entries.forEach( ( e ) => e.classList.add( 'in' ) );
} else {
	const io = new IntersectionObserver(
		( list ) => {
			for ( const e of list ) {
				if ( e.isIntersecting ) {
					e.target.classList.add( 'in' );
					io.unobserve( e.target );
				}
			}
		},
		{ rootMargin: '0px 0px -18% 0px', threshold: 0.25 }
	);
	entries.forEach( ( e ) => io.observe( e ) );
}

// ---------------------------------------------------------------- spine

let paths = []; // { node, top, bottom } in page coordinates

function svgPath( d, className, color ) {
	const p = document.createElementNS( SVG_NS, 'path' );
	p.setAttribute( 'd', d );
	p.setAttribute( 'class', className );
	p.setAttribute( 'pathLength', '1' );
	if ( color ) {
		p.style.stroke = color;
	}
	spine.append( p );
	return p;
}

const smooth = ( t ) => t * t * ( 3 - 2 * t );

function buildSpine() {
	spine.replaceChildren();
	paths = [];

	const box = timeline.getBoundingClientRect();
	const pageTop = box.top + window.scrollY;
	const width = box.width;
	const height = timeline.offsetHeight;
	spine.setAttribute( 'viewBox', `0 0 ${ width } ${ height }` );

	const dots = entries.map( ( e ) => {
		const r = e.querySelector( '.dot' ).getBoundingClientRect();
		return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
	} );
	if ( ! dots.length ) {
		return;
	}

	const x0 = dots[ 0 ].x;
	const yFirst = dots[ 0 ].y;
	const yLast = dots[ dots.length - 1 ].y;
	const endX = width / 2;
	const endY = height;

	// Base line: straight down the spine, then bends to the convergence point.
	const baseX = ( y ) => ( y <= yLast ? x0 : x0 + ( endX - x0 ) * smooth( ( y - yLast ) / ( endY - yLast ) ) );

	const mainD = `M ${ x0 } ${ yFirst } L ${ x0 } ${ yLast } C ${ x0 } ${ yLast + ( endY - yLast ) * 0.6 }, ${ endX } ${ endY - ( endY - yLast ) * 0.4 }, ${ endX } ${ endY }`;
	svgPath( mainD, 'ghost' );
	paths.push( { node: svgPath( mainD, 'main' ), top: pageTop + yFirst, bottom: pageTop + endY } );

	// Multiverse threads fan out from the split and pull back together at the end.
	const splitIndex = TIMELINE.findIndex( ( t ) => t.split );
	if ( splitIndex < 0 ) {
		return;
	}
	const ySplit = dots[ splitIndex ].y;
	const narrow = width < 760;
	const span = endY - ySplit;

	THREAD_COLORS.forEach( ( color, k ) => {
		const dir = narrow ? 1 : k % 2 ? 1 : -1;
		const amp = narrow ? 5 + k * 2.5 : 34 + k * 24;
		const freq = 180 + k * 55;
		const phase = k * 1.3;
		let d = '';
		for ( let y = ySplit; y <= endY; y += 14 ) {
			const t = ( y - ySplit ) / span;
			const env = Math.sin( Math.PI * Math.min( 1, t ) );
			const wobble = Math.sin( phase + ( y - ySplit ) / freq ) * 0.35 + 0.65;
			const x = baseX( y ) + dir * amp * env * wobble;
			d += `${ d ? 'L' : 'M' } ${ x.toFixed( 1 ) } ${ y.toFixed( 1 ) } `;
		}
		d += `L ${ endX } ${ endY }`;
		paths.push( { node: svgPath( d, 'thread', color ), top: pageTop + ySplit, bottom: pageTop + endY } );
	} );
}

// ---------------------------------------------------------------- scroll

const eraMarkers = [ ...document.querySelectorAll( '[data-era].chapter' ), finale ];

function onScroll() {
	const vh = window.innerHeight;
	const sy = window.scrollY;
	const docH = document.documentElement.scrollHeight - vh;
	progressFill.style.width = `${ docH > 0 ? ( sy / docH ) * 100 : 0 }%`;

	// Draw each path up to the reading line.
	const line = sy + vh * 0.6;
	for ( const p of paths ) {
		const t = Math.min( 1, Math.max( 0, ( line - p.top ) / ( p.bottom - p.top ) ) );
		p.node.style.strokeDasharray = '1';
		p.node.style.strokeDashoffset = String( 1 - t );
	}

	// Era theme follows whichever chapter is above the middle of the screen.
	let era = 'origin';
	for ( const m of eraMarkers ) {
		if ( m.getBoundingClientRect().top < vh * 0.5 ) {
			era = m.dataset.era;
		}
	}
	if ( document.body.dataset.era !== era ) {
		document.body.dataset.era = era;
	}

	if ( ! reducedMotion ) {
		for ( const e of entries ) {
			const r = e.getBoundingClientRect();
			if ( r.bottom < -200 || r.top > vh + 200 ) {
				continue;
			}
			const offset = ( r.top + r.height / 2 - vh / 2 ) * 0.3;
			e.firstChild.style.transform = `translateY(calc(-50% + ${ offset.toFixed( 1 ) }px))`;
		}
	}
}

let ticking = false;
function requestTick() {
	if ( ! ticking ) {
		ticking = true;
		requestAnimationFrame( () => {
			ticking = false;
			onScroll();
		} );
	}
}

function layout() {
	buildSpine();
	onScroll();
}

window.addEventListener( 'scroll', requestTick, { passive: true } );
window.addEventListener( 'resize', () => requestAnimationFrame( layout ) );
document.fonts.ready.then( layout );
layout();
