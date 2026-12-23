# Sonipat Land Guide landing page

Static site. GitHub Pages serves `docs/`. Edit `site.json` or `templates/`, then run `python build.py`.

- `python build.py --demo` builds `demo/`, a preview with the form. The preview form sends nothing.
- The form stays off until `site.json` has `form_endpoint` (https), `collector_name` and `retention`.
- The form posts JSON: name, phone, location_pref, utm_source, utm_campaign, utm_content, consent_text,
  contact_consent, contact_consent_text, consent_at.
- This repo is public. Never put a secret or a visitor's data in it.
- Photo: frame from Pexels video 34538543 (Pexels licence).
