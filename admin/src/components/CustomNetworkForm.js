import { useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { useSettingsAction } from '../store/autosave';
import { accessible, contrastWithWhite, isValidHex } from '../networks';
import { Segmented, SelectField, TextField } from './ui';

const PLACEHOLDERS = [ '{url}', '{title}', '{excerpt}', '{image}' ];

/**
 * Keep only path data and the viewBox from an uploaded SVG. The server
 * re-validates the path data against an allowlist.
 */
function parseSvg( text ) {
	const doc = new window.DOMParser().parseFromString( text, 'image/svg+xml' );
	const svg = doc.querySelector( 'svg' );
	if ( ! svg ) {
		return null;
	}
	const paths = [ ...svg.querySelectorAll( 'path' ) ].map( ( p ) => p.getAttribute( 'd' ) || '' ).filter( ( d ) => /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/.test( d ) );
	if ( ! paths.length ) {
		return null;
	}
	const vb = svg.getAttribute( 'viewBox' ) || `0 0 ${ parseFloat( svg.getAttribute( 'width' ) ) || 24 } ${ parseFloat( svg.getAttribute( 'height' ) ) || 24 }`;
	return { viewBox: vb, paths: paths.slice( 0, 20 ) };
}

export default function CustomNetworkForm( { network, onDone } ) {
	const action = useSettingsAction();
	const urlRef = useRef();
	const [ busy, setBusy ] = useState( false );
	const [ svgError, setSvgError ] = useState( '' );
	const [ v, setV ] = useState(
		network || {
			name: '',
			label: __( 'Share', 'brigade-social-share' ),
			url: 'https://',
			color: '#232439',
			keep_original: false,
			opens: 'popup',
			icon: { type: 'letters', letters: '', viewBox: '0 0 24 24', paths: [] },
		}
	);
	const up = ( patch ) => setV( { ...v, ...patch } );
	const upIcon = ( patch ) => up( { icon: { ...v.icon, ...patch } } );

	const validColor = isValidHex( v.color );
	const ratio = validColor ? contrastWithWhite( v.color ) : 0;
	const shade = validColor ? accessible( v.color ) : '#232439';
	const lowContrast = validColor && ratio < 4.5;
	const used = lowContrast && ! v.keep_original ? shade : v.color;
	const letters = v.icon.letters || v.name.slice( 0, 2 ).toUpperCase();
	const validUrl = /^(https?:\/\/.+|mailto:|sms:|tel:)/i.test( v.url );

	const insert = ( token ) => {
		const el = urlRef.current;
		const start = el?.selectionStart ?? v.url.length;
		const end = el?.selectionEnd ?? v.url.length;
		up( { url: v.url.slice( 0, start ) + token + v.url.slice( end ) } );
		requestAnimationFrame( () => {
			el?.focus();
			el?.setSelectionRange( start + token.length, start + token.length );
		} );
	};

	const onFile = async ( e ) => {
		const file = e.target.files?.[ 0 ];
		setSvgError( '' );
		if ( ! file ) {
			return;
		}
		const parsed = file.size < 100000 ? parseSvg( await file.text() ) : null;
		if ( ! parsed ) {
			setSvgError( __( 'That SVG has no usable paths. Try a simple single-color icon.', 'brigade-social-share' ) );
			return;
		}
		upIcon( { type: 'svg', ...parsed } );
	};

	const save = async ( e ) => {
		e.preventDefault();
		setBusy( true );
		const path = network ? `/brigade-share/v1/networks/custom/${ network.id }` : '/brigade-share/v1/networks/custom';
		const res = await action( { path, method: 'POST', data: { network: v } }, network ? __( 'Custom button updated.', 'brigade-social-share' ) : __( 'Custom button added.', 'brigade-social-share' ) );
		setBusy( false );
		if ( res ) {
			onDone();
		}
	};

	return (
		<form className="bsa-custom" onSubmit={ save } aria-labelledby="bsa-custom-head">
			<div className="bsa-custom__head">
				<h3 id="bsa-custom-head" className="bsa-h3">
					{ network ? __( 'Edit custom button', 'brigade-social-share' ) : __( 'New custom button', 'brigade-social-share' ) }
				</h3>
				<span className="bsa-help">{ __( 'For any site not in the list', 'brigade-social-share' ) }</span>
			</div>
			<div className="bsa-grid-2">
				<TextField label={ __( 'Name', 'brigade-social-share' ) } value={ v.name } onChange={ ( name ) => up( { name } ) } required maxLength={ 40 } />
				<TextField label={ __( 'Button label', 'brigade-social-share' ) } value={ v.label } onChange={ ( label ) => up( { label } ) } maxLength={ 40 } />
			</div>
			<div className="bsa-field">
				<label className="bsa-label" htmlFor="bsa-custom-url">
					{ __( 'Share link', 'brigade-social-share' ) }
				</label>
				<input ref={ urlRef } id="bsa-custom-url" className="bsa-input bsa-input--mono" type="text" value={ v.url } onChange={ ( e ) => up( { url: e.target.value } ) } required aria-describedby="bsa-custom-url-help" />
				<span className="bsa-help bsa-tokens" id="bsa-custom-url-help">
					{ __( 'Insert:', 'brigade-social-share' ) }
					{ PLACEHOLDERS.map( ( t ) => (
						<button key={ t } type="button" className="bsa-token" onClick={ () => insert( t ) }>
							{ t }
						</button>
					) ) }
				</span>
				{ ! validUrl && v.url.length > 8 && <span className="bsa-help bsa-help--error">{ __( 'Use an https, mailto, sms or tel link.', 'brigade-social-share' ) }</span> }
			</div>
			<div className="bsa-grid-3">
				<div className="bsa-field">
					<Segmented
						label={ __( 'Icon', 'brigade-social-share' ) }
						options={ [
							[ 'svg', __( 'Upload SVG', 'brigade-social-share' ) ],
							[ 'letters', __( 'Letters', 'brigade-social-share' ) ],
						] }
						value={ v.icon.type }
						onChange={ ( type ) => upIcon( { type } ) }
					/>
					{ v.icon.type === 'svg' ? (
						<input type="file" accept=".svg,image/svg+xml" onChange={ onFile } aria-label={ __( 'SVG icon file', 'brigade-social-share' ) } />
					) : (
						<input className="bsa-input" type="text" maxLength={ 3 } value={ v.icon.letters } placeholder={ letters } onChange={ ( e ) => upIcon( { letters: e.target.value } ) } aria-label={ __( 'Icon letters', 'brigade-social-share' ) } />
					) }
					{ svgError && <span className="bsa-help bsa-help--error">{ svgError }</span> }
				</div>
				<div className="bsa-field">
					<label className="bsa-label" htmlFor="bsa-custom-color">
						{ __( 'Color', 'brigade-social-share' ) }
					</label>
					<span className="bsa-color">
						<input type="color" value={ validColor ? v.color : '#232439' } onChange={ ( e ) => up( { color: e.target.value } ) } aria-label={ __( 'Pick a color', 'brigade-social-share' ) } />
						<input id="bsa-custom-color" className="bsa-input bsa-input--mono" type="text" value={ v.color } onChange={ ( e ) => up( { color: e.target.value } ) } />
					</span>
				</div>
				<SelectField
					label={ __( 'Opens in', 'brigade-social-share' ) }
					value={ v.opens }
					onChange={ ( opens ) => up( { opens } ) }
					options={ [
						[ 'popup', __( 'Popup window', 'brigade-social-share' ) ],
						[ 'tab', __( 'New tab', 'brigade-social-share' ) ],
						[ 'same', __( 'Same tab (app links)', 'brigade-social-share' ) ],
					] }
				/>
			</div>

			{ lowContrast && (
				<div className="bsa-warning" role="status">
					<span className="bsa-warning__icon" aria-hidden="true">
						!
					</span>
					<span>
						{ v.keep_original
							? /* translators: 1: color, 2: contrast ratio */ sprintf( __( 'Using %1$s as chosen. White text on it is hard to read (%2$s:1).', 'brigade-social-share' ), v.color, ratio.toFixed( 1 ) )
							: /* translators: 1: color, 2: contrast ratio, 3: darker color */ sprintf( __( 'White text on %1$s is hard to read (%2$s:1). We’ll use a darker shade, %3$s, on the button.', 'brigade-social-share' ), v.color, ratio.toFixed( 1 ), shade ) }{ ' ' }
						<button type="button" className="bsa-link-btn" onClick={ () => up( { keep_original: ! v.keep_original } ) }>
							{ v.keep_original ? __( 'Use the darker shade', 'brigade-social-share' ) : __( 'Keep original', 'brigade-social-share' ) }
						</button>
					</span>
				</div>
			) }

			<div className="bsa-custom__foot">
				<span className="bsa-strong">{ __( 'Preview', 'brigade-social-share' ) }</span>
				<span className="bsa-custom__preview" style={ { background: used } }>
					<span aria-hidden="true">
						{ v.icon.type === 'svg' && v.icon.paths.length ? (
							<svg viewBox={ v.icon.viewBox } width="15" height="15" fill="currentColor">
								{ v.icon.paths.map( ( d, i ) => (
									<path key={ i } d={ d } />
								) ) }
							</svg>
						) : (
							letters
						) }
					</span>
					{ v.label || v.name }
				</span>
				<span className="bsa-spacer" />
				<button type="button" className="bsa-btn bsa-btn--ghost" onClick={ onDone }>
					{ __( 'Cancel', 'brigade-social-share' ) }
				</button>
				<button type="submit" className="bsa-btn bsa-btn--primary" disabled={ busy || ! v.name || ! validUrl }>
					{ network ? __( 'Save button', 'brigade-social-share' ) : __( 'Add button', 'brigade-social-share' ) }
				</button>
			</div>
		</form>
	);
}
