/**
 * Small Donix-styled building blocks shared by every tab.
 */
import { useSelect, useDispatch } from '@wordpress/data';
import { useInstanceId } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';

export const boot = window.brigadeShareBoot || {};

/** Read and write one setting by dotted path. */
export function useSetting( path ) {
	const value = useSelect( ( select ) => select( STORE ).get( path ), [ path ] );
	const { set } = useDispatch( STORE );
	return [ value, ( v ) => set( path, v ) ];
}

export function Switch( { checked, onChange, label, disabled, small } ) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={ !! checked }
			aria-label={ label }
			disabled={ disabled }
			className={ 'bsa-switch' + ( small ? ' bsa-switch--small' : '' ) }
			onClick={ () => onChange( ! checked ) }
		>
			<span className="bsa-switch__knob" />
		</button>
	);
}

/** Row with title, help text and a switch on the right (Design tab toggles). */
export function ToggleRow( { label, help, checked, onChange, disabled } ) {
	return (
		<div className="bsa-toggle-row">
			<div className="bsa-toggle-row__text">
				<span className="bsa-strong">{ label }</span>
				{ help && <span className="bsa-help">{ help }</span> }
			</div>
			<Switch checked={ checked } onChange={ onChange } label={ label } disabled={ disabled } />
		</div>
	);
}

export function Segmented( { label, options, value, onChange, columns } ) {
	const id = useInstanceId( Segmented, 'bsa-seg' );
	return (
		<div className="bsa-field">
			{ label && (
				<span className="bsa-label" id={ id }>
					{ label }
				</span>
			) }
			<div
				className="bsa-seg"
				role="group"
				aria-labelledby={ label ? id : undefined }
				style={ { '--cols': columns || options.length } }
			>
				{ options.map( ( [ v, text ] ) => (
					<button key={ v } type="button" aria-pressed={ v === value } className="bsa-seg__btn" onClick={ () => onChange( v ) }>
						{ text }
					</button>
				) ) }
			</div>
		</div>
	);
}

export function SelectField( { label, value, onChange, options, help, hideLabel } ) {
	const id = useInstanceId( SelectField, 'bsa-select' );
	return (
		<div className="bsa-field">
			<label htmlFor={ id } className={ hideLabel ? 'screen-reader-text' : 'bsa-label' }>
				{ label }
			</label>
			<select id={ id } className="bsa-input" value={ value } onChange={ ( e ) => onChange( e.target.value ) }>
				{ options.map( ( [ v, text ] ) => (
					<option key={ v } value={ v }>
						{ text }
					</option>
				) ) }
			</select>
			{ help && <span className="bsa-help">{ help }</span> }
		</div>
	);
}

export function TextField( { label, value, onChange, help, suffix, type = 'text', ...rest } ) {
	const id = useInstanceId( TextField, 'bsa-text' );
	return (
		<div className="bsa-field">
			<label htmlFor={ id } className="bsa-label">
				{ label }
			</label>
			<span className={ suffix ? 'bsa-input-wrap' : undefined }>
				<input id={ id } type={ type } className="bsa-input" value={ value ?? '' } onChange={ ( e ) => onChange( e.target.value ) } { ...rest } />
				{ suffix && <span className="bsa-suffix">{ suffix }</span> }
			</span>
			{ help && <span className="bsa-help">{ help }</span> }
		</div>
	);
}

export function Checkboxes( { label, options, value = [], onChange } ) {
	const toggle = ( v ) => onChange( value.includes( v ) ? value.filter( ( x ) => x !== v ) : [ ...value, v ] );
	return (
		<fieldset className="bsa-field bsa-checks">
			<legend className="bsa-label">{ label }</legend>
			<div className="bsa-checks__list">
				{ options.map( ( o ) => (
					<label key={ o.value } className="bsa-check">
						<input type="checkbox" checked={ value.includes( o.value ) } onChange={ () => toggle( o.value ) } />
						<span>{ o.label }</span>
					</label>
				) ) }
			</div>
		</fieldset>
	);
}

export function ProBadge() {
	return <span className="bsa-pro">{ __( 'PRO', 'brigade-social-share' ) }</span>;
}

export function Badge( { network, size = 34 } ) {
	return (
		<span className="bsa-badge" aria-hidden="true" style={ { background: network.color, width: size, height: size } }>
			{ network.icon?.type === 'svg' && network.icon.paths?.length ? (
				<svg viewBox={ network.icon.viewBox } width="16" height="16" fill="currentColor">
					{ network.icon.paths.map( ( d, i ) => (
						<path key={ i } d={ d } />
					) ) }
				</svg>
			) : (
				network.glyph
			) }
		</span>
	);
}

export function Card( { title, help, children, className = '', headingId, actions } ) {
	return (
		<section className={ 'bsa-card ' + className } aria-labelledby={ headingId }>
			{ ( title || actions ) && (
				<div className="bsa-card__head">
					<div className="bsa-card__titles">
						{ title && (
							<h2 id={ headingId } className="bsa-h2">
								{ title }
							</h2>
						) }
						{ help && <p className="bsa-help">{ help }</p> }
					</div>
					{ actions }
				</div>
			) }
			{ children }
		</section>
	);
}

export const Icon = {
	check: (
		<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			<path d="M5 12l5 5L20 7" />
		</svg>
	),
	close: (
		<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
			<path d="M6 6l12 12M18 6L6 18" />
		</svg>
	),
	search: (
		<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
			<circle cx="11" cy="11" r="7" />
			<path d="M20 20l-3.5-3.5" />
		</svg>
	),
	grip: (
		<svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor" aria-hidden="true">
			<circle cx="4" cy="4" r="1.8" />
			<circle cx="10" cy="4" r="1.8" />
			<circle cx="4" cy="10" r="1.8" />
			<circle cx="10" cy="10" r="1.8" />
			<circle cx="4" cy="16" r="1.8" />
			<circle cx="10" cy="16" r="1.8" />
		</svg>
	),
};
