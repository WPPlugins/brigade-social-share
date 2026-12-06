/* Brigade Share – front end. Vanilla, deferred, no dependencies. */
( function () {
	'use strict';

	var doc = document;
	var root = doc.documentElement;
	var cfg = window.brigadeShareCfg || { i18n: {} };
	var t = cfg.i18n || {};
	var canShare = !! navigator.share;
	var reduced = window.matchMedia && matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var sheet, lastFocus;

	root.classList.add( 'bss-js' );
	if ( canShare ) {
		root.classList.add( 'bss-can-share' );
	}

	function icon( name ) {
		return '<svg width="1em" height="1em" focusable="false" aria-hidden="true"><use href="#bss-i-' + name + '"></use></svg>';
	}

	function bar( el ) {
		return el.closest( '[data-bss]' ) || doc.body;
	}

	function data( el ) {
		var d = bar( el ).dataset;
		return { post: +d.bssPost || 0, url: d.bssUrl || location.href, text: d.bssText || doc.title };
	}

	function track( post, net ) {
		if ( ! cfg.track ) {
			return;
		}
		try {
			navigator.sendBeacon( cfg.track, new Blob( [ JSON.stringify( { post_id: post, network: net } ) ], { type: 'application/json' } ) );
		} catch ( e ) {}
	}

	function toast( msg ) {
		var old = doc.querySelector( '.bss-toast' );
		if ( old ) {
			old.remove();
		}
		var el = doc.createElement( 'div' );
		el.className = 'bss-toast';
		el.setAttribute( 'role', 'status' );
		el.innerHTML = icon( 'check' ) + '<span></span>';
		el.lastChild.textContent = msg;
		doc.body.appendChild( el );
		setTimeout( function () {
			el.remove();
		}, 2200 );
	}

	function copy( text, btn ) {
		var done = function () {
			toast( t.toast );
			if ( ! btn || btn.classList.contains( 'is-copied' ) ) {
				return;
			}
			var html = btn.innerHTML;
			var label = btn.querySelector( '.bss__label' );
			btn.classList.add( 'is-copied' );
			btn.querySelector( '.bss__icon' ).innerHTML = icon( 'check' );
			if ( label ) {
				label.textContent = t.copied;
			}
			setTimeout( function () {
				btn.innerHTML = html;
				btn.classList.remove( 'is-copied' );
			}, 1500 );
		};
		// Clipboard API needs HTTPS and permission; otherwise show a prompt the visitor can copy from.
		var ask = function () {
			window.prompt( t.copy, text );
		};
		if ( navigator.clipboard && window.isSecureContext ) {
			navigator.clipboard.writeText( text ).then( done, ask );
		} else {
			ask();
		}
	}

	function native( d ) {
		navigator.share( { title: d.text, url: d.url } ).catch( function () {} );
	}

	function mastodon( btn, d ) {
		var server;
		try {
			server = localStorage.getItem( 'brigadeShareMastodon' );
		} catch ( e ) {}
		if ( ! server ) {
			server = ( window.prompt( t.mastodon, 'mastodon.social' ) || '' ).trim().replace( /^https?:\/\//, '' ).replace( /\/.*$/, '' );
			if ( ! /^[a-z0-9.-]+\.[a-z]{2,}$/i.test( server ) ) {
				return;
			}
			try {
				localStorage.setItem( 'brigadeShareMastodon', server );
			} catch ( e ) {}
		}
		window.open( 'https://' + server + btn.dataset.bssPath, '_blank', 'noopener' );
		track( d.post, 'mastodon' );
	}

	/* Bottom sheet */
	function openSheet( more ) {
		var b = bar( more );
		var d = data( more );
		if ( ! sheet ) {
			sheet = doc.createElement( 'div' );
			sheet.className = 'bss-sheet';
			sheet.hidden = true;
			sheet.innerHTML = '<div class="bss-sheet__backdrop" data-bss-close></div><div class="bss-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="bss-sheet-title"><div class="bss-sheet__grip" aria-hidden="true"></div><div class="bss-sheet__top"><div><h2 class="bss-sheet__title" id="bss-sheet-title"></h2><span class="bss-sheet__sub"></span></div><button type="button" class="bss-sheet__close" data-bss-close>' + icon( 'close' ) + '</button></div><ul class="bss-sheet__grid"></ul><div class="bss-sheet__copy"><span class="bss-sheet__url"></span><button type="button" data-bss-sheet-copy></button></div><button type="button" class="bss-sheet__native" data-bss-sheet-native>' + icon( 'native' ) + '<span></span></button></div>';
			doc.body.appendChild( sheet );
			sheet.querySelector( '.bss-sheet__close' ).setAttribute( 'aria-label', t.close );
			sheet.querySelector( '[data-bss-sheet-copy]' ).textContent = t.copy;
			sheet.querySelector( '[data-bss-sheet-native] span' ).textContent = t.native;
			sheet.addEventListener( 'keydown', trap );
		}
		var panel = sheet.querySelector( '.bss-sheet__panel' );
		panel.setAttribute( 'data-bss', '' );
		panel.dataset.bssPost = d.post;
		panel.dataset.bssUrl = d.url;
		panel.dataset.bssText = d.text;
		sheet.querySelector( '.bss-sheet__title' ).textContent = t.sheet;
		sheet.querySelector( '.bss-sheet__sub' ).textContent = d.text;
		sheet.querySelector( '.bss-sheet__url' ).textContent = d.url.replace( /^https?:\/\/(www\.)?/, '' ).replace( /\/$/, '' );
		sheet.querySelector( '[data-bss-sheet-native]' ).hidden = ! ( canShare && more.dataset.bssNative === '1' );

		var grid = sheet.querySelector( '.bss-sheet__grid' );
		grid.innerHTML = '';
		b.querySelectorAll( '.bss__item:not(.bss__item--more):not(.bss__item--native)' ).forEach( function ( li ) {
			var c = li.cloneNode( true );
			var btn = c.querySelector( '.bss__btn' );
			var s = btn.querySelector( '.bss__label' );
			if ( ! s ) {
				s = doc.createElement( 'span' );
				s.className = 'bss__label';
				btn.appendChild( s );
			}
			s.textContent = btn.dataset.bssName || '';
			grid.appendChild( c );
		} );

		lastFocus = more;
		sheet.hidden = false;
		doc.body.style.overflow = 'hidden';
		sheet.querySelector( '.bss-sheet__close' ).focus();
	}

	function closeSheet() {
		if ( ! sheet || sheet.hidden ) {
			return;
		}
		sheet.hidden = true;
		doc.body.style.overflow = '';
		if ( lastFocus ) {
			lastFocus.focus();
		}
	}

	function trap( e ) {
		if ( e.key === 'Escape' ) {
			closeSheet();
			return;
		}
		if ( e.key !== 'Tab' ) {
			return;
		}
		var f = [].filter.call( sheet.querySelectorAll( 'a[href],button:not([hidden])' ), function ( el ) {
			return el.offsetParent !== null;
		} );
		var first = f[ 0 ];
		var last = f[ f.length - 1 ];
		if ( e.shiftKey && doc.activeElement === first ) {
			last.focus();
			e.preventDefault();
		} else if ( ! e.shiftKey && doc.activeElement === last ) {
			first.focus();
			e.preventDefault();
		}
	}

	/* One delegated click handler for every bar and the sheet */
	doc.addEventListener( 'click', function ( e ) {
		var el = e.target.closest( '[data-bss-net],[data-bss-more],[data-bss-close],[data-bss-sheet-copy],[data-bss-sheet-native]' );
		if ( ! el ) {
			return;
		}
		var d = data( el );
		if ( el.hasAttribute( 'data-bss-close' ) ) {
			return closeSheet();
		}
		if ( el.hasAttribute( 'data-bss-sheet-copy' ) ) {
			track( d.post, 'copy' );
			return copy( d.url );
		}
		if ( el.hasAttribute( 'data-bss-sheet-native' ) ) {
			return native( d );
		}
		if ( el.dataset.bssMore ) {
			return el.dataset.bssMore === 'native' && canShare ? native( d ) : openSheet( el );
		}

		var kind = el.dataset.bssKind;
		var net = el.dataset.bssNet;
		if ( kind === 'mastodon' ) {
			return mastodon( el, d );
		}
		track( d.post, net );
		if ( kind === 'copy' ) {
			copy( d.url, el );
		} else if ( kind === 'print' ) {
			window.print();
		} else if ( kind === 'native' && canShare ) {
			native( d );
		} else if ( el.dataset.bssOpens === 'popup' ) {
			var win = window.open( el.href, 'brigadeShare', 'width=600,height=560' );
			if ( win ) {
				win.opener = null;
				e.preventDefault();
			}
		}
	} );

	/* Ripple from the click point */
	doc.addEventListener( 'pointerdown', function ( e ) {
		var btn = e.target.closest( '.bss--anim-subtle .bss__btn,.bss--anim-lively .bss__btn' );
		if ( ! btn || reduced ) {
			return;
		}
		var r = btn.getBoundingClientRect();
		var s = doc.createElement( 'span' );
		s.className = 'bss__ripple';
		s.style.left = e.clientX - r.left + 'px';
		s.style.top = e.clientY - r.top + 'px';
		btn.appendChild( s );
		setTimeout( function () {
			s.remove();
		}, 520 );
	} );

	/* Entrance animation and count-up when a bar scrolls into view */
	function countUp( el ) {
		var end = +el.dataset.bssCount;
		var text = el.textContent;
		if ( reduced || ! end ) {
			return;
		}
		var start = performance.now();
		( function step( now ) {
			var p = Math.min( 1, ( now - start ) / 800 );
			el.textContent = p < 1 ? Math.round( end * p ).toLocaleString() : text;
			if ( p < 1 ) {
				requestAnimationFrame( step );
			}
		} )( start );
	}

	function seen( b ) {
		b.classList.add( 'bss--seen' );
		if ( b.classList.contains( 'bss--anim-lively' ) ) {
			b.querySelectorAll( '[data-bss-count]' ).forEach( countUp );
		}
	}

	var bars = doc.querySelectorAll( '.bss:not(.bss--sidebar)' );
	if ( 'IntersectionObserver' in window ) {
		var io = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( en ) {
				if ( en.isIntersecting ) {
					io.unobserve( en.target );
					seen( en.target );
				}
			} );
		}, { rootMargin: '0px 0px -10% 0px' } );
		bars.forEach( function ( b ) {
			io.observe( b );
		} );
	} else {
		bars.forEach( seen );
	}

	/* Floating sidebar: slide in after the scroll threshold */
	var side = doc.querySelector( '.bss--sidebar' );
	if ( side ) {
		var ticking = false;
		// In priority order: one selector list would return whichever comes first in the page (often a full-width <main>).
		var content = doc.querySelector( '.entry-content' ) || doc.querySelector( '.wp-block-post-content' ) || doc.querySelector( 'article' ) || doc.querySelector( 'main' );
		var update = function () {
			ticking = false;
			var ds = side.dataset;
			var show = window.scrollY > +ds.bssOffset && window.innerWidth >= +ds.bssHideBelow;
			if ( show && ds.bssNoOverlap === '1' && content ) {
				// Block themes keep the wrapper full width and narrow its children: measure the text column.
				var c = ( content.querySelector( 'p' ) || content ).getBoundingClientRect();
				var room = side.classList.contains( 'bss--side-right' ) ? window.innerWidth - c.right : c.left;
				show = room >= side.offsetWidth + 24;
			}
			side.classList.toggle( 'bss--in', show );
			if ( show && ! side.classList.contains( 'bss--seen' ) ) {
				seen( side );
			}
		};
		var onScroll = function () {
			if ( ! ticking ) {
				ticking = true;
				requestAnimationFrame( update );
			}
		};
		window.addEventListener( 'scroll', onScroll, { passive: true } );
		window.addEventListener( 'resize', onScroll, { passive: true } );
		update();
	}
} )();
