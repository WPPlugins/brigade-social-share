import { createRoot, useEffect, useState } from '@wordpress/element';
import domReady from '@wordpress/dom-ready';
import { applyFilters } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import './store';
import { useAutosave } from './store/autosave';
import * as ui from './components/ui';
import { STORE } from './store';
import SaveIndicator from './components/SaveIndicator';
import Toasts from './components/Toast';
import { Sprite } from './components/LivePreview';
import Overview from './tabs/Overview';
import Networks from './tabs/Networks';
import Placements, { NetworksChoice, DesignChoice } from './tabs/Placements';
import Design from './tabs/Design';
import DisplayRules from './tabs/DisplayRules';
import Tools from './tabs/Tools';
import License from './tabs/License';
import './admin.scss';

const { boot } = ui;

/**
 * Building blocks for add-ons (Brigade Share Pro) so their settings look and
 * save exactly like ours. Read them at render time, not at load time.
 */
window.brigadeShareUI = { ...ui, NetworksChoice, DesignChoice, STORE };

const BASE_TABS = [
	[ 'overview', __( 'Overview', 'brigade-social-share' ), Overview ],
	[ 'networks', __( 'Networks', 'brigade-social-share' ), Networks ],
	[ 'placements', __( 'Placements', 'brigade-social-share' ), Placements ],
	[ 'design', __( 'Design', 'brigade-social-share' ), Design ],
	[ 'display-rules', __( 'Display rules', 'brigade-social-share' ), DisplayRules ],
	[ 'tools', __( 'Tools', 'brigade-social-share' ), Tools ],
	[ 'license', __( 'License', 'brigade-social-share' ), License ],
];

let tabs = null;
/**
 * Tabs as [ id, label, Component ]. Read after mount so add-ons can filter them.
 *
 * @return {Array} Tabs.
 */
const getTabs = () => {
	if ( ! tabs ) {
		/**
		 * Filter the dashboard tabs. The Pro add-on adds a "Pro" tab.
		 *
		 * @param {Array} list [ id, label, Component ] entries.
		 */
		tabs = applyFilters( 'brigadeShare.tabs', BASE_TABS );
	}
	return tabs;
};

const fromHash = () => {
	const id = window.location.hash.replace( /^#\/?/, '' );
	return getTabs().some( ( t ) => t[ 0 ] === id ) ? id : 'overview';
};

/** Tabs switch with the URL hash (#/design), no reload. */
function useHashTab() {
	const [ tab, setTab ] = useState( fromHash );
	useEffect( () => {
		const onHash = () => setTab( fromHash() );
		window.addEventListener( 'hashchange', onHash );
		return () => window.removeEventListener( 'hashchange', onHash );
	}, [] );
	return tab;
}

function App() {
	useAutosave();
	const tab = useHashTab();
	const Current = getTabs().find( ( t ) => t[ 0 ] === tab )[ 2 ];

	return (
		<div className="bsa">
			<Sprite />
			<header className="bsa-header">
				<div className="bsa-brand">
					<div className="bsa-logo" aria-hidden="true">
						<span />
					</div>
					<div className="bsa-brand__text">
						<h1 className="bsa-brand__name">{ __( 'Brigade Share', 'brigade-social-share' ) }</h1>
						<span className="bsa-help">
							{ sprintf(
								/* translators: 1: Free or Pro, 2: version number */
								__( 'Social share buttons · %1$s %2$s', 'brigade-social-share' ),
								boot.isPro ? __( 'Pro', 'brigade-social-share' ) : __( 'Free', 'brigade-social-share' ),
								boot.isPro && boot.pro?.version ? boot.pro.version : boot.version
							) }
						</span>
					</div>
				</div>
				<SaveIndicator />
				<a href={ boot.docsUrl } className="bsa-link" target="_blank" rel="noopener noreferrer">
					{ __( 'Docs', 'brigade-social-share' ) }
				</a>
				{ ! boot.isPro && (
					<a href="#/license" className="bsa-btn bsa-btn--outline">
						{ __( 'Upgrade to Pro', 'brigade-social-share' ) }
					</a>
				) }
			</header>

			<nav className="bsa-tabs" aria-label={ __( 'Settings sections', 'brigade-social-share' ) }>
				{ getTabs().map( ( [ id, label ] ) => (
					<a key={ id } href={ '#/' + id } className="bsa-tab" aria-current={ id === tab ? 'page' : undefined }>
						{ label }
					</a>
				) ) }
			</nav>

			<main className="bsa-body" key={ tab }>
				<Current />
			</main>
			<Toasts />
		</div>
	);
}

// Mount after every footer script has run, so add-ons have registered their filters.
domReady( () => {
	const el = document.getElementById( 'brigade-share-admin' );
	if ( el ) {
		createRoot( el ).render( <App /> );
	}
} );
