import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';
import { useSettingsAction } from '../store/autosave';
import { boot, ProBadge } from './ui';
import { ShareBar } from './LivePreview';

const SAMPLE = [ 'facebook', 'x', 'linkedin', 'whatsapp', 'copy' ];

export default function PresetPicker() {
	const settings = useSelect( ( select ) => select( STORE ).settings() );
	const action = useSettingsAction();
	const current = settings.design.preset;
	// Preview each preset with sample networks, all visible and without counts.
	const previewSettings = { ...settings, visible_count: 0 };

	return (
		<section className="bsa-card" aria-labelledby="bsa-presets-head">
			<div className="bsa-card__head">
				<div className="bsa-card__titles">
					<h2 id="bsa-presets-head" className="bsa-h2">
						{ __( 'Preset layouts', 'brigade-social-share' ) }
					</h2>
					<p className="bsa-help">{ __( 'Apply a shape, size, style and colors in one click. Everything stays editable afterwards.', 'brigade-social-share' ) }</p>
				</div>
			</div>
			<div className="bsa-presets">
				{ boot.presets.map( ( p, i ) => {
					const selected = current === p.id;
					const locked = ! p.available;
					return (
						<button
							key={ p.id }
							type="button"
							className={ 'bsa-preset' + ( selected ? ' is-selected' : '' ) }
							aria-pressed={ selected }
							disabled={ locked }
							onClick={ () => action( { path: '/brigade-share/v1/presets/apply', method: 'POST', data: { id: p.id } }, p.name + ' ' + __( 'applied.', 'brigade-social-share' ) ) }
						>
							<span className="bsa-preset__head">
								<span className="bsa-preset__num" aria-hidden="true">
									{ i + 1 }
								</span>
								<span className="bsa-preset__titles">
									<span className="bsa-strong">{ p.name }</span>
									<span className="bsa-help">{ p.desc }</span>
								</span>
								{ p.pro ? <ProBadge /> : null }
							</span>
							<span className="bsa-preset__demo" aria-hidden="true">
								<ShareBar decorative settings={ previewSettings } design={ { ...settings.design, ...p.design, show_count: p.id === 'total-icons', native_share: false, hover: 'none', animation: 'none' } } ids={ SAMPLE } title="" />
							</span>
							<span className="bsa-help">{ p.specs }</span>
						</button>
					);
				} ) }
			</div>
		</section>
	);
}
