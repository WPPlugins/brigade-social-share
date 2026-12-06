import { useState } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { STORE } from '../store';
import { useSettingsAction } from '../store/autosave';
import { boot, Badge, Card, Switch, Icon, useSetting } from '../components/ui';
import { allNetworks } from '../networks';
import CustomNetworkForm from '../components/CustomNetworkForm';

const DEVICES = [
	[ 'all', __( 'All devices', 'brigade-social-share' ) ],
	[ 'desktop', __( 'Desktop only', 'brigade-social-share' ) ],
	[ 'mobile', __( 'Mobile only', 'brigade-social-share' ) ],
];

function NetworkRow( { row, net, index, count, onMove, onChange, onRemove, onEdit, drag } ) {
	const onKey = ( e ) => {
		if ( e.key === 'ArrowUp' && index > 0 ) {
			e.preventDefault();
			onMove( index, index - 1 );
		} else if ( e.key === 'ArrowDown' && index < count - 1 ) {
			e.preventDefault();
			onMove( index, index + 1 );
		}
	};
	return (
		<li
			className={ 'bsa-net-row' + ( drag.over === index ? ' is-over' : '' ) + ( drag.from === index ? ' is-dragging' : '' ) }
			draggable
			onDragStart={ ( e ) => {
				e.dataTransfer.effectAllowed = 'move';
				drag.set( { from: index, over: index } );
			} }
			onDragOver={ ( e ) => {
				e.preventDefault();
				if ( drag.over !== index ) {
					drag.set( { ...drag, over: index } );
				}
			} }
			onDrop={ ( e ) => {
				e.preventDefault();
				if ( drag.from !== null ) {
					onMove( drag.from, index );
				}
				drag.set( { from: null, over: null } );
			} }
			onDragEnd={ () => drag.set( { from: null, over: null } ) }
		>
			<button
				type="button"
				className="bsa-icon-btn bsa-grip"
				onKeyDown={ onKey }
				/* translators: %s: network name */
				aria-label={ sprintf( __( 'Reorder %s. Use the up and down arrow keys.', 'brigade-social-share' ), net.name ) }
			>
				{ Icon.grip }
			</button>
			<Badge network={ net } />
			<label className="bsa-net-row__label">
				<span className="bsa-caption">
					{ net.custom
						? /* translators: %s: network name */ sprintf( __( '%s · custom', 'brigade-social-share' ), net.name )
						: /* translators: %s: network name */ sprintf( __( '%s label', 'brigade-social-share' ), net.name ) }
				</span>
				<input className="bsa-input" type="text" value={ row.label } placeholder={ net.label } onChange={ ( e ) => onChange( index, { label: e.target.value } ) } />
			</label>
			<select
				className="bsa-input bsa-net-row__device"
				value={ row.device }
				/* translators: %s: network name */
				aria-label={ sprintf( __( '%s shows on', 'brigade-social-share' ), net.name ) }
				onChange={ ( e ) => onChange( index, { device: e.target.value } ) }
			>
				{ DEVICES.map( ( [ v, l ] ) => (
					<option key={ v } value={ v }>
						{ l }
					</option>
				) ) }
			</select>
			{ net.custom && (
				<button type="button" className="bsa-link-btn bsa-net-row__edit" onClick={ () => onEdit( net.id ) }>
					{ __( 'Edit', 'brigade-social-share' ) }
				</button>
			) }
			{ /* translators: %s: network name */ }
			<button type="button" className="bsa-icon-btn bsa-net-row__remove" aria-label={ sprintf( __( 'Remove %s', 'brigade-social-share' ), net.name ) } onClick={ () => onRemove( index ) }>
				{ Icon.close }
			</button>
		</li>
	);
}

