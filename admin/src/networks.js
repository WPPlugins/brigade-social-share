/**
 * JS ports of the PHP network registry and contrast helpers (includes/class-networks.php,
 * includes/class-color.php). Keep them in sync.
 */
const boot = window.brigadeShareBoot || {};

function rgb( hex ) {
	let h = String( hex || '' ).replace( '#', '' );
	if ( h.length === 3 ) {
		h = h.replace( /./g, '$&$&' );
	}
	return /^[0-9a-f]{6}$/i.test( h ) ? [ 0, 2, 4 ].map( ( i ) => parseInt( h.slice( i, i + 2 ), 16 ) ) : null;
}

const toHex = ( c ) => '#' + c.map( ( v ) => v.toString( 16 ).padStart( 2, '0' ) ).join( '' );

export function luminance( hex ) {
	const c = rgb( hex );
	if ( ! c ) {
		return 0;
	}
	const [ r, g, b ] = c.map( ( v ) => {
		v /= 255;
		return v <= 0.03928 ? v / 12.92 : Math.pow( ( v + 0.055 ) / 1.055, 2.4 );
	} );
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const contrastWithWhite = ( hex ) => 1.05 / ( luminance( hex ) + 0.05 );

export function accessible( hex, min = 4.5 ) {
	let c = rgb( hex );
	if ( ! c ) {
		return '#232439';
	}
	for ( let i = 0; i < 40 && contrastWithWhite( toHex( c ) ) < min; i++ ) {
		c = c.map( ( v ) => Math.floor( v * 0.95 ) );
	}
	return toHex( c );
}

export const isValidHex = ( hex ) => !! rgb( hex ) && /^#/.test( hex );

/** All networks keyed by id: built-in plus the site's custom buttons. */
export function allNetworks( settings ) {
	const map = {};
	( boot.networks || [] ).forEach( ( n ) => ( map[ n.id ] = { ...n, custom: false } ) );
	( settings.custom_networks || [] ).forEach( ( c ) => {
		map[ c.id ] = {
			id: c.id,
			name: c.name,
			glyph: c.icon?.letters || c.name.slice( 0, 2 ).toUpperCase(),
			icon: c.icon,
			color: c.keep_original ? c.color : accessible( c.color ),
			label: c.label,
			kind: 'link',
			note: '',
			custom: true,
		};
	} );
	return map;
}
