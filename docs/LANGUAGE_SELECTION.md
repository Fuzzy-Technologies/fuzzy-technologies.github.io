# Public language selection

English is the default at the company homepage and article catalogue. If no visitor choice is available, a short country lookup on the first direct entry in a tab selects Russian only for an apparent Russian IP (country code `RU`). All other countries and unavailable lookups leave English in place. Browser-language settings do not choose a locale.

The switcher and saved EN/RU preferences take precedence. Same-origin navigation, back/forward navigation and explicit content URLs are not rerouted by the country heuristic. The country lookup does not block rendering, is bounded to 750 ms, and is abandoned on interaction. The country is read from the existing Cloudflare trace endpoint without credentials or referrer; the response and IP are not stored. Only a session flag records that a lookup was attempted.

Language links work without JavaScript; with JavaScript, the switcher carries the choice through a query marker. Older unsupported language preferences are ignored. Retired Chinese URLs do not serve site content; their source remains in Git history. This does not change sites built by separate repositories.
