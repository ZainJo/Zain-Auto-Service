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
