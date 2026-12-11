const menu = document.querySelector('.menu-btn');
const links = document.querySelector('.nav-links');
const isSpanish = document.documentElement.lang.toLowerCase().startsWith('es');

// Offer Spanish to visitors whose browser requests it, without redirecting them
// away from a page they chose (or blocking search engines from either URL).
if (!isSpanish && (navigator.languages?.[0] || navigator.language || '').toLowerCase().startsWith('es')) {
  let prefersEnglish = false;
  try { prefersEnglish = localStorage.getItem('zain_site_language') === 'en'; } catch (_) { /* Browser storage is optional. */ }
  const spanishPage = document.querySelector('a[data-language-choice="es"]');
  if (!prefersEnglish && spanishPage && document.querySelector('main')) {
    const notice = document.createElement('div');
    notice.className = 'language-notice';
    notice.setAttribute('role', 'region');
    notice.setAttribute('aria-label', 'Spanish language option');
    const inner = document.createElement('div');
    inner.className = 'wrap language-notice-inner';
    const message = document.createElement('span');
    message.textContent = '¿Prefieres ver este sitio en español?';
    const choose = document.createElement('a');
    choose.href = spanishPage.href;
    choose.dataset.languageChoice = 'es';
    choose.lang = 'es';
    choose.textContent = 'Ver en español';
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.textContent = 'Continue in English';
    dismiss.addEventListener('click', () => {
      try { localStorage.setItem('zain_site_language', 'en'); } catch (_) { /* Choice remains valid for this page. */ }
      notice.remove();
    });
    inner.append(message, choose, dismiss);
    notice.append(inner);
    document.querySelector('main').before(notice);
  }
}

document.querySelectorAll('[data-language-choice]').forEach((link) => {
  link.addEventListener('click', () => {
    try { localStorage.setItem('zain_site_language', link.dataset.languageChoice); } catch (_) { /* Continue without saved preference. */ }
  });
});

if (typeof window.gtag === 'function') {
  window.gtag('config', 'G-3MRHNMEF91');
}

if (menu && links) {
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach((link) =>
    link.addEventListener('click', () => links.classList.remove('open'))
  );
}

document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

// Keep the existing call-only fallback in HTML if JavaScript is unavailable.
// On interior pages, offer the same two actions shown on the homepage and About page.
if (!document.querySelector('.mobile-quick-actions')) {
  const quickActions = document.createElement('div');
  quickActions.className = 'mobile-quick-actions';
  quickActions.setAttribute('aria-label', isSpanish ? 'Solicitar asistencia vial' : 'Get roadside help');
  quickActions.innerHTML = `<a class="btn btn-primary" href="tel:+19032574484">☎ ${isSpanish ? 'Llamar ahora' : 'Call Now'}</a><a class="btn btn-location" href="sms:+19032574484">⌖ ${isSpanish ? 'Enviar ubicación' : 'Share My Location'}</a>`;
  document.body.append(quickActions);
  document.body.classList.add('dual-mobile-actions');
}

// Call links use their native tel: URL with no JavaScript interception.
// This keeps the phone dialer action as direct and reliable as possible.

const locationLinks = document.querySelectorAll('a[href^="sms:+19032574484"]');

// Set the correct message-body separator, including iPad desktop-mode browsers.
const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const smsSeparator = isAppleMobile ? '&' : '?';
const fallbackMessage = isSpanish
  ? 'Hola, Zain Auto Service. Necesito asistencia vial. Mi ubicación es: '
  : 'Hi Zain Auto Service, I need roadside assistance. My location is: ';
locationLinks.forEach((link) => {
  link.href = `sms:+19032574484${smsSeparator}body=${encodeURIComponent(fallbackMessage)}`;
});

locationLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'share_location_click', {
        send_to: 'G-3MRHNMEF91',
        contact_method: 'text_message',
      });
    }
  });
});

