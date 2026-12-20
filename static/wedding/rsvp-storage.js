'use strict';
window.MehendiRsvpStorage = (() => {
 const endpoint = window.MehendiRsvpConfig?.endpoint || '';
 const configured = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint);
 function randomHex(bytes) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), value => value.toString(16).padStart(2, '0')).join('');
 }
 function save(response) {
  if (!configured) return Promise.reject(new Error('not_configured'));
  return new Promise((resolve, reject) => {
   const requestId = randomHex(16);
   const frame = document.createElement('iframe');
   frame.name = 'mehendi-rsvp-' + requestId;
   frame.title = 'Sending your Mehendi RSVP';
   frame.hidden = true;
   const form = document.createElement('form');
   form.method = 'POST'; form.action = endpoint; form.target = frame.name; form.hidden = true;
   for (const [name, value] of Object.entries({ requestId, origin: location.origin, payload: JSON.stringify(response) })) {
    const input = document.createElement('input'); input.type = 'hidden'; input.name = name; input.value = value; form.append(input);
   }
   let timer;
   function finish(error) {
    clearTimeout(timer); window.removeEventListener('message', onMessage); frame.remove(); form.remove();
    if (error) reject(error); else resolve({ id: response.id });
   }
   function onMessage(event) {
    let sender;
    try { sender = new URL(event.origin); } catch { return; }
    if (sender.protocol !== 'https:' || !(sender.hostname === 'script.google.com' || sender.hostname.endsWith('.googleusercontent.com'))) return;
    const data = event.data;
    if (!data || data.type !== 'wedding-rsvp-result' || data.requestId !== requestId) return;
    if (data.ok === true && data.id === response.id) finish();
    else finish(new Error(data.code || 'save_failed'));
   }
   window.addEventListener('message', onMessage);
   // A form POST avoids depending on Google's cross-origin fetch/redirect behavior.
   // Loading the iframe alone never counts as a successful save.
   timer = setTimeout(() => finish(new Error('unconfirmed')), 45000);
   document.body.append(frame, form);
   try { form.submit(); } catch { finish(new Error('save_failed')); }
  });
 }
 return Object.freeze({ configured, randomHex, save });
})();
