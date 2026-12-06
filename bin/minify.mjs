// Minifies the front-end assets and checks them against the size budget
// (≤ 3 KB CSS, ≤ 2.5 KB JS, gzipped). Uses terser shipped with @wordpress/scripts.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { minify } from 'terser';

const BUDGET = { css: 3 * 1024, js: 2.5 * 1024 };
const css = readFileSync( 'public/css/brigade-share.css', 'utf8' )
	.replace( /\/\*[\s\S]*?\*\//g, '' )
	.replace( /\s*\n\s*/g, '' )
	.replace( /\s*([{};,>])\s*/g, '$1' )
	.replace( /;}/g, '}' );
writeFileSync( 'public/css/brigade-share.min.css', css );

const js = ( await minify( readFileSync( 'public/js/brigade-share.js', 'utf8' ), { compress: { passes: 2 }, mangle: true } ) ).code;
writeFileSync( 'public/js/brigade-share.min.js', js );

let over = false;
for ( const [ type, code ] of [ [ 'css', css ], [ 'js', js ] ] ) {
	const size = gzipSync( code ).length;
	const ok = size <= BUDGET[ type ];
	over = over || ! ok;
	console.log( `${ type.toUpperCase() }: ${ ( size / 1024 ).toFixed( 2 ) } KB gzipped (budget ${ BUDGET[ type ] / 1024 } KB) ${ ok ? 'OK' : 'OVER' }` );
}
if ( over && process.argv.includes( '--strict' ) ) {
	process.exit( 1 );
}
