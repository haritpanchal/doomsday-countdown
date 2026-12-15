import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OBJECTS, OVERVIEW } from './lore.js';

const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
const GREEN = 0x3ddc84;
const GOLD = 0xd9a441;

// ---------------------------------------------------------------- renderer

const canvas = document.getElementById( 'scene' );
const renderer = new THREE.WebGLRenderer( { canvas, antialias: true } );
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color( 0x050806 );
scene.fog = new THREE.FogExp2( 0x050806, 0.04 );

const camera = new THREE.PerspectiveCamera( 50, 1, 0.1, 80 );

// ---------------------------------------------------------------- textures

function canvasTexture( w, h, draw, repeat ) {
	const c = document.createElement( 'canvas' );
	c.width = w;
	c.height = h;
	draw( c.getContext( '2d' ), w, h );
	const t = new THREE.CanvasTexture( c );
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	if ( repeat ) {
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.repeat.set( repeat[ 0 ], repeat[ 1 ] );
	}
	return t;
}

const stone = canvasTexture(
	512,
	512,
	( g, w, h ) => {
		g.fillStyle = '#2a2d2b';
		g.fillRect( 0, 0, w, h );
		for ( let i = 0; i < 9000; i++ ) {
			const v = 30 + Math.random() * 30;
			g.fillStyle = `rgba(${ v },${ v + 3 },${ v },0.5)`;
			g.fillRect( Math.random() * w, Math.random() * h, 2, 2 );
		}
		g.strokeStyle = '#121413';
		g.lineWidth = 6;
		for ( let y = 0; y <= h; y += 128 ) {
			g.beginPath();
			g.moveTo( 0, y );
			g.lineTo( w, y );
			g.stroke();
			const off = ( y / 128 ) % 2 ? 128 : 0;
			for ( let x = off; x <= w; x += 256 ) {
				g.beginPath();
				g.moveTo( x, y );
				g.lineTo( x, y + 128 );
				g.stroke();
			}
		}
	},
	[ 6, 12 ]
);

const wallTex = stone.clone();
wallTex.repeat.set( 12, 4 );
wallTex.needsUpdate = true;

const banner = canvasTexture( 256, 640, ( g, w, h ) => {
	g.fillStyle = '#0d4a2a';
	g.fillRect( 0, 0, w, h );
	g.strokeStyle = '#d9a441';
	g.lineWidth = 10;
	g.strokeRect( 14, 14, w - 28, h - 80 );
	// Swallowtail cut at the bottom.
	g.fillStyle = '#000';
	g.beginPath();
	g.moveTo( 0, h );
	g.lineTo( w / 2, h - 70 );
	g.lineTo( w, h );
	g.fill();
	// Crest: ring + crown.
	g.lineWidth = 8;
	g.beginPath();
	g.arc( w / 2, 230, 70, 0, Math.PI * 2 );
	g.stroke();
	g.fillStyle = '#d9a441';
	g.beginPath();
	g.moveTo( w / 2 - 44, 260 );
	g.lineTo( w / 2 - 44, 200 );
	g.lineTo( w / 2 - 22, 232 );
	g.lineTo( w / 2, 186 );
	g.lineTo( w / 2 + 22, 232 );
	g.lineTo( w / 2 + 44, 200 );
	g.lineTo( w / 2 + 44, 260 );
	g.fill();
	g.font = 'bold 40px serif';
	g.textAlign = 'center';
	g.fillText( 'L', w / 2, 400 );
} );

