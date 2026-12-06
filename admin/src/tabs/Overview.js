import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { dateI18n } from '@wordpress/date';
import { STORE } from '../store';
import { boot, Card } from '../components/ui';
import { allNetworks } from '../networks';

const fmt = ( n ) => Number( n ).toLocaleString();

function Skeleton( { h = 38, w = '60%' } ) {
	return <span className="bsa-skeleton" style={ { height: h, width: w } } aria-hidden="true" />;
}

export default function Overview() {
	const settings = useSelect( ( select ) => select( STORE ).settings() );
	const [ range, setRange ] = useState( boot.retention ? Math.min( 30, boot.retention ) : 30 );
	const [ stats, setStats ] = useState( null );
	const [ error, setError ] = useState( '' );
	const names = allNetworks( settings );
	const name = ( id ) => names[ id ]?.name || id;

	useEffect( () => {
		let live = true;
		setStats( null );
		setError( '' );
		apiFetch( { path: `/brigade-share/v1/analytics?range=${ range }` } )
			.then( ( s ) => live && setStats( s ) )
			.catch( ( e ) => live && setError( e.message ) );
		return () => {
			live = false;
		};
	}, [ range ] );

	const p = settings.placements;
	const activePlacements = [ p.inline.enabled, p.sidebar.enabled ].filter( Boolean ).length;
	const ranges = [ 7, 30, 90 ].filter( ( r ) => ! boot.retention || r <= boot.retention );

	const delta = stats && stats.previous > 0 ? Math.round( ( ( stats.total - stats.previous ) / stats.previous ) * 100 ) : null;
	const topNet = stats?.networks?.[ 0 ];
	const topPost = stats?.posts?.[ 0 ];
	const max = stats ? Math.max( 1, ...stats.days.map( ( d ) => d.clicks ) ) : 1;
	const peak = stats?.days.reduce( ( a, d ) => ( d.clicks > ( a?.clicks || 0 ) ? d : a ), null );
	const netMax = topNet ? topNet.clicks : 1;
	const empty = stats && stats.total === 0;

	const steps = [
		[ __( 'Pick your networks', 'brigade-social-share' ), settings.networks.length > 0, '#/networks' ],
		[ __( 'Choose where buttons appear', 'brigade-social-share' ), activePlacements > 0, '#/placements' ],
		[ __( 'Match buttons to your theme', 'brigade-social-share' ), JSON.stringify( settings.design ) !== JSON.stringify( boot.defaults.design ), '#/design' ],
	];

	return (
		<div className="bsa-stack">
			<div className="bsa-page-head">
				<h2 className="bsa-h1">{ __( 'Overview', 'brigade-social-share' ) }</h2>
				<label className="screen-reader-text" htmlFor="bsa-range">
					{ __( 'Date range', 'brigade-social-share' ) }
				</label>
				<select id="bsa-range" className="bsa-input bsa-input--auto" value={ range } onChange={ ( e ) => setRange( Number( e.target.value ) ) }>
					{ ranges.map( ( r ) => (
						<option key={ r } value={ r }>
							{ /* translators: %d: number of days */ sprintf( __( 'Last %d days', 'brigade-social-share' ), r ) }
						</option>
					) ) }
				</select>
			</div>

			{ error && <div className="bsa-notice bsa-notice--error">{ error }</div> }

			<div className="bsa-stats">
				<div className="bsa-stat">
					<span className="bsa-stat__label">{ __( 'Share clicks', 'brigade-social-share' ) }</span>
					{ stats ? <span className="bsa-stat__value">{ fmt( stats.total ) }</span> : <Skeleton /> }
					{ stats && delta !== null && (
						<span className={ 'bsa-stat__note ' + ( delta >= 0 ? 'is-up' : 'is-down' ) }>
							{ delta >= 0 ? '▲' : '▼' }{ ' ' }
							{ /* translators: 1: percent change, 2: number of days */ sprintf( __( '%1$d%% vs previous %2$d days', 'brigade-social-share' ), Math.abs( delta ), range ) }
						</span>
					) }
				</div>
				<div className="bsa-stat">
					<span className="bsa-stat__label">{ __( 'Top network', 'brigade-social-share' ) }</span>
					{ stats ? <span className="bsa-stat__value">{ topNet ? name( topNet.network ) : '—' }</span> : <Skeleton /> }
					{ topNet && stats.total > 0 && (
						<span className="bsa-stat__note">
							{ /* translators: %d: percent */ sprintf( __( '%d%% of all share clicks', 'brigade-social-share' ), Math.round( ( topNet.clicks / stats.total ) * 100 ) ) }
						</span>
					) }
				</div>
				<div className="bsa-stat">
					<span className="bsa-stat__label">{ __( 'Top post', 'brigade-social-share' ) }</span>
					{ stats ? <span className="bsa-stat__value bsa-stat__value--text">{ topPost ? topPost.title : '—' }</span> : <Skeleton h={ 26 } w="90%" /> }
					{ topPost && <span className="bsa-stat__note">{ /* translators: %s: number of clicks */ sprintf( __( '%s share clicks', 'brigade-social-share' ), fmt( topPost.clicks ) ) }</span> }
				</div>
				<div className="bsa-stat">
					<span className="bsa-stat__label">{ __( 'Active placements', 'brigade-social-share' ) }</span>
					<span className="bsa-stat__value">{ /* translators: 1: active count, 2: total */ sprintf( __( '%1$d of %2$d', 'brigade-social-share' ), activePlacements, 2 ) }</span>
					<a href="#/placements" className="bsa-stat__note bsa-link">
						{ __( 'Manage placements →', 'brigade-social-share' ) }
					</a>
				</div>
			</div>

			{ empty && (
				<div className="bsa-notice">
					{ __( 'No share clicks yet in this period. Numbers appear here as soon as visitors start sharing.', 'brigade-social-share' ) }
				</div>
			) }

			<div className="bsa-row">
				<Card className="bsa-grow-2" title={ __( 'Share clicks by day', 'brigade-social-share' ) } headingId="bsa-clicks-head">
					<div className="bsa-chart" role="img" aria-label={ stats ? sprintf( /* translators: 1: clicks, 2: days */ __( '%1$s share clicks over %2$d days', 'brigade-social-share' ), fmt( stats.total ), range ) : __( 'Loading chart', 'brigade-social-share' ) }>
						{ ( stats ? stats.days : Array.from( { length: 14 } ) ).map( ( d, i ) => (
							<div
								key={ i }
								className={ 'bsa-chart__bar' + ( ! stats ? ' is-loading' : '' ) + ( d && peak && d.day === peak.day && peak.clicks > 0 ? ' is-peak' : '' ) }
								style={ { height: stats ? Math.max( 2, ( d.clicks / max ) * 96 ) + '%' : 20 + ( ( i * 37 ) % 60 ) + '%' } }
								title={ d ? `${ dateI18n( 'M j', d.day ) }: ${ d.clicks }` : undefined }
							/>
						) ) }
					</div>
					{ stats && (
						<div className="bsa-chart__axis">
							<span>{ dateI18n( 'M j', stats.days[ 0 ].day ) }</span>
							{ peak && peak.clicks > 0 && (
								<span className="is-peak">
									{ /* translators: 1: date, 2: clicks */ sprintf( __( '%1$s · %2$s clicks', 'brigade-social-share' ), dateI18n( 'M j', peak.day ), fmt( peak.clicks ) ) }
								</span>
							) }
							<span>{ dateI18n( 'M j', stats.days[ stats.days.length - 1 ].day ) }</span>
						</div>
					) }
				</Card>

				<Card className="bsa-grow-1" title={ __( 'By network', 'brigade-social-share' ) } headingId="bsa-net-head">
					<div className="bsa-stack bsa-stack--sm">
						{ ! stats && [ 1, 2, 3, 4 ].map( ( i ) => <Skeleton key={ i } h={ 22 } w="100%" /> ) }
						{ stats?.networks.slice( 0, 6 ).map( ( n ) => (
							<div key={ n.network } className="bsa-meter">
								<div className="bsa-meter__row">
									<span>{ name( n.network ) }</span>
									<span>{ fmt( n.clicks ) }</span>
								</div>
								<div className="bsa-meter__track">
									<div className="bsa-meter__fill" style={ { width: ( n.clicks / netMax ) * 100 + '%' } } />
								</div>
							</div>
						) ) }
					</div>
					<p className="bsa-help">{ __( 'Clicks are counted on your own site. No cookies, no IP addresses.', 'brigade-social-share' ) }</p>
				</Card>
			</div>

			<div className="bsa-row">
				<Card className="bsa-grow-2" title={ __( 'Top shared posts', 'brigade-social-share' ) } headingId="bsa-top-head">
					<div className="bsa-table-wrap">
						<table className="bsa-table">
							<thead>
								<tr>
									<th>{ __( 'Post', 'brigade-social-share' ) }</th>
									<th>{ __( 'Top network', 'brigade-social-share' ) }</th>
									<th className="is-num">{ __( 'Clicks', 'brigade-social-share' ) }</th>
								</tr>
							</thead>
							<tbody>
								{ stats?.posts.map( ( row ) => (
									<tr key={ row.post_id }>
										<td className="bsa-strong">{ row.link ? <a href={ row.link }>{ row.title }</a> : row.title }</td>
										<td className="bsa-muted">{ name( row.network ) }</td>
										<td className="is-num bsa-strong">{ fmt( row.clicks ) }</td>
									</tr>
								) ) }
								{ stats && ! stats.posts.length && (
									<tr>
										<td colSpan="3" className="bsa-muted">
											{ __( 'No shared posts yet.', 'brigade-social-share' ) }
										</td>
									</tr>
								) }
							</tbody>
						</table>
					</div>
				</Card>

				<Card className="bsa-grow-1 bsa-card--tint" title={ __( 'Quick start', 'brigade-social-share' ) } headingId="bsa-start-head">
					<ol className="bsa-steps">
						{ steps.map( ( [ label, done, href ], i ) => (
							<li key={ href } className={ done ? 'is-done' : '' }>
								<span className="bsa-steps__num" aria-hidden="true">
									{ done ? '✓' : i + 1 }
								</span>
								{ done ? (
									<span>
										<span className="screen-reader-text">{ __( 'Done:', 'brigade-social-share' ) } </span>
										{ label }
									</span>
								) : (
									<a href={ href }>{ label }</a>
								) }
							</li>
						) ) }
					</ol>
				</Card>
			</div>
		</div>
	);
}
