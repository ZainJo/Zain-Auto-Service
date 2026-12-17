// Google Ads website-call measurement. A conversion requires a real call
// lasting 60 seconds; a tap on a call button is not a call conversion.
// The original business number remains available if Google cannot supply a number.
(function () {
  if (typeof window.gtag !== 'function') return;
  window.gtag('config', 'AW-18268959473/4xaQCKzYmrQdEPHlqIdE', {
    phone_conversion_number: '(903) 257-4484',
    phone_conversion_callback: function (formattedNumber, mobileNumber) {
      const digits = String(mobileNumber || '').replace(/\D/g, '');
      if (!/^1?\d{10}$/.test(digits) || !formattedNumber) return;
      const telephone = 'tel:+' + (digits.length === 10 ? '1' : '') + digits;
      document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
        const original = link.getAttribute('href').replace(/\D/g, '');
        if (original !== '19032574484' && original !== '9032574484') return;
        link.setAttribute('href', telephone);
        // Preserve icons, labels and nested formatting on every call button.
        const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          node.nodeValue = node.nodeValue.replace(/\(903\) 257-4484/g, function () { return formattedNumber; });
        }
      });
    }
  });
})();

// Microsoft Advertising website call-button clicks (not completed calls).
// Separate from Google call forwarding; never change the telephone link.
(function () {
  var firstPath = (window.location.pathname.split('/')[1] || '').toLowerCase();
  if (firstPath === 'job-log' || firstPath === 'quran') return;
  if (navigator.globalPrivacyControl === true ||
      ['1', 'yes'].includes(String(navigator.doNotTrack || window.doNotTrack || '').toLowerCase())) return;
  if (window.zainMicrosoftCallTrackingInstalled) return;
  window.zainMicrosoftCallTrackingInstalled = true;

  var w = window, d = document, q = 'uetq';
  w[q] = w[q] || [];
  var options = { ti: '187306246', enableAutoSpaTracking: true, ts: Date.now() };
  var script = d.createElement('script');
  script.src = 'https://bat.bing.net/bat.js?ti=' + options.ti;
  script.async = true;
  script.onload = function () {
    if (typeof w.UET !== 'function') return;
    options.q = w[q];
    w[q] = new w.UET(options);
    w[q].push('pageLoad');
    script.onload = null;
  };
  d.head.appendChild(script);

  // Send only the event name, never a phone number, form data, or location.
  d.addEventListener('click', function (event) {
    if (!event.isTrusted || !event.target || !event.target.closest) return;
    var link = event.target.closest('a[href^="tel:"]');
    if (!link) return;
    try { w[q].push('event', 'phone_click', {}); } catch (_) { /* Do not interrupt the call. */ }
  }, true);
})();
