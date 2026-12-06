/**
 * Settings store. Every change is applied optimistically and queued as a
 * partial update; useAutosave() flushes the queue to POST /settings.
 */
import { createReduxStore, register } from '@wordpress/data';

export const STORE = 'brigade-share/settings';

const boot = window.brigadeShareBoot || {};

const isObject = ( v ) => v && typeof v === 'object' && ! Array.isArray( v );

/** Deep merge where plain objects merge and arrays/scalars replace. */
export function merge( base, partial ) {
	const out = { ...base };
	Object.keys( partial ).forEach( ( key ) => {
		out[ key ] = isObject( partial[ key ] ) && isObject( base[ key ] ) ? merge( base[ key ], partial[ key ] ) : partial[ key ];
	} );
	return out;
}

/** 'design.shape', 'square' → { design: { shape: 'square' } } */
export function pathToPartial( path, value ) {
	return path
		.split( '.' )
		.reverse()
		.reduce( ( acc, key ) => ( { [ key ]: acc } ), value );
}

export function getPath( obj, path ) {
	return path.split( '.' ).reduce( ( node, key ) => ( node == null ? undefined : node[ key ] ), obj );
}

const DEFAULT_STATE = {
	settings: boot.settings || {},
	saved: boot.settings || {},
	pending: {},
	failed: null,
	status: 'saved', // saving | saved | error | dirty
	toasts: [],
};

let toastId = 0;

const actions = {
	set( path, value ) {
		return { type: 'SET', partial: pathToPartial( path, value ) };
	},
	patch( partial ) {
		return { type: 'SET', partial };
	},
	/** Replace everything with a server response (presets, imports, custom buttons). */
	receive( settings ) {
		return { type: 'RECEIVE', settings };
	},
	saveStart() {
		return { type: 'SAVE_START' };
	},
	saveSuccess( settings ) {
		return { type: 'SAVE_SUCCESS', settings };
	},
	saveError( partial ) {
		return { type: 'SAVE_ERROR', partial };
	},
	retry() {
		return { type: 'RETRY' };
	},
	toast( message, kind = 'info' ) {
		return { type: 'TOAST', toast: { id: ++toastId, message, kind } };
	},
	dismissToast( id ) {
		return { type: 'DISMISS_TOAST', id };
	},
};

function reducer( state = DEFAULT_STATE, action ) {
	switch ( action.type ) {
		case 'SET':
			return {
				...state,
				settings: merge( state.settings, action.partial ),
				pending: merge( state.pending, action.partial ),
				status: 'dirty',
			};
		case 'RECEIVE':
			return { ...state, settings: action.settings, saved: action.settings, pending: {}, status: 'saved', failed: null };
		case 'SAVE_START':
			return { ...state, pending: {}, status: 'saving' };
		case 'SAVE_SUCCESS': {
			const dirty = Object.keys( state.pending ).length > 0;
			return {
				...state,
				saved: action.settings,
				// Keep edits made while the request was in flight.
				settings: dirty ? merge( action.settings, state.pending ) : action.settings,
				status: dirty ? 'dirty' : 'saved',
				failed: null,
			};
		}
		case 'SAVE_ERROR':
			return {
				...state,
				settings: merge( state.saved, state.pending ),
				failed: merge( action.partial, state.failed || {} ),
				status: 'error',
			};
		case 'RETRY':
			return state.failed
				? { ...state, settings: merge( state.settings, state.failed ), pending: merge( state.failed, state.pending ), failed: null, status: 'dirty' }
				: state;
		case 'TOAST':
			return { ...state, toasts: [ ...state.toasts.slice( -2 ), action.toast ] };
		case 'DISMISS_TOAST':
			return { ...state, toasts: state.toasts.filter( ( t ) => t.id !== action.id ) };
	}
	return state;
}

const selectors = {
	settings: ( state ) => state.settings,
	get: ( state, path ) => getPath( state.settings, path ),
	pending: ( state ) => state.pending,
	status: ( state ) => state.status,
	toasts: ( state ) => state.toasts,
	hasUnsaved: ( state ) => Object.keys( state.pending ).length > 0 || state.status === 'saving' || state.status === 'error',
};

export const store = createReduxStore( STORE, { reducer, actions, selectors } );
register( store );
