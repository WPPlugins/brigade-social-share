import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { FormTokenField } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { boot, Card, Checkboxes, TextField, ToggleRow, useSetting } from '../components/ui';

/** Token field that stores term IDs but shows term names. */
function TermField( { label, taxonomy, path } ) {
	const [ ids, setIds ] = useSetting( path );
	const [ terms, setTerms ] = useState( [] );
	useEffect( () => {
		apiFetch( { path: `/wp/v2/${ taxonomy }?per_page=100&_fields=id,name&orderby=count&order=desc` } )
			.then( setTerms )
			.catch( () => setTerms( [] ) );
	}, [ taxonomy ] );
	const nameOf = ( id ) => terms.find( ( t ) => t.id === id )?.name || String( id );
	return (
		<FormTokenField
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			label={ label }
			value={ ( ids || [] ).map( nameOf ) }
			suggestions={ terms.map( ( t ) => t.name ) }
			onChange={ ( tokens ) =>
				setIds(
					tokens
						.map( ( tok ) => ( typeof tok === 'string' ? tok : tok.value ) )
						.map( ( n ) => terms.find( ( t ) => t.name === n )?.id || parseInt( n, 10 ) )
						.filter( Boolean )
				)
			}
		/>
	);
}

export default function DisplayRules() {
	const [ types, setTypes ] = useSetting( 'rules.post_types' );
	const [ home, setHome ] = useSetting( 'rules.hide_home' );
	const [ archives, setArchives ] = useSetting( 'rules.hide_archives' );
	const [ search, setSearch ] = useSetting( 'rules.hide_search' );
	const [ minWords, setMinWords ] = useSetting( 'rules.min_words' );
	const [ excludeIds, setExcludeIds ] = useSetting( 'rules.exclude_ids' );
	const [ roles, setRoles ] = useSetting( 'rules.exclude_roles' );
	const [ idsText, setIdsText ] = useState( ( excludeIds || [] ).join( ', ' ) );

	return (
		<div className="bsa-row bsa-row--top">
			<Card className="bsa-grow-1" title={ __( 'Where buttons can show', 'brigade-social-share' ) } help={ __( 'These rules apply to automatic placements. Blocks and shortcodes always show.', 'brigade-social-share' ) } headingId="bsa-rules-head">
				<div className="bsa-stack">
					<Checkboxes label={ __( 'Post types', 'brigade-social-share' ) } options={ boot.postTypes } value={ types } onChange={ setTypes } />
					<div className="bsa-toggles">
						<ToggleRow label={ __( 'Hide on the home page', 'brigade-social-share' ) } checked={ home } onChange={ setHome } />
						<ToggleRow label={ __( 'Hide on archives', 'brigade-social-share' ) } help={ __( 'Category, tag, author and date pages.', 'brigade-social-share' ) } checked={ archives } onChange={ setArchives } />
						<ToggleRow label={ __( 'Hide on search results', 'brigade-social-share' ) } checked={ search } onChange={ setSearch } />
					</div>
					<TextField
						label={ __( 'Minimum word count', 'brigade-social-share' ) }
						type="number"
						min="0"
						value={ minWords }
						onChange={ ( v ) => setMinWords( Number( v ) ) }
						help={ __( 'Skip short posts. 0 shows on every post.', 'brigade-social-share' ) }
					/>
				</div>
			</Card>
			<Card className="bsa-grow-1" title={ __( 'Exclusions', 'brigade-social-share' ) } headingId="bsa-excl-head">
				<div className="bsa-stack">
					<TermField label={ __( 'Exclude categories', 'brigade-social-share' ) } taxonomy="categories" path="rules.exclude_categories" />
					<TermField label={ __( 'Exclude tags', 'brigade-social-share' ) } taxonomy="tags" path="rules.exclude_tags" />
					<TextField
						label={ __( 'Exclude post IDs', 'brigade-social-share' ) }
						value={ idsText }
						onChange={ setIdsText }
						onBlur={ () => {
							const list = idsText
								.split( /[\s,]+/ )
								.map( ( n ) => parseInt( n, 10 ) )
								.filter( ( n ) => n > 0 );
							setIdsText( list.join( ', ' ) );
							setExcludeIds( list );
						} }
						help={ __( 'Comma-separated, for example 12, 48, 301.', 'brigade-social-share' ) }
					/>
					<Checkboxes label={ __( 'Hide for logged-in roles', 'brigade-social-share' ) } options={ boot.roles } value={ roles } onChange={ setRoles } />
					<p className="bsa-help">{ __( 'To turn buttons off for a single post, use the Brigade Share panel in the post editor.', 'brigade-social-share' ) }</p>
				</div>
			</Card>
		</div>
	);
}
