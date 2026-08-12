# Spanish Toggle Validation Notes

- The global language setting changes native `LanguageContext` strings, including the hero title, primary admissions controls, and selected homepage sections.
- The shared navigation labels and hard-coded page content remain in English after selecting Spanish.
- The initial full-page translation fallback did not translate the remaining hard-coded React content in the preview, so additional implementation and validation are required before this work is complete.

The translation script initialized successfully, but its compact layout did not create a selectable language control for the global setting to drive. The bridge now uses the horizontal control layout, which provides the hidden select element required for the UOIA global toggle to request Spanish translation.

The hidden select was present after the first reload but had not received the persisted Spanish value because the language effect completed before the third-party control initialized. The bridge now applies the current language from the initialization callback as well as from subsequent toggle changes.

After the initialization callback change, the homepage and Gap Year route both received broad Spanish translations of previously hard-coded English content. The Gap Year route requires one additional settling check because the asynchronous translator had not finished updating every visible card when the browser snapshot was captured.

The settled Gap Year rendering confirms that the translator covers the hero, navigation, admissions calls to action, destination content, and footer. Its default toolbar iframe was visible at the top of the page, so the stylesheet now moves that nonessential third-party toolbar off-screen while retaining the UOIA language control as the visitor-facing switch.

Because the translator runs asynchronously after route navigation, an immediate page snapshot can still show the source English copy. The validation sequence therefore waits briefly after navigation before evaluating the translated result.

The Spanish translation remains active in the DOM after the native UOIA language state changes back to English. The bridge now clears the translation setting and performs a single page reload only for the Spanish-to-English transition, which restores original English content consistently.

The return-to-English reset is now handled directly by the shared language setter, ensuring it runs wherever the global toggle is used rather than depending on the translation bridge effect lifecycle.

To avoid a translated DOM retaining stale content during an in-place React update, the public navigation toggle now persists the selected language and reloads the current route. The reload lets the page-level translator apply Spanish or restore English from a clean DOM on every toggle.