const mapTex = canvasTexture( 768, 512, ( g, w, h ) => {
	g.fillStyle = '#c9b48a';
	g.fillRect( 0, 0, w, h );
	for ( let i = 0; i < 4000; i++ ) {
		g.fillStyle = `rgba(90,60,30,${ Math.random() * 0.08 })`;
		g.fillRect( Math.random() * w, Math.random() * h, 3, 3 );
	}
	g.strokeStyle = '#5a3d1e';
	g.lineWidth = 6;
	g.strokeRect( 16, 16, w - 32, h - 32 );
	// Border of Latveria.
	g.setLineDash( [ 12, 8 ] );
	g.lineWidth = 3;
	g.beginPath();
	g.moveTo( 200, 90 );
	g.bezierCurveTo( 380, 50, 560, 120, 600, 220 );
	g.bezierCurveTo( 640, 330, 520, 440, 360, 420 );
	g.bezierCurveTo( 220, 400, 140, 300, 160, 200 );
	g.closePath();
	g.stroke();
	g.setLineDash( [] );
	// Mountains.
	g.fillStyle = '#6b5233';
	for ( let i = 0; i < 14; i++ ) {
		const x = 230 + Math.random() * 320;
		const y = 120 + Math.random() * 80;
		g.beginPath();
		g.moveTo( x - 16, y + 14 );
		g.lineTo( x, y - 14 );
		g.lineTo( x + 16, y + 14 );
		g.fill();
	}
	// River.
	g.strokeStyle = '#3d6d7a';
	g.lineWidth = 4;
	g.beginPath();
	g.moveTo( 100, 380 );
	g.bezierCurveTo( 260, 300, 380, 360, 470, 280 );
	g.bezierCurveTo( 540, 220, 640, 260, 720, 200 );
	g.stroke();
	// Capital.
	g.fillStyle = '#0d4a2a';
	g.beginPath();
	g.arc( 400, 300, 12, 0, Math.PI * 2 );
	g.fill();
	g.fillStyle = '#2a1a0c';
	g.font = 'bold 26px serif';
	g.fillText( 'Doomstadt', 420, 308 );
	g.font = 'bold 48px serif';
	g.textAlign = 'center';
	g.fillText( 'LATVERIA', 390, 380 );
	g.font = 'italic 22px serif';
	g.fillText( 'Symkaria', 680, 440 );
	g.fillText( 'Transia', 110, 120 );
} );

const bookTex = canvasTexture( 512, 320, ( g, w, h ) => {
	g.fillStyle = '#d8c9a3';
	g.fillRect( 0, 0, w, h );
	g.fillStyle = 'rgba(0,0,0,0.25)';
	g.fillRect( w / 2 - 3, 0, 6, h );
	g.strokeStyle = '#3ddc84';
	g.shadowColor = '#3ddc84';
	g.shadowBlur = 8;
	g.lineWidth = 2.5;
	// Rune-like glyphs.
	for ( let page = 0; page < 2; page++ ) {
		for ( let row = 0; row < 7; row++ ) {
			for ( let col = 0; col < 7; col++ ) {
				const x = 30 + page * 256 + col * 30;
				const y = 36 + row * 38;
				g.beginPath();
				g.moveTo( x, y );
				for ( let k = 0; k < 3; k++ ) {
					g.lineTo( x + Math.random() * 18, y + Math.random() * 22 - 4 );
				}
				g.stroke();
			}
		}
	}
} );

const portraitTex = canvasTexture( 400, 500, ( g, w, h ) => {
	const grad = g.createLinearGradient( 0, 0, 0, h );
	grad.addColorStop( 0, '#5c564a' );
	grad.addColorStop( 1, '#2b2822' );
	g.fillStyle = grad;
	g.fillRect( 0, 0, w, h );
	g.fillStyle = '#16140f';
	// Two silhouettes, head and shoulders.
	for ( const cx of [ 130, 275 ] ) {
		g.beginPath();
		g.arc( cx, 210, 52, 0, Math.PI * 2 );
		g.fill();
		g.beginPath();
		g.ellipse( cx, 400, 95, 120, 0, Math.PI, 0 );
		g.fill();
	}
	// One face violently scratched out.
	g.strokeStyle = '#a3241f';
	g.lineWidth = 7;
	for ( let i = 0; i < 9; i++ ) {
		g.beginPath();
		g.moveTo( 210 + Math.random() * 30, 130 + Math.random() * 40 );
		g.lineTo( 330 + Math.random() * 30, 300 + Math.random() * 60 );
		g.stroke();
	}
	g.fillStyle = 'rgba(255,240,200,0.6)';
	g.font = 'italic 20px serif';
	g.fillText( 'Empire State Univ.', 120, 480 );
} );

// ---------------------------------------------------------------- materials

