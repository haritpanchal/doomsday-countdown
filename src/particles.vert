uniform float uProgress;
uniform float uTime;
uniform float uPulse;
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aScatter;
attribute float aThreshold;
attribute float aKind;
attribute float aSeed;

varying float vFormed;
varying float vKind;
varying float vSeed;
varying float vLight;

mat2 rot( float a ) {
	float c = cos( a );
	float s = sin( a );
	return mat2( c, -s, s, c );
}

void main() {
	// 0 = loose ember, 1 = locked into the mask.
	float formed = smoothstep( aThreshold - 0.035, aThreshold + 0.015, uProgress );

	// Loose embers orbit slowly and bob.
	vec3 loose = aScatter;
	loose.xz = rot( uTime * 0.035 * ( 0.4 + aSeed ) + aSeed * 6.2831 ) * loose.xz;
	loose.y += sin( uTime * 0.45 + aSeed * 31.0 ) * 0.35;

	// Locked particles shimmer slightly; a tap sends a shockwave through them.
	vec3 dir = normalize( position + vec3( 0.0, 0.0, 0.001 ) );
	vec3 locked = position + dir * sin( uTime * 1.6 + aSeed * 40.0 ) * 0.005;
	locked += dir * uPulse * ( 0.15 + aSeed * 0.5 );

	// Swing in on an arc rather than a straight line.
	vec3 pos = mix( loose, locked, formed );
	pos.y += sin( formed * 3.14159 ) * ( aSeed - 0.5 ) * 1.6;

	vec4 mv = modelViewMatrix * vec4( pos, 1.0 );
	gl_Position = projectionMatrix * mv;

	float size = uSize * mix( 0.55, 1.0, formed );
	if ( aKind > 1.5 && aKind < 2.5 ) {
		size *= 1.25;
	}
	gl_PointSize = size * uPixelRatio / -mv.z;

	// Cheap key light from upper left, using the outward direction as a normal.
	vec3 n = normalize( position * vec3( 1.0, 0.75, 1.0 ) );
	vLight = max( dot( n, normalize( vec3( -0.45, 0.55, 0.75 ) ) ), 0.0 );

	vFormed = formed;
	vKind = aKind;
	vSeed = aSeed;
}
