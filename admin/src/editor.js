/**
 * Block editor sidebar panel: per-post share overrides, saved with the post.
 */
import { registerPlugin } from '@wordpress/plugins';
import { PluginDocumentSettingPanel } from '@wordpress/editor';
import { useSelect, useDispatch } from '@wordpress/data';
import { Button, TextControl, TextareaControl, ToggleControl } from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

const KEY = ( k ) => '_brigade_share_' + k;

function ImagePicker( { label, id, onChange } ) {
	const url = useSelect( ( select ) => ( id ? select( 'core' ).getMedia( id )?.source_url : null ), [ id ] );
	return (
		<div className="bss-editor-image" style={ { marginBottom: 16 } }>
			<p style={ { margin: '0 0 8px', fontWeight: 500 } }>{ label }</p>
			{ url && <img src={ url } alt="" style={ { display: 'block', maxWidth: '100%', marginBottom: 8, borderRadius: 4 } } /> }
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ 'image' ] }
					value={ id }
					onSelect={ ( media ) => onChange( media.id ) }
					render={ ( { open } ) => (
						<Button variant="secondary" onClick={ open }>
							{ id ? __( 'Replace image', 'brigade-social-share' ) : __( 'Choose image', 'brigade-social-share' ) }
						</Button>
					) }
				/>
			</MediaUploadCheck>
			{ !! id && (
				<Button variant="link" isDestructive onClick={ () => onChange( 0 ) } style={ { marginLeft: 8 } }>
					{ __( 'Remove', 'brigade-social-share' ) }
				</Button>
			) }
		</div>
	);
}

function Panel() {
	const meta = useSelect( ( select ) => select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {} );
	const { editPost } = useDispatch( 'core/editor' );
	if ( ! ( KEY( 'disable' ) in meta ) ) {
		return null;
	}
	const set = ( k ) => ( v ) => editPost( { meta: { [ KEY( k ) ]: v } } );

	return (
		<PluginDocumentSettingPanel name="brigade-share" title={ __( 'Brigade Share', 'brigade-social-share' ) }>
			<ToggleControl __nextHasNoMarginBottom label={ __( 'Hide share buttons on this post', 'brigade-social-share' ) } checked={ !! meta[ KEY( 'disable' ) ] } onChange={ set( 'disable' ) } />
			{ ! meta[ KEY( 'disable' ) ] && (
				<>
					<TextControl __next40pxDefaultSize __nextHasNoMarginBottom label={ __( 'Share title', 'brigade-social-share' ) } help={ __( 'Defaults to the post title.', 'brigade-social-share' ) } value={ meta[ KEY( 'title' ) ] || '' } onChange={ set( 'title' ) } />
					<TextareaControl __nextHasNoMarginBottom label={ __( 'Share description', 'brigade-social-share' ) } help={ __( 'Defaults to the excerpt.', 'brigade-social-share' ) } value={ meta[ KEY( 'description' ) ] || '' } onChange={ set( 'description' ) } />
					<TextareaControl __nextHasNoMarginBottom label={ __( 'Custom post text for X', 'brigade-social-share' ) } value={ meta[ KEY( 'tweet' ) ] || '' } onChange={ set( 'tweet' ) } />
					<ImagePicker label={ __( 'Share image', 'brigade-social-share' ) } id={ meta[ KEY( 'image' ) ] } onChange={ set( 'image' ) } />
					<ImagePicker label={ __( 'Pinterest image', 'brigade-social-share' ) } id={ meta[ KEY( 'pinterest_image' ) ] } onChange={ set( 'pinterest_image' ) } />
				</>
			) }
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'brigade-share', { render: Panel, icon: 'share' } );