const metal = ( color = 0x5d6468, rough = 0.35 ) => new THREE.MeshStandardMaterial( { color, metalness: 0.9, roughness: rough } );
const cloth = ( color = 0x0d4a2a ) => new THREE.MeshStandardMaterial( { color, roughness: 0.85, side: THREE.DoubleSide } );
const darkStone = ( color = 0x3a3d3b ) => new THREE.MeshStandardMaterial( { color, roughness: 0.9, map: stone } );
const glowMat = ( color, intensity = 3 ) => new THREE.MeshStandardMaterial( { color, emissive: color, emissiveIntensity: intensity } );

function mesh( geo, mat, x = 0, y = 0, z = 0, parent = scene ) {
	const m = new THREE.Mesh( geo, mat );
	m.position.set( x, y, z );
	parent.add( m );
	return m;
}

// ---------------------------------------------------------------- hall

const floor = mesh( new THREE.PlaneGeometry( 14, 30 ), new THREE.MeshStandardMaterial( { map: stone, color: 0x5a5f5c, roughness: 0.55, metalness: 0.2 } ), 0, 0, -3 );
floor.rotation.x = -Math.PI / 2;

// Green carpet up the center aisle.
const carpet = mesh( new THREE.PlaneGeometry( 2.2, 19 ), cloth( 0x0b3d22 ), 0, 0.01, -0.5 );
carpet.rotation.x = -Math.PI / 2;
for ( const side of [ -1, 1 ] ) {
	const trim = mesh( new THREE.PlaneGeometry( 0.08, 19 ), glowMat( GOLD, 0.3 ), side * 1.14, 0.015, -0.5 );
	trim.rotation.x = -Math.PI / 2;
}

const wallMat = new THREE.MeshStandardMaterial( { map: wallTex, color: 0x4a4f4c, roughness: 0.95 } );
for ( const side of [ -1, 1 ] ) {
	const wall = mesh( new THREE.PlaneGeometry( 30, 10 ), wallMat, side * 7, 5, -3 );
	wall.rotation.y = -side * Math.PI / 2;
}
mesh( new THREE.PlaneGeometry( 14, 10 ), wallMat, 0, 5, -14 );

// Pillars with banners between them.
for ( const z of [ 5, 1, -3, -7, -11 ] ) {
	for ( const side of [ -1, 1 ] ) {
		const x = side * 5.6;
		mesh( new THREE.CylinderGeometry( 0.42, 0.48, 9, 16 ), darkStone(), x, 4.5, z );
		mesh( new THREE.BoxGeometry( 1.2, 0.35, 1.2 ), darkStone( 0x2e312f ), x, 0.17, z );
		mesh( new THREE.BoxGeometry( 1.1, 0.3, 1.1 ), darkStone( 0x2e312f ), x, 8.9, z );
		if ( z > -11 ) {
			const b = mesh( new THREE.PlaneGeometry( 1.3, 3.2 ), new THREE.MeshStandardMaterial( { map: banner, roughness: 0.9, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 } ), side * 6.95, 5.2, z - 2 );
			b.rotation.y = -side * Math.PI / 2;
		}
	}
}

// Giant banner behind the throne.
mesh( new THREE.PlaneGeometry( 3.2, 7 ), new THREE.MeshStandardMaterial( { map: banner, roughness: 0.9, transparent: true, alphaTest: 0.5 } ), 0, 5, -13.95 );

// ---------------------------------------------------------------- lights

scene.add( new THREE.HemisphereLight( 0x8fb39c, 0x0a0c0b, 0.9 ) );
scene.add( new THREE.AmbientLight( 0x1a241e, 0.6 ) );

const throneSpot = new THREE.SpotLight( 0x9fffc8, 120, 25, Math.PI / 7, 0.6, 1.6 );
throneSpot.position.set( 0, 9, -6 );
throneSpot.target.position.set( 0, 1, -11.5 );
scene.add( throneSpot, throneSpot.target );

const throneFill = new THREE.PointLight( GREEN, 10, 9, 1.6 );
throneFill.position.set( 0, 3, -8.5 );
scene.add( throneFill );

// Soft fill so the side objects read in the dark.
for ( const [ x, z ] of [ [ -3.4, -4.5 ], [ 3.4, -0.5 ], [ -3.4, 2.5 ], [ 3.4, -6 ] ] ) {
	const fill = new THREE.PointLight( 0xcfe8d8, 4, 6, 1.8 );
	fill.position.set( x, 3.5, z );
	scene.add( fill );
}

