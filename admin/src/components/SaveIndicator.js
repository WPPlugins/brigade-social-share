import { useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';
import { Icon } from './ui';

/** Saving… → All changes saved → Couldn't save – Retry. */
export default function SaveIndicator() {
	const status = useSelect( ( select ) => select( STORE ).status() );
	const { retry } = useDispatch( STORE );

	if ( status === 'error' ) {
		return (
			<span className="bsa-save bsa-save--error" role="status">
				{ __( 'Couldn’t save', 'brigade-social-share' ) } –{ ' ' }
				<button type="button" className="bsa-save__retry" onClick={ retry }>
					{ __( 'Retry', 'brigade-social-share' ) }
				</button>
			</span>
		);
	}
	if ( status === 'saving' || status === 'dirty' ) {
		return (
			<span className="bsa-save bsa-save--saving" role="status">
				<span className="bsa-spinner" aria-hidden="true" />
				{ __( 'Saving…', 'brigade-social-share' ) }
			</span>
		);
	}
	return (
		<span className="bsa-save" role="status">
			{ Icon.check }
			{ __( 'All changes saved', 'brigade-social-share' ) }
		</span>
	);
}
