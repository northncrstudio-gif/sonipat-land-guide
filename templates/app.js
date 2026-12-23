// Keeps the video link tags (utm_source, utm_campaign, utm_content) with the lead, and sends the form.
(function () {
  var KEYS = ['utm_source', 'utm_campaign', 'utm_content'];
  var query = new URLSearchParams(location.search);
  var tags = {};
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem('utm') || '{}') || {}; } catch (e) { saved = {}; }
  var fresh = KEYS.some(function (k) { return query.has(k); });
  KEYS.forEach(function (k) {
    var v = fresh ? query.get(k) : saved[k];
    tags[k] = /^[\w.-]{1,80}$/.test(v || '') ? v : '';
  });
  try { sessionStorage.setItem('utm', JSON.stringify(tags)); } catch (e) { /* storage blocked: tags still work on this page */ }

  var form = document.getElementById('lead');
  if (!form) return;
  if (!tags.utm_campaign) tags.utm_campaign = document.body.dataset.channel;
  KEYS.forEach(function (k) { form.elements[k].value = tags[k]; });

  function indianMobile(raw) {
    var d = raw.replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d[0] === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? '+91' + d : '';
  }
  function show(id, msg) {
    document.getElementById(id + '-err').textContent = msg;
    var el = document.getElementById(id);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    el.setAttribute('aria-describedby', id + '-err');
    return !msg;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var status = document.getElementById('status');
    var name = form.elements.name.value.trim();
    var phone = indianMobile(form.elements.phone.value);
    var checks = [
      ['name', show('name', name ? '' : 'Apna naam likho.')],
      ['phone', show('phone', phone ? '' : '10 digit ka mobile number likho.')],
      ['consent', show('consent', form.elements.consent.checked ? '' : 'Checklist bhejne ke liye yahan tick karo.')]
    ];
    var bad = checks.filter(function (c) { return !c[1]; })[0];
    if (bad) { status.textContent = ''; document.getElementById(bad[0]).focus(); return; }
    var contact = form.elements.contact.checked;
    var lead = {
      name: name, phone: phone, location_pref: form.elements.location_pref.value,
      utm_source: tags.utm_source, utm_campaign: tags.utm_campaign, utm_content: tags.utm_content,
      consent_text: document.getElementById('consent-text').textContent.trim(),
      contact_consent: contact,
      contact_consent_text: contact ? document.getElementById('contact-text').textContent.trim() : '',
      consent_at: new Date().toISOString()
    };
    if (!form.dataset.endpoint) {
      status.textContent = 'Yeh sirf demo hai. Aapki details kahin nahi bheji gayi.';
      return;
    }
    var button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'Bhej rahe hain...';
    fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); status.textContent = 'Ho gaya. Checklist WhatsApp par aa rahi hai.'; })
      .catch(function () { status.textContent = 'Nahi bhej paye. Internet dekh kar dobara bhejo.'; })
      .then(function () { button.disabled = false; });
  });
})();
