import { registerBlockType } from '@wordpress/blocks';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, TextControl, FormTokenField, SelectControl } from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';

const IDS = [ 'facebook', 'x', 'linkedin', 'whatsapp', 'pinterest', 'reddit', 'telegram', 'threads', 'bluesky', 'mastodon', 'email', 'copy', 'print', 'native' ];
const SAVED = [ '', __( 'Saved design', 'brigade-social-share' ) ];

// Same option names as the [brigade_share] shortcode; empty means "use the saved design".
const OPTIONS = {
	preset: [ SAVED, [ 'classic', __( 'Classic', 'brigade-social-share' ) ], [ 'minimal', __( 'Minimal icons', 'brigade-social-share' ) ], [ 'bubbles', __( 'Bubbles', 'brigade-social-share' ) ], [ 'outline', __( 'Outline', 'brigade-social-share' ) ], [ 'monochrome', __( 'Monochrome', 'brigade-social-share' ) ], [ 'full-width', __( 'Full width', 'brigade-social-share' ) ] ],
	shape: [ SAVED, [ 'square', __( 'Square', 'brigade-social-share' ) ], [ 'rounded', __( 'Rounded', 'brigade-social-share' ) ], [ 'circle', __( 'Circle', 'brigade-social-share' ) ], [ 'pill', __( 'Pill', 'brigade-social-share' ) ] ],
	size: [ SAVED, [ 's', __( 'Small', 'brigade-social-share' ) ], [ 'm', __( 'Medium', 'brigade-social-share' ) ], [ 'l', __( 'Large', 'brigade-social-share' ) ] ],
	style: [ SAVED, [ 'solid', __( 'Solid', 'brigade-social-share' ) ], [ 'outline', __( 'Outline', 'brigade-social-share' ) ], [ 'minimal', __( 'Minimal', 'brigade-social-share' ) ], [ 'tint', __( 'Soft tint', 'brigade-social-share' ) ], [ 'tiles', __( 'Tiles', 'brigade-social-share' ) ] ],
	layout: [ SAVED, [ 'auto', __( 'Fit content', 'brigade-social-share' ) ], [ 'fill', __( 'Full width', 'brigade-social-share' ) ] ],
	colors: [ SAVED, [ 'brand', __( 'Brand colors', 'brigade-social-share' ) ], [ 'custom', __( 'One custom color', 'brigade-social-share' ) ], [ 'mono', __( 'Monochrome', 'brigade-social-share' ) ] ],
	hover: [ SAVED, [ 'lift', __( 'Lift', 'brigade-social-share' ) ], [ 'darken', __( 'Darken', 'brigade-social-share' ) ], [ 'grow', __( 'Grow', 'brigade-social-share' ) ], [ 'shine', __( 'Shine', 'brigade-social-share' ) ], [ 'none', __( 'None', 'brigade-social-share' ) ] ],
	animation: [ SAVED, [ 'none', __( 'None', 'brigade-social-share' ) ], [ 'subtle', __( 'Subtle', 'brigade-social-share' ) ], [ 'lively', __( 'Lively', 'brigade-social-share' ) ] ],
	labels: [ SAVED, [ 'yes', __( 'Show', 'brigade-social-share' ) ], [ 'no', __( 'Hide', 'brigade-social-share' ) ] ],
	count: [ SAVED, [ 'yes', __( 'Show', 'brigade-social-share' ) ], [ 'no', __( 'Hide', 'brigade-social-share' ) ] ],
};

const LABELS = {
	preset: __( 'Preset', 'brigade-social-share' ),
	shape: __( 'Shape', 'brigade-social-share' ),
	size: __( 'Size', 'brigade-social-share' ),
	style: __( 'Style', 'brigade-social-share' ),
	layout: __( 'Layout', 'brigade-social-share' ),
	colors: __( 'Colors', 'brigade-social-share' ),
	hover: __( 'Hover effect', 'brigade-social-share' ),
	animation: __( 'Animation', 'brigade-social-share' ),
	labels: __( 'Labels', 'brigade-social-share' ),
	count: __( 'Share count', 'brigade-social-share' ),
};

registerBlockType( metadata.name, {
	edit( { attributes, setAttributes } ) {
		const blockProps = useBlockProps();
		return (
			<div { ...blockProps }>
				<InspectorControls>
					<PanelBody title={ __( 'Share buttons', 'brigade-social-share' ) }>
						<TextControl __next40pxDefaultSize __nextHasNoMarginBottom label={ __( 'Heading', 'brigade-social-share' ) } value={ attributes.title } onChange={ ( title ) => setAttributes( { title } ) } />
						<FormTokenField
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __( 'Networks', 'brigade-social-share' ) }
							value={ attributes.networks }
							suggestions={ IDS }
							__experimentalValidateInput={ ( v ) => IDS.includes( v ) || v.startsWith( 'custom-' ) }
							onChange={ ( networks ) => setAttributes( { networks: networks.map( ( n ) => ( typeof n === 'string' ? n : n.value ) ) } ) }
						/>
						<p className="components-base-control__help">{ __( 'Leave empty to use the networks from Brigade Share › Networks.', 'brigade-social-share' ) }</p>
					</PanelBody>
					<PanelBody title={ __( 'Design', 'brigade-social-share' ) } initialOpen={ false }>
						<p className="components-base-control__help">{ __( 'Leave an option on “Saved design” to follow Brigade Share › Design. A preset is applied first, then the options below it.', 'brigade-social-share' ) }</p>
						{ Object.keys( OPTIONS ).map( ( key ) => (
							<SelectControl
								key={ key }
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ LABELS[ key ] }
								value={ attributes[ key ] }
								options={ OPTIONS[ key ].map( ( [ value, label ] ) => ( { value, label } ) ) }
								onChange={ ( value ) => setAttributes( { [ key ]: value } ) }
							/>
						) ) }
						{ attributes.colors === 'custom' && (
							<TextControl __next40pxDefaultSize __nextHasNoMarginBottom label={ __( 'Custom color (hex)', 'brigade-social-share' ) } value={ attributes.color } placeholder="#232439" onChange={ ( color ) => setAttributes( { color } ) } />
						) }
					</PanelBody>
				</InspectorControls>
				<ServerSideRender block={ metadata.name } attributes={ attributes } />
			</div>
		);
	},
	save: () => null,
} );
