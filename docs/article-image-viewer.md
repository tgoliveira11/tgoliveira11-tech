# Article image viewer

Mount ArticleImageViewer inside a container dedicated to an article or preview. Pass a revision that changes when the preview content is replaced. The viewer enhances unlinked, noninteractive images within its parent. Keep the existing sanitized server HTML, access checks, cache policy and media routes. The public article scopes this component to its header and body. The main skip-link target does not make its children interactive.

Press Enter or Space on a focused image, then use the buttons, +/- or arrows. Pinch and drag on the open canvas. Escape and Close restore focus and scroll. Native page zoom remains available outside the canvas. The viewer redraws the loaded image at the current viewport resolution with a bounded canvas. Animation is not replayed. Already delivered pixels cannot be withdrawn remotely. Closing clears the canvas. No image data is persisted.

HD is an explicit request for a same-origin 1200w candidate already listed for the same canonical public asset when displaying 480w or 768w. A private preview without those public candidates has no HD control. A server-side cache miss can still require authoritative reads. No original is prefetched. Rotation can trigger normal browser selection of a responsive source. Links retain their destinations.

## Reproduction

Use the disposable PostgreSQL fixture from CI. After catalog-check and before
discarding the fixture, run scripts/reader-pilot/catalog-offline.mjs with
PF_VIEWER_TEST=1 and PF_PLAYWRIGHT pointing at the installed Playwright
index.mjs. Install Chromium separately. For a previous build use the same
harness with PF_VIEWER_BASELINE=1. Use only local synthetic data.

Against 3f58bb4, Chromium at 400 × 808 and 1366 × 768 selected the same
480w inline candidate on first and repeat visits. After scrolling and
allowing viewport prefetch to settle, the counts stayed at 31 mobile and
38 desktop requests in both builds. Opening, zooming, panning and closing
added zero requests. The SQL connection trap recorded no attempts.
Explicit HD requested one 1200w derivative. A separate synthetic private
preview required login and returned private, no-store media. Interactions
added no HTTP requests, database connections or statements. Mobile tests
used emulation, not physical devices.
