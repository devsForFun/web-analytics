(function () {
  const scriptElement = document.currentScript;
  const websiteId = scriptElement.getAttribute('data-website-id');
  const providedEndpoint = scriptElement.getAttribute('data-endpoint');
  // Prefer explicitly provided endpoint; otherwise default to same-origin API
  const apiEndpoint = providedEndpoint || `${window.location.origin}/api/collect`;

  function trackPageView() {
    fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        websiteId: websiteId,
        hostname: window.location.hostname,
        pathname: window.location.pathname,
        referrer: document.referrer,
        userAgent: navigator.userAgent,
      }),
      // Use 'keepalive' to ensure the request is sent even if the page is being unloaded
      keepalive: true,
    }).catch((err) => console.error(err));
  }

  // Track the initial page view
  trackPageView();

  // Overwrite pushState to track SPA navigation
  const originalPushState = history.pushState;
  history.pushState = function (...args) {
    originalPushState.apply(this, args);
    trackPageView();
  };

  // Listen for popstate events (browser back/forward buttons)
  window.addEventListener('popstate', trackPageView);
})();