export default function Networks() {
	const settings = useSelect( ( select ) => select( STORE ).settings() );
	const { set } = useDispatch( STORE );
	const action = useSettingsAction();
	const [ visible, setVisible ] = useSetting( 'visible_count' );
	const [ query, setQuery ] = useState( '' );
	const [ editing, setEditing ] = useState( null ); // null | 'new' | custom id
	const [ drag, setDrag ] = useState( { from: null, over: null } );

	const registry = allNetworks( settings );
	const active = settings.networks;
	const activeIds = active.map( ( n ) => n.id );
	const custom = settings.custom_networks;
	const atLimit = custom.length >= boot.customLimit;
	const list = Object.values( registry ).filter( ( n ) => ! n.custom && n.name.toLowerCase().includes( query.trim().toLowerCase() ) );

	const setList = ( next ) => set( 'networks', next );
	const toggle = ( id ) => setList( activeIds.includes( id ) ? active.filter( ( n ) => n.id !== id ) : [ ...active, { id, label: '', device: id === 'native' ? 'mobile' : 'all' } ] );
	const move = ( from, to ) => {
		if ( from === to ) {
			return;
		}
		const next = [ ...active ];
		next.splice( to, 0, next.splice( from, 1 )[ 0 ] );
		setList( next );
	};
	const change = ( i, patch ) => setList( active.map( ( n, j ) => ( j === i ? { ...n, ...patch } : n ) ) );
	const remove = ( i ) => {
		const id = active[ i ].id;
		if ( registry[ id ]?.custom ) {
			action( { path: `/brigade-share/v1/networks/custom/${ id }`, method: 'DELETE' }, __( 'Custom button removed.', 'brigade-social-share' ) );
			return;
		}
		setList( active.filter( ( _, j ) => j !== i ) );
	};

	return (
		<div className="bsa-row">
			<Card className="bsa-grow-3" title={ __( 'All networks', 'brigade-social-share' ) } help={ __( 'Turn a network on to add it to your buttons.', 'brigade-social-share' ) } headingId="bsa-avail-head">
				<label className="bsa-search">
					{ Icon.search }
					<span className="screen-reader-text">{ __( 'Search networks', 'brigade-social-share' ) }</span>
					<input type="search" placeholder={ __( 'Search networks', 'brigade-social-share' ) } value={ query } onChange={ ( e ) => setQuery( e.target.value ) } />
				</label>
				<div className="bsa-net-grid">
					{ list.map( ( n ) => {
						const on = activeIds.includes( n.id );
						return (
							<div key={ n.id } className={ 'bsa-net-card' + ( on ? ' is-on' : '' ) }>
								<Badge network={ n } />
								<span className="bsa-net-card__name">
									{ n.name }
									{ n.note && <span className="bsa-net-card__note">{ n.note }</span> }
								</span>
								<Switch small checked={ on } label={ n.name } onChange={ () => toggle( n.id ) } />
							</div>
						);
					} ) }
					<button type="button" className="bsa-net-card bsa-net-card--add" disabled={ atLimit && editing !== 'new' } onClick={ () => setEditing( 'new' ) }>
						<span className="bsa-net-card__plus" aria-hidden="true">
							+
						</span>
						<span>{ atLimit ? __( 'Custom button limit reached', 'brigade-social-share' ) : __( 'Add custom button', 'brigade-social-share' ) }</span>
					</button>
				</div>
				{ editing && (
					<CustomNetworkForm
						key={ editing }
						network={ editing === 'new' ? null : custom.find( ( c ) => c.id === editing ) }
						onDone={ () => setEditing( null ) }
					/>
				) }
			</Card>

			<Card
				className="bsa-grow-2"
				title={
					<>
						{ __( 'Your buttons', 'brigade-social-share' ) } <span className="bsa-muted">({ active.length })</span>
					</>
				}
				help={ __( 'Drag to reorder. The first ones show first on small screens.', 'brigade-social-share' ) }
				headingId="bsa-active-head"
			>
				<ul className="bsa-net-list">
					{ active.map( ( row, i ) =>
						registry[ row.id ] ? (
							<NetworkRow
								key={ row.id }
								row={ row }
								net={ registry[ row.id ] }
								index={ i }
								count={ active.length }
								onMove={ move }
								onChange={ change }
								onRemove={ remove }
								onEdit={ setEditing }
								drag={ { ...drag, set: setDrag } }
							/>
						) : null
					) }
				</ul>
				{ ! active.length && <p className="bsa-help">{ __( 'No buttons yet. Turn on a network on the left.', 'brigade-social-share' ) }</p> }

				<div className="bsa-inline-field">
					<label htmlFor="bsa-visible">
						<span className="bsa-strong">{ __( 'Visible buttons before “More”', 'brigade-social-share' ) }</span>
						<span className="bsa-help">{ __( 'The rest open from a + button.', 'brigade-social-share' ) }</span>
					</label>
					<select id="bsa-visible" className="bsa-input bsa-input--auto" value={ visible } onChange={ ( e ) => setVisible( Number( e.target.value ) ) }>
						{ [ 3, 4, 5, 6, 8 ].map( ( n ) => (
							<option key={ n } value={ n }>
								{ n }
							</option>
						) ) }
						<option value={ 0 }>{ __( 'Show all', 'brigade-social-share' ) }</option>
					</select>
				</div>

				{ activeIds.includes( 'mastodon' ) && (
					<div className="bsa-note">
						<Badge network={ registry.mastodon } size={ 28 } />
						<p>
							<strong>Mastodon</strong> { __( 'has no single share address. Visitors pick their server once in a small popup and the plugin remembers it on their device.', 'brigade-social-share' ) }
						</p>
					</div>
				) }
			</Card>
		</div>
	);
}