// ---------------------------------------------------------------- braziers

const braziers = [];
const FIRE_PER = 70;
const fireGeo = new THREE.BufferGeometry();
const firePos = new Float32Array( FIRE_PER * 6 * 3 );
const fireLife = new Float32Array( FIRE_PER * 6 );
fireGeo.setAttribute( 'position', new THREE.BufferAttribute( firePos, 3 ) );

[
	[ -2.6, -9.3, GREEN ],
	[ 2.6, -9.3, GREEN ],
	[ -4.6, 2.8, 0xff8a3a ],
	[ 4.6, 2.8, 0xff8a3a ],
	[ -4.6, -4.2, 0xff8a3a ],
	[ 4.6, -4.2, 0xff8a3a ],
].forEach( ( [ x, z, color ], i ) => {
	mesh( new THREE.CylinderGeometry( 0.1, 0.18, 1.2, 10 ), metal( 0x2b2e2f ), x, 0.6, z );
	mesh( new THREE.CylinderGeometry( 0.42, 0.22, 0.32, 16 ), metal( 0x3b3f40 ), x, 1.32, z );
	mesh( new THREE.SphereGeometry( 0.2, 12, 8 ), glowMat( color, 4 ), x, 1.48, z );
	const base = color === GREEN ? 14 : 7;
	const light = new THREE.PointLight( color, base, 11, 1.8 );
	light.position.set( x, 2, z );
	scene.add( light );
	braziers.push( { x, z, light, base, seed: i * 10 } );
	for ( let k = 0; k < FIRE_PER; k++ ) {
		fireLife[ i * FIRE_PER + k ] = Math.random();
	}
} );

// Fire uses vertex colors so green and orange flames share one draw call.
const fireCol = new Float32Array( firePos.length );
braziers.forEach( ( b, i ) => {
	const c = new THREE.Color( i < 2 ? GREEN : 0xffa04a );
	for ( let k = 0; k < FIRE_PER; k++ ) {
		fireCol.set( [ c.r, c.g, c.b ], ( i * FIRE_PER + k ) * 3 );
	}
} );
fireGeo.setAttribute( 'color', new THREE.BufferAttribute( fireCol, 3 ) );
const fire = new THREE.Points(
	fireGeo,
	new THREE.PointsMaterial( { size: 0.06, vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false } )
);
scene.add( fire );

