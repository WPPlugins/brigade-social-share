import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { STORE } from '../store';
import { Segmented, SelectField, ToggleRow, useSetting } from '../components/ui';
import LivePreview from '../components/LivePreview';
import PresetPicker from '../components/PresetPicker';
import { SHAPES, SIZES } from './Placements';
import { accessible, contrastWithWhite, isValidHex } from '../networks';

const STYLES = [
	[ 'solid', __( 'Solid', 'brigade-social-share' ) ],
	[ 'outline', __( 'Outline', 'brigade-social-share' ) ],
	[ 'minimal', __( 'Minimal', 'brigade-social-share' ) ],
	[ 'tint', __( 'Soft tint', 'brigade-social-share' ) ],
	[ 'tiles', __( 'Tiles', 'brigade-social-share' ) ],
];

export default function Design() {
	const settings = useSelect( ( select ) => select( STORE ).settings() );
	const d = settings.design;
	const [ , setDesign ] = useSetting( 'design' );
	// Any manual change means the design no longer matches a preset.
	const set = ( key ) => ( value ) => setDesign( { [ key ]: value, preset: 'custom' } );
	const [ device, setDevice ] = useState( 'desktop' );
	const [ placement, setPlacement ] = useState( settings.placements.inline.position === 'above' ? 'above' : 'below' );

	const color = d.custom_color;
	const lowContrast = d.color_mode === 'custom' && isValidHex( color ) && contrastWithWhite( color ) < 4.5;

	return (
		<div className="bsa-stack">
			<PresetPicker />
			<div className="bsa-row bsa-row--top">
				<section className="bsa-card bsa-grow-2 bsa-stack" aria-labelledby="bsa-design-head">
					<div>
						<h2 id="bsa-design-head" className="bsa-h2">
							{ __( 'Button design', 'brigade-social-share' ) }
						</h2>
						<p className="bsa-help">{ __( 'Applies to every placement unless a placement overrides it.', 'brigade-social-share' ) }</p>
					</div>
					<Segmented label={ __( 'Shape', 'brigade-social-share' ) } options={ SHAPES } value={ d.shape } onChange={ set( 'shape' ) } />
					<Segmented label={ __( 'Size', 'brigade-social-share' ) } options={ SIZES } value={ d.size } onChange={ set( 'size' ) } />
					<Segmented label={ __( 'Style', 'brigade-social-share' ) } options={ STYLES } value={ d.style } onChange={ set( 'style' ) } columns={ 3 } />
					<Segmented
						label={ __( 'Layout', 'brigade-social-share' ) }
						options={ [
							[ 'auto', __( 'Fit content', 'brigade-social-share' ) ],
							[ 'fill', __( 'Full width', 'brigade-social-share' ) ],
						] }
						value={ d.layout }
						onChange={ set( 'layout' ) }
					/>
					<SelectField
						label={ __( 'Colors', 'brigade-social-share' ) }
						value={ d.color_mode }
						onChange={ set( 'color_mode' ) }
						options={ [
							[ 'brand', __( 'Brand colors (accessible shades)', 'brigade-social-share' ) ],
							[ 'custom', __( 'One custom color', 'brigade-social-share' ) ],
							[ 'mono', __( 'Monochrome', 'brigade-social-share' ) ],
						] }
					/>
					{ d.color_mode === 'custom' && (
						<div className="bsa-field">
							<label className="bsa-label" htmlFor="bsa-design-color">
								{ __( 'Button color', 'brigade-social-share' ) }
							</label>
							<span className="bsa-color">
								<input type="color" value={ isValidHex( color ) ? color : '#232439' } onChange={ ( e ) => set( 'custom_color' )( e.target.value ) } aria-label={ __( 'Pick a color', 'brigade-social-share' ) } />
								<input id="bsa-design-color" className="bsa-input bsa-input--mono" type="text" value={ color } onChange={ ( e ) => set( 'custom_color' )( e.target.value ) } />
							</span>
							{ lowContrast && (
								<span className="bsa-help">
									{ __( 'White text is hard to read on this color, so buttons use a darker shade:', 'brigade-social-share' ) } <code>{ accessible( color ) }</code>
								</span>
							) }
						</div>
					) }
					<Segmented
						label={ __( 'Hover effect', 'brigade-social-share' ) }
						columns={ 5 }
						options={ [
							[ 'lift', __( 'Lift', 'brigade-social-share' ) ],
							[ 'darken', __( 'Darken', 'brigade-social-share' ) ],
							[ 'grow', __( 'Grow', 'brigade-social-share' ) ],
							[ 'shine', __( 'Shine', 'brigade-social-share' ) ],
							[ 'none', __( 'None', 'brigade-social-share' ) ],
						] }
						value={ d.hover }
						onChange={ set( 'hover' ) }
					/>
					<SelectField
						label={ __( 'Animation', 'brigade-social-share' ) }
						value={ d.animation }
						onChange={ set( 'animation' ) }
						help={ __( 'Entrance, click and copy-link effects. Always off for visitors who prefer reduced motion.', 'brigade-social-share' ) }
						options={ [
							[ 'none', __( 'None', 'brigade-social-share' ) ],
							[ 'subtle', __( 'Subtle', 'brigade-social-share' ) ],
							[ 'lively', __( 'Lively', 'brigade-social-share' ) ],
						] }
					/>
					<div className="bsa-toggles">
						<ToggleRow label={ __( 'Show labels', 'brigade-social-share' ) } help={ __( 'Hidden automatically for circle buttons.', 'brigade-social-share' ) } checked={ d.labels } onChange={ set( 'labels' ) } />
						<ToggleRow label={ __( 'Show total share count', 'brigade-social-share' ) } help={ __( 'Uses the clicks counted on your site.', 'brigade-social-share' ) } checked={ d.show_count } onChange={ set( 'show_count' ) } />
						<ToggleRow label={ __( 'Native share on mobile', 'brigade-social-share' ) } help={ __( 'Adds the phone’s own share sheet as the “More” button.', 'brigade-social-share' ) } checked={ d.native_share } onChange={ set( 'native_share' ) } />
					</div>
				</section>

				<section className="bsa-card bsa-card--flush bsa-grow-3" aria-labelledby="bsa-preview-head">
					<div className="bsa-preview-bar">
						<h2 id="bsa-preview-head" className="bsa-h3 bsa-grow">
							{ __( 'Live preview', 'brigade-social-share' ) }
						</h2>
						<div className="bsa-seg bsa-seg--inline" role="group" aria-label={ __( 'Preview device', 'brigade-social-share' ) }>
							{ [
								[ 'desktop', __( 'Desktop', 'brigade-social-share' ) ],
								[ 'mobile', __( 'Mobile', 'brigade-social-share' ) ],
							].map( ( [ v, l ] ) => (
								<button key={ v } type="button" className="bsa-seg__btn" aria-pressed={ device === v } onClick={ () => setDevice( v ) }>
									{ l }
								</button>
							) ) }
						</div>
						<SelectField
							hideLabel
							label={ __( 'Preview placement', 'brigade-social-share' ) }
							value={ placement }
							onChange={ setPlacement }
							options={ [
								[ 'below', __( 'Inline · below content', 'brigade-social-share' ) ],
								[ 'above', __( 'Inline · above content', 'brigade-social-share' ) ],
								[ 'sidebar', __( 'Floating sidebar', 'brigade-social-share' ) ],
							] }
						/>
					</div>
					<div className="bsa-preview-stage">
						<LivePreview settings={ settings } design={ d } device={ device } placement={ placement } />
					</div>
					<p className="bsa-preview-note">{ __( 'The preview uses the same markup and CSS your visitors get. Share totals show sample numbers here.', 'brigade-social-share' ) }</p>
				</section>
			</div>
		</div>
	);
}
