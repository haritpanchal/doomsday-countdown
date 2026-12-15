uniform float uTime;

varying float vFormed;
varying float vKind;
varying float vSeed;
varying float vLight;

void main() {
	vec2 c = gl_PointCoord - 0.5;
	float d = length( c );
	if ( d > 0.5 ) {
		discard;
	}
	float soft = smoothstep( 0.5, 0.05, d );

	vec3 ember = vec3( 0.12, 0.62, 0.34 );
	vec3 col;
	float alpha;

	if ( vKind < 0.5 ) {
		// Brushed steel: shaded, with occasional glints.
		float glint = pow( max( sin( vSeed * 60.0 + uTime * 0.9 ), 0.0 ), 24.0 );
		col = vec3( 0.55, 0.6, 0.63 ) * ( 0.12 + 0.95 * vLight ) + glint * 0.6;
		alpha = 0.17;
	} else if ( vKind < 1.5 ) {
		// Deep green cloth.
		col = vec3( 0.07, 0.5, 0.25 ) * ( 0.3 + 1.0 * vLight );
		alpha = 0.2;
	} else if ( vKind < 2.5 ) {
		// Eyes: hot and flickering.
		float flicker = 0.85 + 0.15 * sin( uTime * 7.0 + vSeed * 50.0 );
		col = vec3( 0.45, 1.0, 0.62 ) * 1.4 * flicker;
		alpha = 0.4;
	} else if ( vKind < 3.5 ) {
		// Rivets: polished, catch more light than the plate.
		col = vec3( 0.75, 0.8, 0.82 ) * ( 0.3 + 0.9 * vLight );
		alpha = 0.2;
	} else {
		// Gold clasps.
		col = vec3( 0.95, 0.68, 0.22 ) * ( 0.4 + 1.0 * vLight );
		alpha = 0.32;
	}

	col = mix( ember, col, vFormed );
	alpha = mix( 0.3, alpha, vFormed );

	gl_FragColor = vec4( col, alpha * soft );
}
