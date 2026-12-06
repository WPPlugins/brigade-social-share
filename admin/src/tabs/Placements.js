import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { applyFilters } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';
import { boot, Checkboxes, Icon, Segmented, SelectField, Switch, TextField, ToggleRow, useSetting } from '../components/ui';
import { allNetworks } from '../networks';

function Illustration( { kind } ) {
	const btns = ( n ) => (
		<div className="bsa-ill__btns">
			{ Array.from( { length: n } ).map( ( _, i ) => (
				<span key={ i } />
			) ) }
		</div>
	);
	return (
		<div className={ 'bsa-ill bsa-ill--' + kind } aria-hidden="true">
			{ kind === 'sidebar' && <div className="bsa-ill__side">{ btns( 4 ) }</div> }
			<div className="bsa-ill__page">
				<span className="bsa-ill__line is-title" />
				<span className="bsa-ill__line" />
				<span className="bsa-ill__line is-short" />
				{ kind === 'inline' && btns( 4 ) }
				{ kind === 'images' && (
					<div className="bsa-ill__img">
						<span />
						<span />
					</div>
				) }
				{ kind === 'popup' && <div className="bsa-ill__modal">{ btns( 3 ) }</div> }
			</div>
			{ kind === 'mobile' && <div className="bsa-ill__bar">{ btns( 4 ) }</div> }
		</div>
	);
}

function postTypeSummary( types ) {
	const labels = boot.postTypes.filter( ( t ) => types.includes( t.value ) ).map( ( t ) => t.label );
	return labels.length ? labels.join( ', ' ) : __( 'Nowhere yet', 'brigade-social-share' );
}

export function NetworksChoice( { base } ) {
	const settings = useSelect( ( select ) => select( STORE ).settings() );
	const [ mode, setMode ] = useSetting( base + '.networks' );
	const [ ids, setIds ] = useSetting( base + '.network_ids' );
	const registry = allNetworks( settings );
	return (
		<>
			<SelectField
				label={ __( 'Networks', 'brigade-social-share' ) }
				value={ mode }
				onChange={ setMode }
				options={ [
					[ 'inherit', __( 'Same as Networks tab', 'brigade-social-share' ) ],
					[ 'custom', __( 'Choose for this placement', 'brigade-social-share' ) ],
				] }
			/>
			{ mode === 'custom' && (
				<Checkboxes
					label={ __( 'Networks for this placement', 'brigade-social-share' ) }
					options={ settings.networks.filter( ( n ) => registry[ n.id ] ).map( ( n ) => ( { value: n.id, label: registry[ n.id ].name } ) ) }
					value={ ids || [] }
					onChange={ setIds }
				/>
			) }
		</>
	);
}

export function DesignChoice( { base } ) {
	const [ mode, setMode ] = useSetting( base + '.design' );
	const [ custom, setCustom ] = useSetting( base + '.design_custom' );
	const [ global ] = useSetting( 'design' );
	const d = { ...global, ...( custom || {} ) };
	const up = ( k ) => ( v ) => setCustom( { ...d, [ k ]: v } );
	return (
		<>
			<SelectField
				label={ __( 'Design', 'brigade-social-share' ) }
				value={ mode }
				onChange={ setMode }
				options={ [
					[ 'inherit', __( 'Same as Design tab', 'brigade-social-share' ) ],
					[ 'custom', __( 'Custom for this placement', 'brigade-social-share' ) ],
				] }
			/>
			{ mode === 'custom' && (
				<div className="bsa-stack bsa-stack--sm">
					<Segmented label={ __( 'Shape', 'brigade-social-share' ) } value={ d.shape } onChange={ up( 'shape' ) } options={ SHAPES } />
					<Segmented label={ __( 'Size', 'brigade-social-share' ) } value={ d.size } onChange={ up( 'size' ) } options={ SIZES } />
					<Segmented label={ __( 'Style', 'brigade-social-share' ) } value={ d.style } onChange={ up( 'style' ) } options={ STYLES } />
				</div>
			) }
		</>
	);
}