// Location lookup is asynchronous. Keep the SMS launch as a separate native
// link click so mobile browsers do not need to open an app from a GPS callback.
let locationDialog;
let locationAttempt = 0;
function showLocationShare(opener) {
  if (!locationDialog) {
    locationDialog = document.createElement('dialog');
    locationDialog.className = 'location-share-dialog';
    locationDialog.setAttribute('aria-labelledby', 'location-share-title');
    locationDialog.innerHTML = `<button class="location-share-close" type="button" aria-label="${isSpanish ? 'Cerrar' : 'Close'}">×</button>
      <h2 id="location-share-title">${isSpanish ? 'Enviar mi ubicación' : 'Share my location'}</h2>
      <p class="location-share-status" role="status"></p>
      <a class="btn btn-primary location-share-send" hidden>${isSpanish ? 'Abrir mensaje con mi ubicación' : 'Open text with my location'}</a>
      <a class="btn location-share-manual">${isSpanish ? 'Escribir mi dirección por mensaje' : 'Text my address instead'}</a>
      <button class="btn location-share-copy" type="button">${isSpanish ? 'Copiar mensaje' : 'Copy message'}</button>
      <p class="location-share-note">${isSpanish ? 'Se abrirá un borrador. Pulsa Enviar en tu app de mensajes. Si no se abre, copia el mensaje y envíalo al (903) 257-4484.' : 'Your messaging app opens a draft. Press Send there. If it does not open, copy the message and text it to (903) 257-4484.'}</p>`;
    document.body.append(locationDialog);
    locationDialog.querySelector('.location-share-close').addEventListener('click', () => locationDialog.close());
    locationDialog.addEventListener('close', () => { locationAttempt++; locationDialog._opener?.focus(); });
    locationDialog.querySelector('.location-share-copy').addEventListener('click', async () => {
      const status = locationDialog.querySelector('.location-share-status');
      try {
        await navigator.clipboard.writeText(locationDialog._message);
        status.textContent = isSpanish ? 'Copiado. Pega el mensaje y envíalo al (903) 257-4484.' : 'Copied. Paste into Messages and send to (903) 257-4484.';
      } catch (_) {
        status.textContent = isSpanish ? 'Copia la dirección y envíala al (903) 257-4484.' : 'Copy your address and text it to (903) 257-4484.';
      }
    });
  }
  const attempt = ++locationAttempt;
  const status = locationDialog.querySelector('.location-share-status');
  const send = locationDialog.querySelector('.location-share-send');
  const manual = locationDialog.querySelector('.location-share-manual');
  locationDialog._opener = opener;
  locationDialog._message = isSpanish
    ? 'Hola, Zain Auto Service. Necesito asistencia vial. Mi dirección, salida o cruce de calles más cercano es: '
    : 'Hi Zain Auto Service, I need roadside assistance. My nearest address, road exit, or cross street is: ';
  manual.href = `sms:+19032574484${smsSeparator}body=${encodeURIComponent(locationDialog._message)}`;
  send.hidden = true;
  send.removeAttribute('href');
  status.textContent = isSpanish ? 'Buscando tu ubicación… También puedes escribir tu dirección.' : 'Getting your location… You can also text your address below.';
  locationDialog.showModal();
  const unavailable = () => {
    if (attempt !== locationAttempt) return;
    status.textContent = isSpanish ? 'No se pudo obtener tu ubicación. Pulsa abajo para escribir tu dirección por mensaje.' : 'Location is unavailable. Tap below to text your address, terminal or nearest intersection.';
  };
  if (!navigator.geolocation) { unavailable(); return; }
  navigator.geolocation.getCurrentPosition(({coords}) => {
    if (attempt !== locationAttempt) return;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`)}`;
    locationDialog._message = isSpanish
      ? `Hola, Zain Auto Service. Necesito asistencia vial. Abrir mi ubicación en Google Maps:\n${mapsUrl}`
      : `Hi Zain Auto Service, I need roadside assistance. Open my location in Google Maps:\n${mapsUrl}`;
    send.href = `sms:+19032574484${smsSeparator}body=${encodeURIComponent(locationDialog._message)}`;
    send.hidden = false;
    status.textContent = isSpanish ? 'Ubicación lista. Pulsa para abrir tu app de mensajes.' : 'Location ready. Tap below to open your messaging app.';
  }, unavailable, {enableHighAccuracy:true, timeout:12000, maximumAge:30000});
}
locationLinks.forEach((link) => {
  if (link.classList.contains('btn')) link.textContent = isSpanish ? '⌖ Enviar mi ubicación' : '⌖ Share My Location';
  link.addEventListener('click', event => {
    event.preventDefault();
    showLocationShare(link);
  });
});

// Measure a contact intent without changing or delaying the native phone action.
// Never include the phone number, message text or geolocation in analytics.
document.addEventListener('click', (event) => {
  const callLink = event.target.closest?.('a[href^="tel:"]');
  if (!callLink || typeof window.gtag !== 'function') return;
  window.gtag('event', 'phone_click', {
    send_to: 'G-3MRHNMEF91',
    contact_method: 'phone',
    lead_status: 'call_click_only',
    link_placement: callLink.closest('header') ? 'header' :
      callLink.closest('footer') ? 'footer' :
      callLink.closest('.mobile-quick-actions') || callLink.classList.contains('mobile-call') ? 'mobile_bar' : 'page',
    transport_type: 'beacon'
  });
});
