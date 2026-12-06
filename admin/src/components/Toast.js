import { useEffect } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';
import { Icon } from './ui';

function Toast( { toast } ) {
	const { dismissToast } = useDispatch( STORE );
	useEffect( () => {
		const t = setTimeout( () => dismissToast( toast.id ), toast.kind === 'error' ? 6000 : 3000 );
		return () => clearTimeout( t );
	}, [ toast.id ] );
	return (
		<div className={ 'bsa-toast bsa-toast--' + toast.kind }>
			{ toast.kind !== 'error' && Icon.check }
			<span>{ toast.message }</span>
			<button type="button" className="bsa-toast__close" aria-label={ __( 'Dismiss', 'brigade-social-share' ) } onClick={ () => dismissToast( toast.id ) }>
				{ Icon.close }
			</button>
		</div>
	);
}

export default function Toasts() {
	const toasts = useSelect( ( select ) => select( STORE ).toasts() );
	return (
		<div className="bsa-toasts" role="status" aria-live="polite">
			{ toasts.map( ( t ) => (
				<Toast key={ t.id } toast={ t } />
			) ) }
		</div>
	);
}