// Dust motes drifting through the hall.
const DUST = 500;
const dustPos = new Float32Array( DUST * 3 );
for ( let i = 0; i < DUST; i++ ) {
	dustPos.set( [ ( Math.random() - 0.5 ) * 12, Math.random() * 7, -13 + Math.random() * 22 ], i * 3 );
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute( 'position', new THREE.BufferAttribute( dustPos, 3 ) );
const dust = new THREE.Points( dustGeo, new THREE.PointsMaterial( { size: 0.03, color: 0xbfe8cf, transparent: true, opacity: 0.5, depthWrite: false } ) );
scene.add( dust );

// ---------------------------------------------------------------- objects

const clickable = {};

function group( id, x, y, z ) {
	const g = new THREE.Group();
	g.position.set( x, y, z );
	g.userData.id = id;
	scene.add( g );
	clickable[ id ] = g;
	return g;
}

// Throne on a stepped dais.
{
	const g = group( 'throne', 0, 0, -11.4 );
	for ( let s = 0; s < 3; s++ ) {
		mesh( new THREE.BoxGeometry( 5.2 - s * 1.2, 0.3, 3.4 - s * 0.7 ), darkStone( 0x343836 ), 0, 0.15 + s * 0.3, 0.3 - s * 0.15, g );
	}
	const iron = metal( 0x2f3436, 0.4 );
	mesh( new THREE.BoxGeometry( 1.5, 0.35, 1.1 ), iron, 0, 1.25, 0, g ); // seat
	mesh( new THREE.BoxGeometry( 1.3, 0.12, 0.9 ), cloth(), 0, 1.47, 0.05, g ); // cushion
	mesh( new THREE.BoxGeometry( 1.7, 4.2, 0.3 ), iron, 0, 3.2, -0.5, g ); // back
	mesh( new THREE.BoxGeometry( 1.1, 3.2, 0.05 ), cloth(), 0, 3.0, -0.33, g ); // back panel
	for ( const side of [ -1, 1 ] ) {
		mesh( new THREE.BoxGeometry( 0.25, 0.9, 1.2 ), iron, side * 0.85, 1.6, 0, g ); // arms
		mesh( new THREE.SphereGeometry( 0.16, 12, 8 ), metal( GOLD, 0.3 ), side * 0.85, 2.12, 0.45, g );
		const spike = mesh( new THREE.ConeGeometry( 0.16, 0.9, 6 ), iron, side * 0.72, 5.7, -0.5, g );
		spike.rotation.z = side * -0.12;
	}
	mesh( new THREE.ConeGeometry( 0.22, 1.4, 6 ), iron, 0, 5.95, -0.5, g );
	mesh( new THREE.TorusGeometry( 0.42, 0.06, 8, 24 ), glowMat( GREEN, 2 ), 0, 4.6, -0.33, g );
}

// A suit of iron armor, hooded and cloaked.
function figure( parent, eyeColor, metalColor ) {
	const plate = metal( metalColor, 0.32 );
	const green = cloth();
	for ( const side of [ -1, 1 ] ) {
		mesh( new THREE.CylinderGeometry( 0.13, 0.11, 1.0, 10 ), plate, side * 0.17, 0.62, 0, parent );
		mesh( new THREE.SphereGeometry( 0.2, 12, 8 ), plate, side * 0.47, 1.86, 0, parent ); // pauldrons
		mesh( new THREE.CylinderGeometry( 0.09, 0.08, 0.9, 10 ), plate, side * 0.52, 1.35, 0.02, parent );
	}
	mesh( new THREE.CylinderGeometry( 0.4, 0.3, 0.95, 14 ), plate, 0, 1.55, 0, parent ); // torso
	mesh( new THREE.CylinderGeometry( 0.33, 0.33, 0.1, 14 ), metal( GOLD, 0.35 ), 0, 1.1, 0, parent ); // belt
	mesh( new THREE.SphereGeometry( 0.2, 16, 12 ), plate, 0, 2.2, 0, parent ); // head
	mesh( new THREE.BoxGeometry( 0.27, 0.32, 0.08 ), plate, 0, 2.18, 0.16, parent ); // face plate
	for ( const side of [ -1, 1 ] ) {
		mesh( new THREE.BoxGeometry( 0.08, 0.025, 0.02 ), glowMat( eyeColor, 6 ), side * 0.065, 2.25, 0.205, parent );
	}
	mesh( new THREE.BoxGeometry( 0.12, 0.05, 0.02 ), metal( 0x111111 ), 0, 2.08, 0.205, parent ); // mouth slot
	const hood = mesh( new THREE.SphereGeometry( 0.27, 16, 12, Math.PI * 0.75, Math.PI * 1.5 ), green, 0, 2.24, -0.03, parent );
	hood.rotation.y = Math.PI;
	const cloak = mesh( new THREE.CylinderGeometry( 0.5, 0.78, 1.75, 20, 1, true, Math.PI * 0.62, Math.PI * 1.76 ), green, 0, 1.08, -0.05, parent );
	cloak.rotation.y = Math.PI;
	for ( const side of [ -1, 1 ] ) {
		mesh( new THREE.CylinderGeometry( 0.07, 0.07, 0.03, 16 ), metal( GOLD, 0.3 ), side * 0.3, 1.95, 0.32, parent ).rotation.x = Math.PI / 2;
	}
}

{
	const g = group( 'armor', -3.4, 0, -6 );
	mesh( new THREE.CylinderGeometry( 0.6, 0.7, 0.12, 20 ), darkStone( 0x2e312f ), 0, 0.06, 0, g );
	figure( g, GREEN, 0x6c7377 );
	g.rotation.y = 0.5;
}

{
	const g = group( 'doombot', 4.6, 0, -11.4 );
	figure( g, 0xff3b3b, 0x4a5053 );
	g.rotation.y = -0.6;
}

// Map table.
{
	const g = group( 'map', 3.4, 0, -2 );
	const wood = new THREE.MeshStandardMaterial( { color: 0x3a2516, roughness: 0.7 } );
	mesh( new THREE.BoxGeometry( 2.4, 0.1, 1.6 ), wood, 0, 1, 0, g );
	for ( const [ x, z ] of [ [ -1, -0.65 ], [ 1, -0.65 ], [ -1, 0.65 ], [ 1, 0.65 ] ] ) {
		mesh( new THREE.BoxGeometry( 0.12, 1, 0.12 ), wood, x, 0.5, z, g );
	}
	const top = mesh( new THREE.PlaneGeometry( 2.2, 1.45 ), new THREE.MeshStandardMaterial( { map: mapTex, roughness: 0.9 } ), 0, 1.06, 0, g );
	top.rotation.x = -Math.PI / 2;
	// Brass markers.
	mesh( new THREE.ConeGeometry( 0.05, 0.16, 8 ), metal( GOLD, 0.3 ), 0.03, 1.14, 0.12, g );
	mesh( new THREE.CylinderGeometry( 0.03, 0.03, 0.4, 8 ), metal( GOLD, 0.3 ), -0.6, 1.25, -0.3, g );
	mesh( new THREE.SphereGeometry( 0.05, 8, 6 ), glowMat( GREEN, 3 ), -0.6, 1.47, -0.3, g );
}

// Lectern with a glowing spellbook.
{
	const g = group( 'book', -3.4, 0, 1 );
	const iron = metal( 0x2c3032 );
	mesh( new THREE.CylinderGeometry( 0.08, 0.25, 1.1, 10 ), iron, 0, 0.55, 0, g );
	const desk = mesh( new THREE.BoxGeometry( 0.8, 0.06, 0.6 ), iron, 0, 1.15, 0, g );
	desk.rotation.x = 0.35;
	const pages = mesh( new THREE.PlaneGeometry( 0.72, 0.45 ), new THREE.MeshStandardMaterial( { map: bookTex, emissive: 0x3ddc84, emissiveMap: bookTex, emissiveIntensity: 0.6, roughness: 0.9 } ), 0, 1.2, 0.01, g );
	pages.rotation.x = -Math.PI / 2 + 0.35;
	const glow = new THREE.PointLight( GREEN, 3, 3, 2 );
	glow.position.set( 0, 1.6, 0.2 );
	g.add( glow );
}

// Time platform: a disc with a spinning ring.
let platformRing;
{
	const g = group( 'platform', 3.6, 0, -7.5 );
	mesh( new THREE.CylinderGeometry( 1.2, 1.3, 0.25, 32 ), metal( 0x3a3f42, 0.3 ), 0, 0.12, 0, g );
	mesh( new THREE.CylinderGeometry( 1.0, 1.0, 0.02, 32 ), glowMat( 0x7dffc0, 1.2 ), 0, 0.26, 0, g );
	platformRing = mesh( new THREE.TorusGeometry( 1.15, 0.04, 8, 64 ), glowMat( GREEN, 4 ), 0, 1.4, 0, g );
	platformRing.rotation.x = Math.PI / 2;
	for ( let i = 0; i < 4; i++ ) {
		const a = ( i / 4 ) * Math.PI * 2 + Math.PI / 4;
		mesh( new THREE.BoxGeometry( 0.12, 2.6, 0.12 ), metal( 0x2a2e30 ), Math.cos( a ) * 1.25, 1.3, Math.sin( a ) * 1.25, g );
	}
	const glow = new THREE.PointLight( GREEN, 6, 5, 2 );
	glow.position.set( 0, 1, 0 );
	g.add( glow );
}

// Framed portrait on the left wall.
{
	const g = group( 'portrait', -6.88, 3, -2.5 );
	g.rotation.y = Math.PI / 2;
	mesh( new THREE.BoxGeometry( 1.5, 1.85, 0.08 ), metal( GOLD, 0.45 ), 0, 0, 0, g );
	mesh( new THREE.PlaneGeometry( 1.3, 1.62 ), new THREE.MeshStandardMaterial( { map: portraitTex, roughness: 0.8 } ), 0, 0, 0.045, g );
	const lamp = new THREE.SpotLight( 0xffe2b0, 18, 5, Math.PI / 6, 0.5, 2 );
	lamp.position.set( 0, 1.3, 1.2 );
	lamp.target.position.set( 0, 0, 0 );
	g.add( lamp, lamp.target );
}

// Remember each object's emissive state for the hover highlight.
for ( const g of Object.values( clickable ) ) {
	g.traverse( ( o ) => {
		if ( o.isMesh ) {
			o.material = o.material.clone();
			o.userData.baseEmissive = o.material.emissive.clone();
			o.userData.baseIntensity = o.material.emissiveIntensity;
		}
	} );
}

function highlight( g, on ) {
	g.traverse( ( o ) => {
		if ( ! o.isMesh ) {
			return;
		}
		if ( on ) {
			o.material.emissive.setHex( GREEN );
			o.material.emissiveIntensity = Math.max( o.userData.baseIntensity, 0.25 );
		} else {
			o.material.emissive.copy( o.userData.baseEmissive );
			o.material.emissiveIntensity = o.userData.baseIntensity;
		}
	} );
}

// ---------------------------------------------------------------- post

const composer = new EffectComposer( renderer );
composer.addPass( new RenderPass( scene, camera ) );
composer.addPass( new UnrealBloomPass( new THREE.Vector2( 1, 1 ), 0.7, 0.5, 0.75 ) );
composer.addPass( new OutputPass() );

function resize() {
	const w = window.innerWidth;
	const h = window.innerHeight;
	const dpr = Math.min( window.devicePixelRatio, 2 );
	renderer.setPixelRatio( dpr );
	renderer.setSize( w, h, false );
	composer.setPixelRatio( dpr );
	composer.setSize( w, h );
	camera.aspect = w / h;
	camera.fov = camera.aspect < 0.8 ? 68 : 50;
	camera.updateProjectionMatrix();
}
window.addEventListener( 'resize', resize );
resize();

// ---------------------------------------------------------------- camera

const camPos = new THREE.Vector3( 0, 4.5, 16 );
const camLook = new THREE.Vector3( ...OVERVIEW.look );
const fly = { fromPos: camPos.clone(), fromLook: camLook.clone(), toPos: new THREE.Vector3( ...OVERVIEW.pos ), toLook: new THREE.Vector3( ...OVERVIEW.look ), t: 0, dur: reducedMotion ? 0.01 : 3 };

function flyTo( view, dur = 1.6 ) {
	fly.fromPos.copy( camPos );
	fly.fromLook.copy( camLook );
	fly.toPos.set( ...view.pos );
	fly.toLook.set( ...view.look );
	fly.t = 0;
	fly.dur = reducedMotion ? 0.01 : dur;
}

const ease = ( t ) => ( t < 0.5 ? 4 * t * t * t : 1 - Math.pow( -2 * t + 2, 3 ) / 2 );

// ---------------------------------------------------------------- interaction

const $ = ( id ) => document.getElementById( id );
const ui = { card: $( 'card' ), kicker: $( 'kicker' ), title: $( 'title' ), text: $( 'text' ), tip: $( 'tip' ), found: $( 'found' ) };
const discovered = new Set();
let current = -1;
let hovered = null;

function open( index ) {
	current = ( index + OBJECTS.length ) % OBJECTS.length;
	const o = OBJECTS[ current ];
	discovered.add( o.id );
	ui.found.textContent = discovered.size;
	ui.kicker.textContent = o.kicker;
	ui.title.textContent = o.title;
	ui.text.textContent = o.text;
	ui.card.hidden = false;
	// Restart the entry animation.
	ui.card.style.animation = 'none';
	void ui.card.offsetWidth;
	ui.card.style.animation = '';
	flyTo( o.view );
}

function close() {
	current = -1;
	ui.card.hidden = true;
	flyTo( OVERVIEW, 1.4 );
}

$( 'prev' ).addEventListener( 'click', () => open( current - 1 ) );
$( 'next' ).addEventListener( 'click', () => open( current + 1 ) );
$( 'overview' ).addEventListener( 'click', close );
window.addEventListener( 'keydown', ( e ) => {
	if ( e.key === 'Escape' ) {
		close();
	} else if ( e.key === 'ArrowRight' ) {
		open( current + 1 );
	} else if ( e.key === 'ArrowLeft' ) {
		open( current < 0 ? OBJECTS.length - 1 : current - 1 );
	}
} );

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const pointer = new THREE.Vector2();
const targets = Object.values( clickable );

function pick( x, y ) {
	ndc.set( ( x / window.innerWidth ) * 2 - 1, -( y / window.innerHeight ) * 2 + 1 );
	raycaster.setFromCamera( ndc, camera );
	const hit = raycaster.intersectObjects( targets, true )[ 0 ];
	let o = hit ? hit.object : null;
	while ( o && ! o.userData.id ) {
		o = o.parent;
	}
	return o;
}

canvas.addEventListener( 'pointermove', ( e ) => {
	pointer.set( ( e.clientX / window.innerWidth ) * 2 - 1, ( e.clientY / window.innerHeight ) * 2 - 1 );
	if ( e.pointerType !== 'mouse' ) {
		return;
	}
	const g = pick( e.clientX, e.clientY );
	if ( g !== hovered ) {
		if ( hovered ) {
			highlight( hovered, false );
		}
		hovered = g;
		if ( g ) {
			highlight( g, true );
		}
		document.body.classList.toggle( 'hovering', !! g );
	}
	if ( g ) {
		ui.tip.hidden = false;
		ui.tip.textContent = OBJECTS.find( ( o ) => o.id === g.userData.id ).title;
		ui.tip.style.left = `${ e.clientX }px`;
		ui.tip.style.top = `${ e.clientY }px`;
	} else {
		ui.tip.hidden = true;
	}
} );

canvas.addEventListener( 'click', ( e ) => {
	const g = pick( e.clientX, e.clientY );
	if ( g ) {
		open( OBJECTS.findIndex( ( o ) => o.id === g.userData.id ) );
	} else if ( current >= 0 ) {
		close();
	}
} );

// ---------------------------------------------------------------- loop

const clock = new THREE.Clock();
const lookTmp = new THREE.Vector3();

function frame() {
	const dt = Math.min( clock.getDelta(), 0.05 );
	const t = clock.elapsedTime;

	// Camera flight plus gentle parallax.
	fly.t = Math.min( 1, fly.t + dt / fly.dur );
	const k = ease( fly.t );
	camPos.lerpVectors( fly.fromPos, fly.toPos, k );
	camLook.lerpVectors( fly.fromLook, fly.toLook, k );
	const sway = current < 0 ? 0.6 : 0.15;
	camera.position.set( camPos.x + pointer.x * sway, camPos.y - pointer.y * sway * 0.4, camPos.z );
	lookTmp.copy( camLook );
	camera.lookAt( lookTmp );

	// Flickering braziers and rising embers.
	braziers.forEach( ( b, i ) => {
		b.light.intensity = b.base * ( 0.8 + 0.2 * Math.sin( t * 9 + b.seed ) * Math.sin( t * 5.3 + b.seed * 2 ) + Math.random() * 0.08 );
		for ( let p = 0; p < FIRE_PER; p++ ) {
			const idx = i * FIRE_PER + p;
			fireLife[ idx ] += dt * ( 0.6 + ( p % 7 ) * 0.08 );
			if ( fireLife[ idx ] > 1 ) {
				fireLife[ idx ] = 0;
			}
			const life = fireLife[ idx ];
			const spread = 0.22 * ( 1 - life );
			firePos[ idx * 3 ] = b.x + Math.sin( p * 12.9 + t * 3 ) * spread;
			firePos[ idx * 3 + 1 ] = 1.5 + life * 1.1;
			firePos[ idx * 3 + 2 ] = b.z + Math.cos( p * 7.3 + t * 2.5 ) * spread;
		}
	} );
	fireGeo.attributes.position.needsUpdate = true;

	dust.rotation.y = Math.sin( t * 0.05 ) * 0.05;
	dust.position.y = Math.sin( t * 0.2 ) * 0.15;

	platformRing.position.y = 1.4 + Math.sin( t * 1.2 ) * 0.6;
	platformRing.rotation.z = t * 0.8;

	composer.render( dt );
	requestAnimationFrame( frame );
}
requestAnimationFrame( frame );