export const SHAPES = [
	[ 'square', __( 'Square', 'brigade-social-share' ) ],
	[ 'rounded', __( 'Rounded', 'brigade-social-share' ) ],
	[ 'circle', __( 'Circle', 'brigade-social-share' ) ],
	[ 'pill', __( 'Pill', 'brigade-social-share' ) ],
];
export const SIZES = [
	[ 's', __( 'Small', 'brigade-social-share' ) ],
	[ 'm', __( 'Medium', 'brigade-social-share' ) ],
	[ 'l', __( 'Large', 'brigade-social-share' ) ],
];
export const STYLES = [
	[ 'solid', __( 'Solid', 'brigade-social-share' ) ],
	[ 'outline', __( 'Outline', 'brigade-social-share' ) ],
	[ 'minimal', __( 'Minimal', 'brigade-social-share' ) ],
];

function InlineDrawer() {
	const [ position, setPosition ] = useSetting( 'placements.inline.position' );
	const [ title, setTitle ] = useSetting( 'placements.inline.title' );
	const [ types, setTypes ] = useSetting( 'placements.inline.post_types' );
	return (
		<>
			<Segmented
				label={ __( 'Position', 'brigade-social-share' ) }
				value={ position }
				onChange={ setPosition }
				options={ [
					[ 'above', __( 'Above', 'brigade-social-share' ) ],
					[ 'below', __( 'Below', 'brigade-social-share' ) ],
					[ 'both', __( 'Both', 'brigade-social-share' ) ],
				] }
			/>
			<TextField label={ __( 'Heading', 'brigade-social-share' ) } value={ title } onChange={ setTitle } help={ __( 'Shown above the buttons below the content. Leave empty for none.', 'brigade-social-share' ) } />
			<NetworksChoice base="placements.inline" />
			<DesignChoice base="placements.inline" />
			<Checkboxes label={ __( 'Show on', 'brigade-social-share' ) } options={ boot.postTypes } value={ types } onChange={ setTypes } />
		</>
	);
}

function SidebarDrawer() {
	const [ side, setSide ] = useSetting( 'placements.sidebar.side' );
	const [ offset, setOffset ] = useSetting( 'placements.sidebar.offset' );
	const [ hideBelow, setHideBelow ] = useSetting( 'placements.sidebar.hide_below' );
	const [ total, setTotal ] = useSetting( 'placements.sidebar.show_total' );
	const [ overlap, setOverlap ] = useSetting( 'placements.sidebar.no_overlap' );
	const [ types, setTypes ] = useSetting( 'placements.sidebar.post_types' );
	return (
		<>
			<Segmented
				label={ __( 'Side', 'brigade-social-share' ) }
				value={ side }
				onChange={ setSide }
				options={ [
					[ 'left', __( 'Left', 'brigade-social-share' ) ],
					[ 'right', __( 'Right', 'brigade-social-share' ) ],
				] }
			/>
			<div className="bsa-grid-2">
				<TextField label={ __( 'Show after scrolling', 'brigade-social-share' ) } type="number" min="0" suffix="px" value={ offset } onChange={ ( v ) => setOffset( Number( v ) ) } />
				<TextField label={ __( 'Hide below', 'brigade-social-share' ) } type="number" min="0" suffix="px" value={ hideBelow } onChange={ ( v ) => setHideBelow( Number( v ) ) } />
			</div>
			<NetworksChoice base="placements.sidebar" />
			<DesignChoice base="placements.sidebar" />
			<div className="bsa-toggles">
				<ToggleRow label={ __( 'Show total count on top', 'brigade-social-share' ) } checked={ total } onChange={ setTotal } />
				<ToggleRow label={ __( 'Never overlap the content', 'brigade-social-share' ) } checked={ overlap } onChange={ setOverlap } />
			</div>
			<Checkboxes label={ __( 'Show on', 'brigade-social-share' ) } options={ boot.postTypes } value={ types } onChange={ setTypes } />
		</>
	);
}

