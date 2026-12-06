import apiFetch from '@wordpress/api-fetch';
import { useEffect, useRef } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { STORE } from './index';

const DELAY = 600;

/**
 * Debounced partial saves, optimistic rollback on failure, and an
 * unsaved-changes guard while anything is pending.
 */
export function useAutosave() {
	const { pending, status, hasUnsaved } = useSelect( ( select ) => ( {
		pending: select( STORE ).pending(),
		status: select( STORE ).status(),
		hasUnsaved: select( STORE ).hasUnsaved(),
	} ) );
	const { saveStart, saveSuccess, saveError, toast } = useDispatch( STORE );
	const timer = useRef();
	const inFlight = useRef( false );

	useEffect( () => {
		if ( ! Object.keys( pending ).length || status === 'error' ) {
			return;
		}
		clearTimeout( timer.current );
		timer.current = setTimeout( async () => {
			if ( inFlight.current ) {
				return;
			}
			inFlight.current = true;
			const partial = pending;
			saveStart();
			try {
				const settings = await apiFetch( { path: '/brigade-share/v1/settings', method: 'POST', data: { settings: partial } } );
				saveSuccess( settings );
			} catch ( e ) {
				saveError( partial );
				toast( e?.message || __( 'Couldn’t save your change.', 'brigade-social-share' ), 'error' );
			}
			inFlight.current = false;
		}, DELAY );
		return () => clearTimeout( timer.current );
	}, [ pending, status ] );

	useEffect( () => {
		const guard = ( e ) => {
			if ( hasUnsaved ) {
				e.preventDefault();
				e.returnValue = '';
			}
		};
		window.addEventListener( 'beforeunload', guard );
		return () => window.removeEventListener( 'beforeunload', guard );
	}, [ hasUnsaved ] );
}

/** Shorthand for one-off AJAX actions that return full settings. */
export function useSettingsAction() {
	const { receive, toast } = useDispatch( STORE );
	return async ( request, success ) => {
		try {
			const settings = await apiFetch( request );
			receive( settings );
			if ( success ) {
				toast( success, 'success' );
			}
			return settings;
		} catch ( e ) {
			toast( e?.message || __( 'Something went wrong.', 'brigade-social-share' ), 'error' );
			return null;
		}
	};
}
