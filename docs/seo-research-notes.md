# SEO research notes — 2026-12-13

## Google Search Console

- Property types (official): https://support.google.com/webmasters/answer/34592?hl=en
  - URL-prefix property includes only the specified protocol + prefix.
  - Domain property includes all subdomains and protocols; verification is DNS-record only.
- Ownership verification (official): https://support.google.com/webmasters/answer/9008080?hl=en
  - Methods include DNS/domain provider, HTML file upload, HTML tag, Google Analytics, Google Tag Manager.
  - Domain property requires DNS verification. URL-prefix properties can use HTML file/tag or analytics/tag manager.
  - Verification is periodically rechecked; keep the token in place.
- Submit sitemap (official): https://support.google.com/webmasters/answer/7451001?hl=en
  - Must have owner permission to submit in the Sitemaps report.
  - Sitemap must be publicly fetchable and not blocked by robots/login.
  - Sitemaps report -> Add a new sitemap -> paste full URL -> Submit.
  - Status should be Success; then inspect discovered pages and index coverage. Submission is a hint, not an indexing guarantee.
- Build sitemap (official): https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
  - XML sitemap supports image/video extensions.
  - Use absolute URLs; lastmod must be accurate W3C datetime; Google ignores priority/changefreq.
  - Sitemap limit: 50MB uncompressed or 50,000 URLs.
- URL Inspection (official): https://support.google.com/webmasters/answer/9012289
  - Live test -> Page availability -> Page fetch Successful.
  - Request indexing is available for individual URLs, not a guarantee.

## Google reviews

- Official tips: https://support.google.com/business/answer/3474122?hl=en
  - Reviews must reflect a genuine experience.
  - Incentives for posting, changing, or removing reviews are prohibited.
  - Ask customers to use a Google link or QR code; reply to reviews; value balanced feedback.
- Prohibited/restricted content: https://support.google.com/contributionpolicy/answer/7400114?hl=en
  - Do not solicit or encourage content that does not represent a genuine experience.
- Review request template must therefore be neutral: ask for honest feedback, never require 5 stars, never gate on satisfaction, never offer a discount/gift/entry.
