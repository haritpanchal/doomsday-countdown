// Procedural point cloud for an iron-masked monarch: riveted face plate,
// rectangular eye holes, grilled mouth, low hood, chest plate, gold clasps.
// Built from math (fan art) — no official artwork or assets are used.

export const KIND_METAL = 0;
export const KIND_CLOTH = 1;
export const KIND_EYE = 2;
export const KIND_RIVET = 3;
export const KIND_GOLD = 4;

const rand = ( a, b ) => a + Math.random() * ( b - a );
const FACE_H = 1.5;

// ---------------------------------------------------------------- face surface

// Face width at normalized height v (-1 chin .. 1 crown). Squarer jaw than a skull.
function faceWidth( v ) {
	if ( v >= 0 ) {
		return Math.sqrt( Math.max( 0, 1 - Math.pow( v / 1.05, 4 ) ) );
	}
	return 1 - 0.32 * Math.pow( -v, 2.2 );
}

// Depth of the face plate at (x, y). Front is flattened into a plate.
function faceZ( x, y ) {
	const w = faceWidth( y / FACE_H );
	const s = Math.max( -1, Math.min( 1, x / w ) );
	let z = Math.sqrt( 1 - s * s ) * w * 0.9;
	if ( z > 0.5 ) {
		z = 0.5 + ( z - 0.5 ) * 0.4;
	}
	return z;
}

// Feature layout (face coordinates).
const EYE = { x0: 0.13, x1: 0.46, y0: 0.17, y1: 0.29 };
const MOUTH = { x: 0.3, y0: -0.66, y1: -0.46 };
const SEAMS = {
	forehead: 0.6, // horizontal seam across the forehead
	cheekX: 0.6, // vertical seams down each cheek
	chin: -1.1,
};
const RIVETS = [
	[ -0.5, 0.6 ], [ -0.2, 0.6 ], [ 0.2, 0.6 ], [ 0.5, 0.6 ],
	[ -0.6, 0.25 ], [ 0.6, 0.25 ], [ -0.6, -0.15 ], [ 0.6, -0.15 ],
	[ -0.6, -0.55 ], [ 0.6, -0.55 ], [ -0.42, -0.95 ], [ 0.42, -0.95 ],
	[ -0.13, 0.42 ], [ 0.13, 0.42 ],
];

const inEye = ( ax, y ) => ax > EYE.x0 && ax < EYE.x1 && y > EYE.y0 && y < EYE.y1;
const inMouth = ( ax, y ) => ax < MOUTH.x && y > MOUTH.y0 && y < MOUTH.y1;

function sampleFace() {
	const theta = rand( -1.75, 1.75 );
	const v = rand( -1, 1 );
	const w = faceWidth( v );
	const x = Math.sin( theta ) * w;
	const y = v * FACE_H;
	let z = faceZ( x, y );
	const ax = Math.abs( x );
	const front = z > 0.4;

	if ( front ) {
		if ( inEye( ax, y ) ) {
			return null;
		}

		// Mouth: rectangular opening with vertical bars.
		if ( inMouth( ax, y ) ) {
			const bar = ( ( x + MOUTH.x ) / 0.075 ) % 1;
			if ( bar < 0.55 ) {
				return null;
			}
			z -= 0.02;
		}

		// Plate seams (thin cut lines).
		if ( Math.abs( y - SEAMS.forehead ) < 0.012 && ax < 0.75 ) {
			return null;
		}
		if ( Math.abs( ax - SEAMS.cheekX ) < 0.012 && y < SEAMS.forehead && y > -1.05 ) {
			return null;
		}

		// Heavy brow bar over the eyes.
		if ( y > EYE.y1 && y < EYE.y1 + 0.1 && ax < 0.55 ) {
			z += 0.05;
		}
		// Straight nose ridge from brow to mouth.
		if ( ax < 0.055 && y > MOUTH.y1 + 0.06 && y < EYE.y1 + 0.05 ) {
			z += 0.065 * ( 1 - ax / 0.055 );
		}
		// Eye-hole and mouth rims, raised slightly.
		const eyeRim = ax > EYE.x0 - 0.03 && ax < EYE.x1 + 0.03 && y > EYE.y0 - 0.03 && y < EYE.y1 + 0.03;
		const mouthRim = ax < MOUTH.x + 0.03 && y > MOUTH.y0 - 0.03 && y < MOUTH.y1 + 0.03;
		if ( eyeRim || mouthRim ) {
			z += 0.025;
		}
	}

	return { x, y, z, kind: KIND_METAL };
}

function sampleEye() {
	// Glow sits recessed inside the rectangular holes.
	const side = Math.random() < 0.5 ? -1 : 1;
	const x = side * rand( EYE.x0 + 0.01, EYE.x1 - 0.01 );
	const y = rand( EYE.y0 + 0.01, EYE.y1 - 0.01 );
	return { x, y, z: faceZ( x, y ) - 0.06, kind: KIND_EYE };
}

function sampleRivet() {
	const [ rx, ry ] = RIVETS[ Math.floor( Math.random() * RIVETS.length ) ];
	const a = rand( 0, Math.PI * 2 );
	const r = Math.sqrt( Math.random() ) * 0.035;
	const x = rx + Math.cos( a ) * r;
	const y = ry + Math.sin( a ) * r;
	const dome = Math.sqrt( Math.max( 0, 1 - ( r / 0.035 ) ** 2 ) ) * 0.025;
	return { x, y, z: faceZ( x, y ) + 0.03 + dome, kind: KIND_RIVET };
}

