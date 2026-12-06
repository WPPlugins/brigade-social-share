import { __ } from '@wordpress/i18n';
import { boot } from '../components/ui';

const ROWS = [
	[ __( '14 networks + native share', 'brigade-social-share' ), __( 'Incl. Threads, Bluesky, Mastodon', 'brigade-social-share' ), 'y', 'y' ],
	[ __( 'Inline buttons and floating sidebar', 'brigade-social-share' ), __( 'Above or below content', 'brigade-social-share' ), 'y', 'y' ],
	[ __( 'Preset layouts', 'brigade-social-share' ), __( 'One-click designs', 'brigade-social-share' ), '6', '10' ],
	[ __( 'Custom buttons', 'brigade-social-share' ), __( 'For sites not in the list', 'brigade-social-share' ), 'y', 'y' ],
	[ __( 'Animations', 'brigade-social-share' ), __( 'Hover, click, entrance, copy link', 'brigade-social-share' ), 'y', 'y' ],
	[ __( 'Click analytics', 'brigade-social-share' ), __( 'On your site, no cookies', 'brigade-social-share' ), 'y', 'y' ],
	[ __( 'Mobile sticky share bar', 'brigade-social-share' ), __( 'Bottom of the screen on phones', 'brigade-social-share' ), 'n', 'y' ],
	[ __( 'Buttons on images', 'brigade-social-share' ), __( 'Pin and share on hover', 'brigade-social-share' ), 'n', 'y' ],
	[ __( 'Scroll popup', 'brigade-social-share' ), __( 'Ask for a share at the right moment', 'brigade-social-share' ), 'n', 'y' ],
	[ __( 'Click-to-tweet quote block', 'brigade-social-share' ), __( 'For X, Bluesky and Threads', 'brigade-social-share' ), 'n', 'y' ],
	[ __( 'Social meta (Open Graph, X cards)', 'brigade-social-share' ), __( 'Custom share image per post', 'brigade-social-share' ), 'n', 'y' ],
	[ __( 'WooCommerce', 'brigade-social-share' ), __( 'Share buttons on product pages', 'brigade-social-share' ), 'n', 'y' ],
	[ __( 'Priority support', 'brigade-social-share' ), __( 'Reply within one business day', 'brigade-social-share' ), 'n', 'y' ],
];

function Cell( { v, pro } ) {
	if ( v === 'y' ) {
		return (
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ pro ? '#c4451f' : '#1f6f5c' } strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={ __( 'Included', 'brigade-social-share' ) }>
				<path d="M5 12l5 5L20 7" />
			</svg>
		);
	}
	if ( v === 'n' ) {
		return <span aria-label={ __( 'Not included', 'brigade-social-share' ) } className="bsa-muted">—</span>;
	}
	return <span className="bsa-strong">{ v }</span>;
}

/** The single comparison card allowed in the free plugin. */
export default function License() {
	if ( boot.isPro ) {
		return (
			<section className="bsa-card">
				<h2 className="bsa-h2">{ __( 'Brigade Share Pro is active', 'brigade-social-share' ) }</h2>
				<p className="bsa-help">{ __( 'Manage your license from the Pro add-on’s account screen.', 'brigade-social-share' ) }</p>
				{ boot.proLicenseUrl && (
					<p>
						<a href={ boot.proLicenseUrl } className="bsa-btn bsa-btn--outline">
							{ __( 'Manage license', 'brigade-social-share' ) }
						</a>
					</p>
				) }
			</section>
		);
	}
	return (
		<section className="bsa-card bsa-compare" aria-labelledby="bsa-compare-head">
			<div className="bsa-compare__intro">
				<span className="bsa-kicker">{ __( 'Brigade Share Pro', 'brigade-social-share' ) }</span>
				<h2 id="bsa-compare-head" className="bsa-h1">
					{ __( 'Get more shares from every post', 'brigade-social-share' ) }
				</h2>
				<p className="bsa-help">{ __( 'A mobile share bar, buttons on your images, a scroll popup and click-to-tweet quotes. Still lightweight, still no third-party scripts.', 'brigade-social-share' ) }</p>
			</div>
			<div className="bsa-table-wrap">
				<table className="bsa-table bsa-table--compare">
					<thead>
						<tr>
							<th>{ __( 'Feature', 'brigade-social-share' ) }</th>
							<th className="is-center">{ __( 'Free', 'brigade-social-share' ) }</th>
							<th className="is-center">{ __( 'Pro', 'brigade-social-share' ) }</th>
						</tr>
					</thead>
					<tbody>
						{ ROWS.map( ( [ name, note, free, pro ] ) => (
							<tr key={ name }>
								<td>
									<span className="bsa-strong">{ name }</span>
									<span className="bsa-help">{ note }</span>
								</td>
								<td className="is-center">
									<Cell v={ free } />
								</td>
								<td className="is-center">
									<Cell v={ pro } pro />
								</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>
			<div className="bsa-compare__foot">
				<a href={ boot.upgradeUrl } className="bsa-btn bsa-btn--primary" target="_blank" rel="noopener noreferrer">
					{ __( 'See Pro plans', 'brigade-social-share' ) }
				</a>
				<span className="bsa-help">{ __( 'Already bought Pro? Install the Brigade Share Pro add-on from your BrigadeThemes account; your license is activated there.', 'brigade-social-share' ) }</span>
			</div>
		</section>
	);
}
