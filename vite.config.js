import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig( {
	build: {
		rollupOptions: {
			input: {
				main: resolve( __dirname, 'index.html' ),
				timeline: resolve( __dirname, 'timeline.html' ),
				multiverse: resolve( __dirname, 'multiverse.html' ),
				throne: resolve( __dirname, 'throne.html' ),
				incursion: resolve( __dirname, 'incursion.html' ),
			},
		},
	},
} );
