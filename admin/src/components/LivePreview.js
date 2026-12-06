/**
 * Client-side port of includes/class-renderer.php. It outputs the same classes,
 * so the real front-end stylesheet (enqueued on this screen) styles the preview.
 */
import { __, _n, sprintf } from '@wordpress/i18n';
import { allNetworks, accessible } from '../networks';

const SAMPLE_TOTAL = 1200;

export function Sprite() {
	return (
		<svg style={ { position: 'absolute', width: 0, height: 0, overflow: 'hidden' } } aria-hidden="true" focusable="false">
			<symbol id="bss-i-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
				<rect x="9" y="9" width="11" height="11" rx="2" />
				<path d="M5 15V6a2 2 0 0 1 2-2h8" />
			</symbol>
			<symbol id="bss-i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
				<path d="M5 12l5 5L20 7" />
			</symbol>
			<symbol id="bss-i-email" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
				<rect x="3" y="5" width="18" height="14" rx="2" />
				<path d="M3 7l9 6 9-6" />
			</symbol>
			<symbol id="bss-i-print" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
				<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
				<rect x="7" y="14" width="10" height="7" />
			</symbol>
			<symbol id="bss-i-native" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
				<path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5" />
			</symbol>
			<symbol id="bss-i-more" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
				<path d="M12 5v14M5 12h14" />
			</symbol>
		</svg>
	);
}

const use = ( name ) => (
	<svg width="1em" height="1em" focusable="false">
		<use href={ '#bss-i-' + name } />
	</svg>
);

function iconFor( net ) {
	if ( net.icon?.type === 'svg' && net.icon.paths?.length ) {
		return (
			<svg viewBox={ net.icon.viewBox } width="1em" height="1em" fill="currentColor" focusable="false">
				{ net.icon.paths.map( ( d, i ) => (
					<path key={ i } d={ d } />
				) ) }
			</svg>
		);
	}
	if ( [ 'copy', 'print', 'native' ].includes( net.kind ) ) {
		return use( net.kind );
	}
	if ( net.id === 'email' ) {
		return use( 'email' );
	}
	return <span className="bss__glyph">{ net.glyph }</span>;
}

const short = ( n ) => ( n >= 1000 ? ( Math.round( n / 100 ) / 10 ).toString().replace( /\.0$/, '' ) + 'K' : String( n ) );

/**
 * @param {Object}   props
 * @param {Object}   props.settings Full settings.
 * @param {Object}   props.design   Design to render (defaults to settings.design).
 * @param {string}   props.context  inline|sidebar.
 * @param {string}   props.device   desktop|mobile — filters device-specific buttons.
 * @param {string}   props.title    Heading.
 * @param {string[]} props.ids      Network ids to use instead of the saved list.
 * @param {boolean}  props.static   Render the sidebar in flow instead of fixed.
 * @param {boolean}  props.decorative Render spans instead of links (inside another control).
 */
