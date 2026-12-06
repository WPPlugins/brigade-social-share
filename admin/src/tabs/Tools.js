import apiFetch from '@wordpress/api-fetch';
import { useRef, useState } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { Modal } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';
import { useSettingsAction } from '../store/autosave';
import { boot, Card, ToggleRow, useSetting } from '../components/ui';

export default function Tools() {
	const { toast } = useDispatch( STORE );
	const action = useSettingsAction();
	const file = useRef();
	const [ confirming, setConfirming ] = useState( false );
	const [ wipe, setWipe ] = useSetting( 'tools.delete_on_uninstall' );

	const exportJson = async () => {
		try {
			const data = await apiFetch( { path: '/brigade-share/v1/settings/export' } );
			const url = URL.createObjectURL( new Blob( [ JSON.stringify( data, null, 2 ) ], { type: 'application/json' } ) );
			const a = document.createElement( 'a' );
			a.href = url;
			a.download = `brigade-share-settings-${ new Date().toISOString().slice( 0, 10 ) }.json`;
			a.click();
			URL.revokeObjectURL( url );
			toast( __( 'Settings exported.', 'brigade-social-share' ), 'success' );
		} catch ( e ) {
			toast( e.message, 'error' );
		}
	};

	const importJson = async ( e ) => {
		const f = e.target.files?.[ 0 ];
		e.target.value = '';
		if ( ! f ) {
			return;
		}
		let data;
		try {
			data = JSON.parse( await f.text() );
		} catch {
			toast( __( 'That file is not valid JSON.', 'brigade-social-share' ), 'error' );
			return;
		}
		action( { path: '/brigade-share/v1/settings/import', method: 'POST', data: { data } }, __( 'Settings imported.', 'brigade-social-share' ) );
	};

	const copyDebug = async () => {
		try {
			await window.navigator.clipboard.writeText( boot.debug );
			toast( __( 'Debug info copied.', 'brigade-social-share' ), 'success' );
		} catch {
			toast( __( 'Couldn’t copy. Select the text and copy it instead.', 'brigade-social-share' ), 'error' );
		}
	};

	return (
		<div className="bsa-row bsa-row--top">
			<Card className="bsa-grow-1" title={ __( 'Backup and restore', 'brigade-social-share' ) } headingId="bsa-backup-head">
				<div className="bsa-stack">
					<div className="bsa-tool">
						<div>
							<span className="bsa-strong">{ __( 'Export settings', 'brigade-social-share' ) }</span>
							<span className="bsa-help">{ __( 'Download all settings and custom buttons as a JSON file.', 'brigade-social-share' ) }</span>
						</div>
						<button type="button" className="bsa-btn bsa-btn--outline" onClick={ exportJson }>
							{ __( 'Export', 'brigade-social-share' ) }
						</button>
					</div>
					<div className="bsa-tool">
						<div>
							<span className="bsa-strong">{ __( 'Import settings', 'brigade-social-share' ) }</span>
							<span className="bsa-help">{ __( 'Replaces your current settings with an exported file.', 'brigade-social-share' ) }</span>
						</div>
						<input ref={ file } type="file" accept="application/json,.json" className="screen-reader-text" onChange={ importJson } id="bsa-import" />
						<button type="button" className="bsa-btn bsa-btn--outline" onClick={ () => file.current.click() }>
							{ __( 'Import', 'brigade-social-share' ) }
						</button>
					</div>
					<div className="bsa-tool">
						<div>
							<span className="bsa-strong">{ __( 'Reset to defaults', 'brigade-social-share' ) }</span>
							<span className="bsa-help">{ __( 'Click analytics are kept.', 'brigade-social-share' ) }</span>
						</div>
						<button type="button" className="bsa-btn bsa-btn--danger" onClick={ () => setConfirming( true ) }>
							{ __( 'Reset', 'brigade-social-share' ) }
						</button>
					</div>
					<div className="bsa-toggles">
						<ToggleRow
							label={ __( 'Delete all data on uninstall', 'brigade-social-share' ) }
							help={ __( 'Removes settings, analytics and per-post overrides when you delete the plugin.', 'brigade-social-share' ) }
							checked={ wipe }
							onChange={ setWipe }
						/>
					</div>
				</div>
			</Card>

			<Card className="bsa-grow-1" title={ __( 'Debug info', 'brigade-social-share' ) } help={ __( 'Paste this into a support request.', 'brigade-social-share' ) } headingId="bsa-debug-head">
				<label htmlFor="bsa-debug" className="screen-reader-text">
					{ __( 'Debug info', 'brigade-social-share' ) }
				</label>
				<textarea id="bsa-debug" className="bsa-input bsa-input--mono bsa-debug" readOnly value={ boot.debug } rows={ 7 } />
				<div>
					<button type="button" className="bsa-btn bsa-btn--outline" onClick={ copyDebug }>
						{ __( 'Copy debug info', 'brigade-social-share' ) }
					</button>
				</div>
			</Card>

			{ confirming && (
				<Modal title={ __( 'Reset all settings?', 'brigade-social-share' ) } onRequestClose={ () => setConfirming( false ) } className="bsa-modal">
					<p>{ __( 'Networks, placements, design and display rules go back to their defaults. Custom buttons are removed. This can’t be undone, so export first if you might want them back.', 'brigade-social-share' ) }</p>
					<div className="bsa-modal__actions">
						<button type="button" className="bsa-btn bsa-btn--ghost" onClick={ () => setConfirming( false ) }>
							{ __( 'Cancel', 'brigade-social-share' ) }
						</button>
						<button
							type="button"
							className="bsa-btn bsa-btn--danger"
							onClick={ async () => {
								setConfirming( false );
								await action( { path: '/brigade-share/v1/settings/reset', method: 'POST' }, __( 'Settings reset to defaults.', 'brigade-social-share' ) );
							} }
						>
							{ __( 'Reset settings', 'brigade-social-share' ) }
						</button>
					</div>
				</Modal>
			) }
		</div>
	);
}
