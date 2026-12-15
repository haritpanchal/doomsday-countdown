import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildMask } from './mask.js';
import vertexShader from './particles.vert?raw';
import fragmentShader from './particles.frag?raw';

// ---------------------------------------------------------------- timing

// Local midnight on release day.
const RELEASE = new Date( 2026, 11, 18, 0, 0, 0 );
const WINDOW_DAYS = 100;
const START = new Date( RELEASE.getTime() - WINDOW_DAYS * 864e5 );

const params = new URLSearchParams( location.search );
const previewParam = params.get( 'p' );

function realProgress( now = Date.now() ) {
	if ( previewParam !== null ) {
		const p = parseFloat( previewParam );
		return Number.isFinite( p ) ? THREE.MathUtils.clamp( p, 0, 1 ) : 0;
	}
	return THREE.MathUtils.clamp( ( now - START ) / ( RELEASE - START ), 0, 1 );
}

const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

// ---------------------------------------------------------------- scene

const canvas = document.getElementById( 'scene' );
const renderer = new THREE.WebGLRenderer( { canvas, antialias: false, powerPreference: 'high-performance' } );
renderer.setClearColor( 0x050806, 1 );

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 40, 1, 0.1, 100 );

const isSmall = Math.min( window.innerWidth, window.innerHeight ) < 700;
const COUNT = isSmall ? 28000 : 65000;
const data = buildMask( COUNT );

const geometry = new THREE.BufferGeometry();
geometry.setAttribute( 'position', new THREE.BufferAttribute( data.target, 3 ) );
geometry.setAttribute( 'aScatter', new THREE.BufferAttribute( data.scatter, 3 ) );
geometry.setAttribute( 'aThreshold', new THREE.BufferAttribute( data.threshold, 1 ) );
geometry.setAttribute( 'aKind', new THREE.BufferAttribute( data.kind, 1 ) );
geometry.setAttribute( 'aSeed', new THREE.BufferAttribute( data.seed, 1 ) );

const uniforms = {
	uProgress: { value: 0 },
	uTime: { value: 0 },
	uPulse: { value: 0 },
	uPixelRatio: { value: 1 },
	uSize: { value: isSmall ? 34 : 28 },
};

const material = new THREE.ShaderMaterial( {
	vertexShader,
	fragmentShader,
	uniforms,
	transparent: true,
	depthWrite: false,
	blending: THREE.AdditiveBlending,
} );

const points = new THREE.Points( geometry, material );
points.frustumCulled = false;

const rig = new THREE.Group();
rig.add( points );
scene.add( rig );

// ---------------------------------------------------------------- post

const composer = new EffectComposer( renderer );
composer.addPass( new RenderPass( scene, camera ) );
const bloom = new UnrealBloomPass( new THREE.Vector2( 1, 1 ), 0.75, 0.5, 0.35 );
composer.addPass( bloom );
composer.addPass( new OutputPass() );

function resize() {
	const w = window.innerWidth;
	const h = window.innerHeight;
	const dpr = Math.min( window.devicePixelRatio, 2 );
	renderer.setPixelRatio( dpr );
	renderer.setSize( w, h, false );
	composer.setPixelRatio( dpr );
	composer.setSize( w, h );
	uniforms.uPixelRatio.value = dpr;

	camera.aspect = w / h;
	// Keep the whole figure in frame on narrow portrait screens.
	camera.position.set( 0, 0, camera.aspect < 0.8 ? 12 : 9.5 );
	camera.updateProjectionMatrix();
	rig.position.y = camera.aspect < 0.8 ? 1.6 : 1.25;
}
window.addEventListener( 'resize', resize );
resize();

// ---------------------------------------------------------------- input

const pointer = new THREE.Vector2();
window.addEventListener( 'pointermove', ( e ) => {
	pointer.x = ( e.clientX / window.innerWidth ) * 2 - 1;
	pointer.y = ( e.clientY / window.innerHeight ) * 2 - 1;
} );
window.addEventListener( 'pointerdown', ( e ) => {
	if ( e.target.closest( 'button' ) ) {
		return;
	}
	uniforms.uPulse.value = 1;
} );

// ---------------------------------------------------------------- UI

const $ = ( id ) => document.getElementById( id );
const pad = ( n ) => String( n ).padStart( 2, '0' );
const ui = {
	d: $( 'd' ),
	h: $( 'h' ),
	m: $( 'm' ),
	s: $( 's' ),
	countdown: $( 'countdown' ),
	arrived: $( 'arrived' ),
	pct: $( 'pct' ),
	fill: $( 'fill' ),
	share: $( 'share' ),
};

let lastDays = 0;
let lastPct = 0;

function tick() {
	const now = Date.now();
	const left = Math.max( 0, RELEASE - now );
	const pct = Math.round( realProgress( now ) * 100 );

	if ( left === 0 ) {
		ui.countdown.hidden = true;
		ui.arrived.hidden = false;
	} else {
		const sec = Math.floor( left / 1000 );
		lastDays = Math.floor( sec / 86400 );
		ui.d.textContent = pad( lastDays );
		ui.h.textContent = pad( Math.floor( ( sec % 86400 ) / 3600 ) );
		ui.m.textContent = pad( Math.floor( ( sec % 3600 ) / 60 ) );
		ui.s.textContent = pad( sec % 60 );
	}

	lastPct = pct;
	ui.pct.textContent = `${ pct }%`;
	ui.fill.style.width = `${ pct }%`;
}
tick();
setInterval( tick, 1000 );

ui.share.addEventListener( 'click', async () => {
	const text =
		lastDays > 0
			? `${ lastDays } days until Doomsday. The mask is ${ lastPct }% forged.`
			: 'Doomsday has arrived. The mask is complete.';
	const url = location.origin + location.pathname;
	try {
		if ( navigator.share ) {
			await navigator.share( { title: 'Doomsday Countdown', text, url } );
			return;
		}
		await navigator.clipboard.writeText( `${ text } ${ url }` );
		ui.share.textContent = 'Copied';
		setTimeout( () => ( ui.share.textContent = 'Share' ), 1800 );
	} catch {
		// User cancelled the share sheet, or clipboard is blocked.
	}
} );

// ---------------------------------------------------------------- loop

const clock = new THREE.Clock();
const INTRO_DELAY = 0.4;
const INTRO_LENGTH = 5.5;
const easeInOut = ( t ) => ( t < 0.5 ? 4 * t * t * t : 1 - Math.pow( -2 * t + 2, 3 ) / 2 );

function frame() {
	const dt = Math.min( clock.getDelta(), 0.05 );
	const t = clock.elapsedTime;
	uniforms.uTime.value = t;

	// Intro: assemble from nothing up to today's real progress.
	const goal = realProgress();
	const intro = reducedMotion ? 1 : THREE.MathUtils.clamp( ( t - INTRO_DELAY ) / INTRO_LENGTH, 0, 1 );
	uniforms.uProgress.value = goal * easeInOut( intro );

	uniforms.uPulse.value *= 0.94;

	// Slow sway plus pointer parallax.
	const swayY = reducedMotion ? 0 : Math.sin( t * 0.18 ) * 0.12;
	rig.rotation.y += ( pointer.x * 0.45 + swayY - rig.rotation.y ) * 0.04;
	rig.rotation.x += ( pointer.y * 0.18 - rig.rotation.x ) * 0.04;

	composer.render( dt );
	requestAnimationFrame( frame );
}
requestAnimationFrame( frame );