// ---------------------------------------------------------------- hood, chest, cloak

function sampleHood() {
	// Shell around the head, open at the front, draping low past the jaw.
	const theta = rand( -Math.PI, Math.PI );
	const v = rand( -1.35, 1.15 );
	if ( Math.abs( theta ) < 1.15 && v < 0.8 ) {
		return null;
	}
	const w = faceWidth( Math.max( -1, Math.min( v, 1 ) ) ) * 1.3 + 0.08 + Math.max( 0, -v - 0.6 ) * 0.5;
	const sag = Math.max( 0, Math.abs( theta ) - 1.15 ) * 0.05;
	return {
		x: Math.sin( theta ) * w,
		y: v * FACE_H * 1.06 + 0.12 - sag,
		z: Math.cos( theta ) * w * 0.95 - 0.15,
		kind: KIND_CLOTH,
	};
}

function sampleChest() {
	// Armored chest plate, widening downward, visible through the cloak split.
	const t = Math.random();
	const y = -1.55 - t * 1.3;
	const half = 0.55 + t * 0.35;
	const x = rand( -half, half );
	const curve = 1 - ( x / ( half + 0.4 ) ) ** 2;
	let z = 0.35 + curve * 0.35 - t * 0.1;
	// Horizontal plate lines.
	if ( ( ( -1.55 - y ) / 0.32 ) % 1 < 0.06 ) {
		return null;
	}
	// Center ridge.
	if ( Math.abs( x ) < 0.04 ) {
		z += 0.04;
	}
	return { x, y, z, kind: KIND_METAL };
}

function sampleClasp() {
	// Two gold disks where the cloak meets the shoulders.
	const side = Math.random() < 0.5 ? -1 : 1;
	const a = rand( 0, Math.PI * 2 );
	const r = Math.sqrt( Math.random() ) * 0.13;
	return {
		x: side * 0.78 + Math.cos( a ) * r,
		y: -1.5 + Math.sin( a ) * r,
		z: 0.6 + ( 0.13 - r ) * 0.3,
		kind: KIND_GOLD,
	};
}

function sampleCloak() {
	// Heavy shoulders flaring out, split at the front to show the chest plate.
	const t = Math.random();
	const y = -1.4 - t * 1.6;
	const r = 1.25 + 0.95 * Math.pow( t, 0.7 );
	const theta = rand( -Math.PI, Math.PI );
	if ( Math.abs( theta ) < 0.55 + 0.12 * t ) {
		return null;
	}
	const fold = Math.sin( theta * 9 + t * 3 ) * 0.05 * t;
	return {
		x: Math.sin( theta ) * ( r + fold ),
		y,
		z: Math.cos( theta ) * ( r + fold ) * 0.6 - 0.2,
		kind: KIND_CLOTH,
	};
}

function sampleScatter() {
	const u = Math.random() * 2 - 1;
	const phi = Math.random() * Math.PI * 2;
	const r = rand( 3.5, 11 );
	const s = Math.sqrt( 1 - u * u );
	return [ Math.cos( phi ) * s * r, u * r * 0.7, Math.sin( phi ) * s * r - 2 ];
}

// ---------------------------------------------------------------- build

// Share of the particle budget per part, in build order.
const PARTS = [
	{ share: 0.012, sample: sampleEye },
	{ share: 0.007, sample: sampleRivet },
	{ share: 0.01, sample: sampleClasp },
	{ share: 0.45, sample: sampleFace },
	{ share: 0.08, sample: sampleChest },
	{ share: 0.21, sample: sampleHood },
	{ share: 0.231, sample: sampleCloak },
];

function thresholdFor( p ) {
	switch ( p.kind ) {
		case KIND_EYE:
			// The eyes ignite only in the final days.
			return rand( 0.965, 0.995 );
		case KIND_RIVET:
			return rand( 0.82, 0.94 );
		case KIND_GOLD:
			return rand( 0.88, 0.95 );
		default: {
			// Forge from the face center outward; cloth follows the metal.
			const d = Math.min( 1, Math.hypot( p.x, ( p.y - 0.1 ) * 0.7, ( p.z - 1 ) * 0.5 ) / 2.2 );
			const order = p.kind === KIND_METAL ? d * 0.75 : 0.25 + d * 0.6;
			return Math.min( 0.95, ( order * 0.7 + Math.random() * 0.3 ) * 0.97 );
		}
	}
}

export function buildMask( count ) {
	const target = new Float32Array( count * 3 );
	const scatter = new Float32Array( count * 3 );
	const threshold = new Float32Array( count );
	const kind = new Float32Array( count );
	const seed = new Float32Array( count );

	let i = 0;
	let partIndex = 0;
	let partEnd = Math.round( PARTS[ 0 ].share * count );

	while ( i < count ) {
		while ( i >= partEnd && partIndex < PARTS.length - 1 ) {
			partIndex++;
			partEnd += Math.round( PARTS[ partIndex ].share * count );
		}
		const p = PARTS[ partIndex ].sample();
		if ( ! p ) {
			continue;
		}

		target.set( [ p.x, p.y, p.z ], i * 3 );
		scatter.set( sampleScatter(), i * 3 );
		kind[ i ] = p.kind;
		seed[ i ] = Math.random();
		threshold[ i ] = thresholdFor( p );
		i++;
	}

	return { target, scatter, threshold, kind, seed };
}
