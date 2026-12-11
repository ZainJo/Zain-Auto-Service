(() => {
'use strict';
const es = document.documentElement.lang === 'es';
const t = (en, sp) => es ? sp : en;
const services = [
 ['battery',t('Battery replacement','Cambio de batería')],['jump',t('Jump start','Arranque de batería')],
 ['tire',t('Flat tire / spare change','Cambio de llanta')],['lockout',t('Car lockout','Apertura de auto')],['fuel',t('Fuel delivery','Entrega de combustible')]
];
const prices = {battery: 249, jump: 65, tire: 75, lockout: 65, fuel: 75};
const landing = document.querySelector('[data-request-landing]');
const dialog = document.createElement(landing ? 'section' : 'dialog');
dialog.className = landing ? 'zq-dialog zq-inline-request' : 'zq-dialog';
dialog.setAttribute('aria-labelledby','zq-title');
dialog.innerHTML = `<div class="zq-head"><div><span class="zq-eyebrow">ZAIN AUTO SERVICE LLC</span><h2 id="zq-title">${t('Request roadside help','Solicitar asistencia vial')}</h2><p>${t('Tell us what you need. Confirm price and arrival by text.','Cuéntanos qué necesitas. Confirma precio y llegada por mensaje.')}</p></div><button class="zq-close" type="button" aria-label="${t('Close request','Cerrar solicitud')}">×</button></div>
<form class="zq-form"><fieldset><legend>${t('1. Choose a service','1. Elige un servicio')} *</legend><p class="zq-note">${t('Starting prices for the area around DFW Airport. Confirm pricing for your exact location.','Precios iniciales para la zona del aeropuerto DFW. Confirma el precio para tu ubicación exacta.')}</p><div class="zq-choices">${services.map(([id,label])=>`<label><input type="radio" name="service" value="${id}" required><span><strong class="zq-service-name">${label}</strong><small class="zq-price">${prices[id] ? t(`Starting from $${prices[id]}`, `Desde $${prices[id]}`) : t('Request a quote','Solicitar precio')}</small></span></label>`).join('')}</div></fieldset>
<fieldset><legend>${t('2. Your details','2. Tus datos')}</legend><div class="zq-grid"><label>${t('Your name','Tu nombre')} *<input name="customer" autocomplete="name" maxlength="80" required></label><label>${t('Phone number','Número de teléfono')} *<input name="phone" type="tel" autocomplete="tel" inputmode="tel" pattern="[+0-9() .\\-]{10,25}" maxlength="25" required></label></div><label>${t('Vehicle year, make and model','Año, marca y modelo del vehículo')} *<input name="vehicle" placeholder="2018 Toyota Camry" maxlength="120" required></label><label>${t('Vehicle location / address','Ubicación / dirección del vehículo')} *<input name="location" autocomplete="street-address" placeholder="${t('Address, parking level, terminal or nearby exit','Dirección, nivel, terminal o salida cercana')}" maxlength="250" required></label><button class="zq-location" type="button">⌖ ${t('Use my current location','Usar mi ubicación actual')}</button><p id="zq-location-status" class="zq-status" role="status"></p></fieldset>
<label>${t('Additional details (optional)','Detalles adicionales (opcional)')}<textarea name="notes" rows="3" maxlength="500"></textarea></label><p class="zq-note">${t('Starting prices shown apply around DFW Airport. Other locations may cost more. The total depends on your vehicle, location and service needs. For battery replacement, battery type also affects the price. Confirm the total and estimated arrival before dispatch.','Los precios iniciales indicados aplican cerca del aeropuerto DFW. Otras ubicaciones pueden costar más. El total depende del vehículo, ubicación y servicio; para baterías también depende del tipo. Confirma el total y la llegada antes del envío.')}</p><p class="zq-note">${t('Your details stay in this form until you open a text. Your messaging app opens with a draft; review it and press Send to contact us. A request is not a confirmed booking.','Tus datos permanecen aquí hasta que abras un mensaje. Tu app de mensajes abrirá un borrador; revísalo y pulsa Enviar. La solicitud no es una reserva confirmada.')}</p><button class="btn btn-primary zq-submit" type="submit">${t('Open text message to request help','Abrir mensaje para solicitar ayuda')}</button><div class="zq-review" hidden><h3>${t('Your request is ready','Tu solicitud está lista')}</h3><p>${t('In your messaging app, tap Send to deliver your request. If it did not open, use the button below or call us.','En tu app de mensajes, pulsa Enviar para entregar la solicitud. Si no se abrió, usa el botón de abajo o llámanos.')}</p><details><summary>${t('Review your message','Revisar tu mensaje')}</summary><textarea readonly rows="10" aria-label="${t('Request message preview','Vista previa del mensaje')}"></textarea></details><a class="btn btn-primary zq-sms" href="#">${t('Open text to Zain','Abrir mensaje a Zain')}</a><button class="zq-sent btn btn-primary" type="button" hidden>${t("I have sent my request", "Ya envié mi solicitud")}</button><div class="zq-confirmation" role="status" hidden><h3>${t("Thank you — you’ve confirmed sending your request", "Gracias — confirmaste el envío de tu solicitud")}</h3><p>${t("A technician will call you within 5 minutes with an update on the estimated arrival time.", "Un técnico te llamará en 5 minutos para actualizarte sobre la hora estimada de llegada.")}</p><p class="zq-note">${t("If you do not receive a call within 5 minutes, call (903) 257-4484. Service availability, total price and dispatch are confirmed directly with the technician.", "Si no recibes una llamada en 5 minutos, llama al (903) 257-4484. Confirma disponibilidad, precio total y envío directamente con el técnico.")}</p></div><button class="zq-copy" type="button">${t('Copy request','Copiar solicitud')}</button><p class="zq-copy-status" role="status"></p><p class="zq-note">${t('No messaging app? Copy the request and text (903) 257-4484, or call us.','¿Sin app de mensajes? Copia la solicitud y envíala al (903) 257-4484, o llámanos.')}</p><a href="tel:+19032574484">${t('Call','Llamar al')} (903) 257-4484</a></div></form>`;
(landing || document.body).append(dialog);
const form = dialog.querySelector('form');
if (landing) {
 const service = landing.dataset.requestLanding;
 const selected = form.querySelector(`[name="service"][value="${service}"]`);
 if (selected) selected.checked = true;
 dialog.querySelector('.zq-head').remove();
 form.querySelector('fieldset').hidden = true;
 form.querySelectorAll('legend')[1].textContent = 'Your details';
 const title = document.createElement('h2'); title.id = 'zq-title'; title.textContent = 'Request ' + (services.find(s => s[0] === service)?.[1].toLowerCase() || 'roadside help');
 form.prepend(title);
}

form.addEventListener('input',()=>{sendingAcknowledged=false;dialog.querySelector('.zq-review').hidden=true;dialog.querySelector('.zq-confirmation').hidden=true;dialog.querySelector('.zq-sent').hidden=true;});
let opener;
let sendingAcknowledged = false;
function openRequest(e){opener=e.currentTarget;const path=location.pathname;const id=/battery-installation/.test(path)?'battery':/jump-start/.test(path)?'jump':/flat-tire/.test(path)?'tire':/car-lockout/.test(path)?'lockout':/fuel-delivery/.test(path)?'fuel':null;if(id&&!form.elements.service.value){form.querySelector(`[name="service"][value="${id}"]`).checked=true;}dialog.showModal();document.body.classList.add('zq-open');}
dialog.querySelector('.zq-close')?.addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.classList.remove('zq-open');opener?.focus();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.querySelector('.zq-location').addEventListener('click',()=>{
 const status=dialog.querySelector('#zq-location-status'),button=dialog.querySelector('.zq-location');
 if(!navigator.geolocation){status.textContent=t('Enter the address or nearest intersection above.','Escribe la dirección o intersección arriba.');return;}
 status.textContent=t('Finding your location…','Buscando ubicación…');button.disabled=true;
 navigator.geolocation.getCurrentPosition(p=>{form.elements.location.value=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`)}`;status.textContent=t('Location added. Add a parking level or access details below if needed.','Ubicación añadida. Incluye nivel o instrucciones de acceso abajo.');button.disabled=false;dialog.querySelector('.zq-review').hidden=true;},()=>{status.textContent=t('Location unavailable. Please enter your address, terminal or nearest intersection.','Ubicación no disponible. Escribe tu dirección, terminal o intersección.');button.disabled=false;},{enableHighAccuracy:true,timeout:12000,maximumAge:30000});
});
form.addEventListener('submit',e=>{
 e.preventDefault();if(!form.reportValidity())return;
 sendingAcknowledged=false;
 const d=new FormData(form);
 const service=d.get('service');
 const locationValue=d.get('location').trim();
 const mapLink=/^https:\/\//i.test(locationValue) ? locationValue : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationValue)}`;
 const locationLines=/^https:\/\//i.test(locationValue) ? `Open location in Google Maps:\n${mapLink}` : `Location / address: ${locationValue}\nOpen location in Google Maps:\n${mapLink}`;
 const lines=['Zain Auto Service — service request',`Service: ${services.find(x=>x[0]===service)[1]}`,prices[service]?`Starting price around DFW Airport: $${prices[service]} (final quote to be confirmed)`:'Price: please quote',`Name: ${d.get('customer').trim()}`,`Phone: ${d.get('phone').trim()}`,`Vehicle: ${d.get('vehicle').trim()}`,locationLines];
 if(d.get('notes').trim())lines.push(`Details: ${d.get('notes').trim()}`);
 lines.push('Please confirm availability, total price and estimated arrival.');
 const message=lines.filter(Boolean).join('\n');
 const review=dialog.querySelector('.zq-review');review.hidden=false;dialog.querySelector('.zq-confirmation').hidden=true;dialog.querySelector('.zq-sent').hidden=true;review.querySelector('textarea').value=message;
 const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 dialog.querySelector('.zq-sms').href=`sms:+19032574484${apple?'&':'?'}body=${encodeURIComponent(message)}`;
 review.scrollIntoView({behavior:'smooth',block:'nearest'});
 // Open the draft directly from the customer's submit gesture; Send remains their choice.
 dialog.querySelector('.zq-sms').click();
});
dialog.querySelector('.zq-sms').addEventListener('click',()=>{dialog.querySelector('.zq-sent').hidden=false;});
dialog.querySelector('.zq-sent').addEventListener('click',()=>{if(sendingAcknowledged)return;sendingAcknowledged=true;if(typeof window.gtag==='function')window.gtag('event','request_send_self_reported',{send_to:'G-3MRHNMEF91',service:form.elements.service.value,lead_status:'self_reported_unverified',contact_method:'sms',transport_type:'beacon'});dialog.querySelector('.zq-confirmation').hidden=false;dialog.querySelector('.zq-sent').hidden=true;dialog.querySelector('.zq-confirmation').scrollIntoView({behavior:'smooth',block:'nearest'});});
dialog.querySelector('.zq-copy').addEventListener('click',async()=>{const status=dialog.querySelector('.zq-copy-status');try{await navigator.clipboard.writeText(dialog.querySelector('.zq-review textarea').value);status.textContent=t('Copied. Paste into your text message.','Copiado. Pega en tu mensaje.');}catch{dialog.querySelector('.zq-review textarea').select();status.textContent=t('Select and copy the message above.','Selecciona y copia el mensaje de arriba.');}});
// Track contact intent only; no customer details or message contents go to Analytics.
form.addEventListener('submit', () => {
 if (form.checkValidity() && typeof window.gtag === 'function') window.gtag('event', 'request_draft_ready', {send_to:'G-3MRHNMEF91',service:form.elements.service.value,lead_status:'draft_only',contact_method:'sms'});
});
dialog.querySelector('.zq-sms').addEventListener('click', () => {
 if (typeof window.gtag === 'function') window.gtag('event', 'request_text_open', {send_to:'G-3MRHNMEF91',service:form.elements.service.value,lead_status:'messaging_app_requested',contact_method:'sms',transport_type:'beacon'});
});
if (landing) return;
function requestButton(extraClass='') {
 const b=document.createElement('button'); b.type='button';b.className='btn zq-middle '+extraClass;
 b.textContent=t('Request Help','Solicitar ayuda');b.addEventListener('click',openRequest);return b;
}
const bar=document.querySelector('.mobile-quick-actions');
if(bar){const call=bar.querySelector('a[href^="tel:"]');const share=bar.querySelector('a[href^="sms:"]');const b=requestButton();if(share)bar.insertBefore(b,share);else if(call)call.after(b);else bar.append(b);bar.classList.add('zq-three-actions');}
const topRequest=document.createElement('div');
topRequest.className='zq-top-request';
const topButton=requestButton('zq-top-button');
topButton.textContent=t('Request Help Now','Solicitar ayuda ahora');
topRequest.append(topButton);
const hint=document.createElement('span');hint.textContent=t('Choose your service • Send your location','Elige tu servicio • Envía tu ubicación');topRequest.append(hint);
const header=document.querySelector('header');
if(header){
 const headerCall=header.querySelector('nav>a[href^="tel:"]');
 if(headerCall){const actions=document.createElement('div');actions.className='zq-header-actions';headerCall.before(actions);actions.append(topButton,headerCall);}
 else header.append(topRequest);
}else document.body.prepend(topRequest);
// Bring existing service photography into the opening section.
const hero=document.querySelector('.page-hero');
const illustration=document.querySelector('#service-ai-image');
if(hero&&illustration){
 const photo=illustration.querySelector('img');
 if(photo){const layout=hero.querySelector('.wrap');const copy=document.createElement('div');copy.className='service-hero-copy';while(layout.firstChild)copy.append(layout.firstChild);layout.append(copy);layout.classList.add('service-hero-layout');
 const figure=document.createElement('figure');figure.className='service-hero-photo';photo.loading='eager';figure.append(photo);const caption=document.createElement('figcaption');caption.textContent=t('Service illustration','Ilustración del servicio');figure.append(caption);layout.append(figure);illustration.remove();}
}
const spot=document.querySelector('.hero-actions, .page-hero-actions');
if(spot){const b=requestButton('zq-inline');spot.prepend(b);}
})();
