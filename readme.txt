=== Brigade Social Share Buttons – Floating Share Bar & Share Analytics ===
Contributors: brigadethemes
Tags: social share, share buttons, floating share bar, whatsapp, social media
Requires at least: 6.4
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Fast, accessible social share buttons. No jQuery, no third-party scripts, no cookies.

== Description ==

Brigade Social Share adds share buttons to your posts without slowing them down. Buttons are plain links and a few lines of CSS: nothing loads from a social network until a visitor chooses to share.

* 14 networks: Facebook, X, LinkedIn, WhatsApp, Pinterest, Reddit, Telegram, Threads, Bluesky, Mastodon, Email, Copy link, Print and the phone's own share sheet.
* Inline buttons above or below content, and a floating sidebar.
* 6 preset layouts plus full control over shape, size, style, colors, hover effect and animation.
* A live preview that uses the same markup and CSS your visitors get.
* Custom buttons for any site not in the list, with an automatic contrast check.
* Privacy-friendly click analytics stored on your own site: no IP addresses, user IDs or cookies in your stats. History is kept as long as you like.
* Per-post overrides in the block editor: hide buttons, custom share title, description, image and post text for X.
* A Share Buttons block and the `[brigade_share]` shortcode.
* Accessible by default: real links and buttons, labels for icon-only buttons, visible focus and 4.5:1 contrast.
* Every animation turns off for visitors who prefer reduced motion.

The dashboard saves as you go. There is no Save button.

== Installation ==

1. Upload the plugin or install it from Plugins › Add New.
2. Activate it.
3. Open **Brigade Share** in the admin menu, pick your networks and choose where the buttons appear.

== Frequently Asked Questions ==

= Does it load scripts from Facebook, X or other networks? =

No. Share links open the network only when a visitor clicks one.

= How do I add buttons in a specific place? =

Use the Share Buttons block, or the shortcode: `[brigade_share networks="facebook,x,whatsapp,copy" title="Share this"]`.

= What data does the click counter store? =

One number per post, network and day. To stop abuse, it also keeps a keyed one-way hash of the visitor IP address for 10 minutes (at most 30 counted clicks per visitor in that time). The IP address itself is never stored, and no cookie is set.

= Where is the source of the compiled files? =

The dashboard is built from the React source in `admin/src` and `blocks/buttons/index.js`, both included in the plugin. Run `npm install` and `npm run build` to rebuild `build/`.

== External services ==

This plugin makes no requests to any outside service on its own. Nothing loads from a social network when a page is viewed: the buttons are plain links. When a visitor clicks a share button, their browser opens that network's share page (in a popup or new tab) and sends it the address of the page being shared, usually with its title. Pinterest also gets the share image, and Email opens the visitor's own mail app. The network then handles the visitor's data under its own terms and privacy policy. Copy link, Print and the phone's share sheet stay on the visitor's device and contact no service.

* **Facebook** (facebook.com/sharer): page URL. [Terms](https://www.facebook.com/terms.php), [Privacy policy](https://www.facebook.com/privacy/policy/)
* **X** (x.com/intent/post): page URL and title, or the custom post text set for the post. [Terms](https://x.com/en/tos), [Privacy policy](https://x.com/en/privacy)
* **LinkedIn** (linkedin.com/sharing): page URL. [User agreement](https://www.linkedin.com/legal/user-agreement), [Privacy policy](https://www.linkedin.com/legal/privacy-policy)
* **WhatsApp** (api.whatsapp.com/send): page title and URL. [Terms](https://www.whatsapp.com/legal/terms-of-service), [Privacy policy](https://www.whatsapp.com/legal/privacy-policy)
* **Pinterest** (pinterest.com/pin/create): page URL, title and share image URL. [Terms](https://policy.pinterest.com/en/terms-of-service), [Privacy policy](https://policy.pinterest.com/en/privacy-policy)
* **Reddit** (reddit.com/submit): page URL and title. [User agreement](https://redditinc.com/policies/user-agreement), [Privacy policy](https://www.reddit.com/policies/privacy-policy)
* **Telegram** (t.me/share): page URL and title. [Terms](https://telegram.org/tos), [Privacy policy](https://telegram.org/privacy)
* **Threads** (threads.net/intent/post): page title and URL. [Terms](https://help.instagram.com/769983657850450), [Privacy policy](https://help.instagram.com/515230437301944)
* **Bluesky** (bsky.app/intent/compose): page title and URL. [Terms](https://bsky.social/about/support/tos), [Privacy policy](https://bsky.social/about/support/privacy-policy)
* **Mastodon**: page title and URL, sent to the Mastodon server the visitor types in (for example mastodon.social). The server name is saved in the visitor's browser (localStorage) and is not sent to your site. Each server has its own terms, for example [mastodon.social terms](https://mastodon.social/terms-of-service) and [privacy policy](https://mastodon.social/privacy-policy). [List of servers](https://joinmastodon.org/servers)
* **Custom buttons** you add send whatever their link template contains to the address you enter.

The click counter posts the post ID and network name to your own site's REST API. Nothing is sent to BrigadeThemes or any other third party.

== Screenshots ==

1. Overview: share clicks by day, by network and top posts, counted on your own site.
2. Networks: turn networks on, reorder your buttons and add custom buttons.
3. Design: shape, size, style, colors and animation with a live preview.
4. Six preset layouts, applied in one click.
5. Placements: inline buttons and a floating sidebar, each with its own settings.
6. Inline buttons and the floating sidebar on a post (Twenty Twenty-Five theme).

== Changelog ==

= 1.0.0 =
* First release.