export default function Placements() {
	const placements = useSelect( ( select ) => select( STORE ).get( 'placements' ) );
	const [ , setInline ] = useSetting( 'placements.inline.enabled' );
	const [ , setSidebar ] = useSetting( 'placements.sidebar.enabled' );
	const [ open, setOpen ] = useState( 'inline' );

	const positions = { above: __( 'Above content', 'brigade-social-share' ), below: __( 'Below content', 'brigade-social-share' ), both: __( 'Above and below', 'brigade-social-share' ) };
	/**
	 * Filter the placement cards. Add-ons use this to add their own placements.
	 *
	 * @param {Array}  cards      Card objects: { id, name, sub, on, set, illustration }.
	 * @param {Object} placements Current placements settings.
	 */
	const cards = applyFilters( 'brigadeShare.placementCards', [
		{ id: 'inline', name: __( 'Inline', 'brigade-social-share' ), sub: positions[ placements.inline.position ] + ' · ' + postTypeSummary( placements.inline.post_types ), on: placements.inline.enabled, set: setInline },
		{ id: 'sidebar', name: __( 'Floating sidebar', 'brigade-social-share' ), sub: postTypeSummary( placements.sidebar.post_types ), on: placements.sidebar.enabled, set: setSidebar },
	], placements );
	const current = cards.find( ( c ) => c.id === open );
	let Drawer = null;
	if ( current ) {
		if ( open === 'inline' ) {
			Drawer = InlineDrawer;
		} else if ( open === 'sidebar' ) {
			Drawer = SidebarDrawer;
		} else {
			/**
			 * Settings drawer for a placement that this plugin doesn't configure itself.
			 *
			 * @param {Function|null} Drawer Component to render.
			 * @param {string}        id     Placement id.
			 */
			Drawer = applyFilters( 'brigadeShare.placementDrawer', null, open );
		}
	}

	return (
		<div className="bsa-stack">
			<div>
				<h2 className="bsa-h1">{ __( 'Where buttons appear', 'brigade-social-share' ) }</h2>
				<p className="bsa-help">{ __( 'Turn on as many as you like. Each placement can use its own networks and design.', 'brigade-social-share' ) }</p>
			</div>
			<div className="bsa-row bsa-row--top">
				<div className="bsa-place-grid">
					{ cards.map( ( c ) => (
						<div key={ c.id } className={ 'bsa-place' + ( open === c.id ? ' is-open' : '' ) }>
							<Illustration kind={ c.illustration || c.id } />
							<div className="bsa-place__foot">
								<div className="bsa-place__text">
									<span className="bsa-strong">{ c.name }</span>
									<button type="button" className="bsa-link-btn bsa-help" aria-expanded={ open === c.id } onClick={ () => setOpen( c.id ) }>
										{ open === c.id ? __( 'Editing', 'brigade-social-share' ) : c.sub + ' · ' + __( 'Configure', 'brigade-social-share' ) }
									</button>
								</div>
								<Switch checked={ !! c.on } label={ c.name } disabled={ ! c.set } onChange={ ( v ) => c.set && c.set( v ) } />
							</div>
						</div>
					) ) }
				</div>
				{ Drawer && (
					<aside className="bsa-card bsa-drawer" aria-labelledby="bsa-drawer-head">
						<div className="bsa-card__head">
							<h2 id="bsa-drawer-head" className="bsa-h2">
								{ current.name }
							</h2>
							<button type="button" className="bsa-icon-btn" aria-label={ __( 'Close', 'brigade-social-share' ) } onClick={ () => setOpen( null ) }>
								{ Icon.close }
							</button>
						</div>
						<Drawer />
					</aside>
				) }
			</div>
		</div>
	);
}