export function ShareBar( { settings, design: d = settings.design, context = 'inline', device = 'desktop', title, ids, static: isStatic = true, decorative = false } ) {
	const Link = decorative ? 'span' : 'a';
	const Btn = decorative ? 'span' : 'button';
	const registry = allNetworks( settings );
	const rows = ids ? ids.map( ( id ) => ( { id, label: '', device: 'all' } ) ) : settings.networks;
	const items = rows
		.map( ( r ) => registry[ r.id ] && { ...registry[ r.id ], text: r.label || registry[ r.id ].label, device: r.device } )
		.filter( Boolean )
		.filter( ( n ) => n.device === 'all' || n.device === device )
		.filter( ( n ) => n.kind !== 'native' || device === 'mobile' );

	if ( ! items.length ) {
		return <p className="bsa-help">{ __( 'Turn on at least one network to see buttons here.', 'brigade-social-share' ) }</p>;
	}

	const sidebar = context === 'sidebar';
	let labels = d.labels && ! sidebar && d.shape !== 'circle';
	if ( d.style === 'tiles' ) {
		labels = ! sidebar;
	}
	const visible = sidebar ? 0 : Number( settings.visible_count );
	let mono = null;
	if ( d.color_mode === 'mono' ) {
		mono = '#232439';
	} else if ( d.color_mode === 'custom' ) {
		mono = accessible( d.custom_color );
	}
	const total = d.show_count ? SAMPLE_TOTAL : 0;
	const shown = visible > 0 ? items.slice( 0, visible ) : items;
	const overflow = visible > 0 && items.length > visible;
	const more = ! sidebar && ( overflow || ( d.native_share && device === 'mobile' ) );

	const cls = [
		'bss',
		'bss--' + context,
		'bss--shape-' + d.shape,
		'bss--size-' + d.size,
		'bss--style-' + d.style,
		'bss--hover-' + d.hover,
		'bss--anim-' + d.animation,
		'bss--layout-' + d.layout,
		labels ? 'bss--labels' : 'bss--icons',
		'bss--seen',
		sidebar ? 'bss--side-' + ( settings.placements?.sidebar?.side || 'left' ) + ' bss--in' : '',
		sidebar && isStatic ? 'bsa-static-sidebar' : '',
	].join( ' ' );

	const Root = sidebar ? 'aside' : 'div';

	return (
		<Root className={ cls } aria-label={ sidebar ? __( 'Share this article', 'brigade-social-share' ) : undefined }>
			{ sidebar && settings.placements?.sidebar?.show_total && total > 0 && (
				<div className="bss__total-box">
					<span className="bss__total-num">{ short( total ) }</span>
					<span className="bss__total-label">{ __( 'Shares', 'brigade-social-share' ) }</span>
				</div>
			) }
			{ ! sidebar && ( title || total > 0 ) && (
				<div className="bss__head">
					{ title && <span className="bss__title">{ title }</span> }
					{ total > 0 && (
						<span className="bss__total">
							· { short( total ) } { _n( 'share', 'shares', total, 'brigade-social-share' ) }
						</span>
					) }
				</div>
			) }
			<ul className="bss__list">
				{ shown.map( ( n, i ) => (
					<li key={ n.id } className="bss__item" style={ { '--bss-i': i } }>
						<Link
							href={ decorative ? undefined : '#preview' }
							onClick={ decorative ? undefined : ( e ) => e.preventDefault() }
							className={ 'bss__btn bss__btn--' + n.id }
							style={ { '--bss-c': mono || n.color } }
							/* translators: %s: network name */
							aria-label={ decorative ? undefined : sprintf( __( 'Share on %s (opens in new window)', 'brigade-social-share' ), n.name ) }
						>
							<span className="bss__icon" aria-hidden="true">
								{ iconFor( n ) }
							</span>
							{ labels && <span className="bss__label">{ n.text }</span> }
						</Link>
					</li>
				) ) }
				{ more && (
					<li className="bss__item bss__item--more">
						<Btn type={ decorative ? undefined : 'button' } className="bss__btn bss__btn--more" style={ { '--bss-c': '#6d7174' } } aria-label={ decorative ? undefined : __( 'More ways to share', 'brigade-social-share' ) }>
							<span className="bss__icon" aria-hidden="true">
								{ use( 'more' ) }
							</span>
							{ labels && <span className="bss__label">{ __( 'More', 'brigade-social-share' ) }</span> }
						</Btn>
					</li>
				) }
			</ul>
		</Root>
	);
}

/** The fake article frame used on the Design tab. */
export default function LivePreview( { settings, design, device, placement } ) {
	const mobile = device === 'mobile';
	const sidebar = placement === 'sidebar';
	const title = settings.placements?.inline?.title;
	const bar = <ShareBar settings={ settings } design={ design } device={ device } context={ sidebar ? 'sidebar' : 'inline' } title={ placement === 'above' ? '' : title } />;
	const lines = ( widths ) => (
		<div className="bsa-skel-lines" aria-hidden="true">
			{ widths.map( ( w, i ) => (
				<div key={ i } className="bsa-skel-line" style={ { width: w + '%' } } />
			) ) }
		</div>
	);

	return (
		<div className={ 'bsa-preview-frame' + ( mobile ? ' is-mobile' : '' ) + ( sidebar ? ' has-sidebar' : '' ) }>
			{ sidebar && ! mobile && <div className="bsa-preview-side">{ bar }</div> }
			<div className="bsa-preview-article">
				<div className="bsa-skel-line bsa-skel-line--kicker" aria-hidden="true" />
				<div className="bsa-preview-title">{ __( 'How we cut our page load time in half', 'brigade-social-share' ) }</div>
				{ placement === 'above' && bar }
				{ lines( [ 100, 94, 97, 62 ] ) }
				{ placement === 'below' && bar }
				{ sidebar && mobile && <p className="bsa-help">{ __( 'The floating sidebar is hidden on small screens.', 'brigade-social-share' ) }</p> }
				{ lines( [ 100, 88 ] ) }
			</div>
		</div>
	);
}
