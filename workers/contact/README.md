# cigarnexus-contact Worker

Handles `POST /api/contact` for https://cigarnexus.app/contact.html.

Flow: same-origin check, JSON or form body, field validation, honeypot (`company`),
rate limit (5 per minute per IP, Workers Rate Limiting binding), Turnstile Siteverify
(action `contact`, hostnames cigarnexus.app and www), then one email to
contact@cigarnexus.app through Fastmail JMAP (Email/set in Drafts, EmailSubmission/set,
moved to Sent on success). Reply-To is the sender's email when given. No auto-reply.

Secrets live only in Cloudflare: `FASTMAIL_API_TOKEN`, `TURNSTILE_SECRET`.
Deploy: `npx wrangler deploy` from this folder (the site's GitHub deploy does not touch it).
