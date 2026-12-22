# The project brief, /hire/brief/

Page: `src/pages/hire/brief.astro`, `src/lib/pages/brief.ts`. Server: `worker/enquiry.js`. Tests: `node --test worker/enquiry.test.mjs`.

## The rules it is built on

1. **"Sent" means it's kept.** The brief is in the database before the page says so, and email comes after. If the database is down, the page says "Sent" only once the mail service has accepted it.
2. **Suspicion picks the lane, not the outcome.** A failed bot check means waiting for the hourly digest. The only no is a full lane (100 unchecked briefs a day), or an unchecked brief while the database is down.
3. **Nothing is given up on.** An unsent brief is tried again by the hourly run until it's accepted, and is never deleted before that. If a digest is refused, its briefs go one by one, and the refused ones move to the back.
4. **Every refusal is honest.** The text stays on the page, with a way to email or copy it.
5. **Two alarms, on different roads.** GitHub asks `/api/health` once a day and emails if the answer is bad. GitHub switches such jobs off in public repos after 60 days without activity, so the form also sends a weekly "I'm alive" email. If that stops coming, something is wrong.

## What happens to a request

| Step | Stops | If it breaks |
|---|---|---|
| Firewall rule | floods, before they use the daily quota | |
| Host, method, origin, JSON type, 16 KB | other websites, junk | |
| Field checks, most invisible characters removed | hidden instructions, broken addresses | |
| Same id already stored? | double sends. Same id with other words gets a 409 and a new id | carries on |
| 10 a minute per network | crude scripts | carries on |
| Turnstile | nothing: it picks the lane | unchecked lane |
| One write, limits inside it | two requests taking the last place | checked briefs go straight to email, 10 a minute at most |
| Email | | hourly digest |

Per day: 20 separate emails (3 per network), then hourly digests of up to 200, one digest per lane. Room for 300 checked and 100 unchecked briefs.

## What it can't do

- Tell a good AI agent from a bad one. It limits what any sender can cost, whoever they are.
- Stop a convincing lie, or make an AI assistant ignore one. The mail marks every stranger's line with `>` and says where each link really goes (not bare names like `evil.example`, because `Next.js` looks the same), but the real protection is an assistant that can't send, pay or open things on its own.
- Stay open through a big paid attack: 300 solved checks fill the day. The email address on the page still works.
- Protect the Worker's daily quota on its own. That's the firewall rule's job.

## Setup on Cloudflare

Done on 22 December 2026:

- Database `shoryavardhaan-enquiries`, with `migrations/0001_enquiries.sql` applied.
- Turnstile widget "Project brief", for `shoryavardhaan.com` only. It loads on `/hire/brief/` and nowhere else. The rest of the site has no bot checks, on purpose: search engines and AI assistants should read it.
- Worker secrets `TURNSTILE_SECRET` and `ENQUIRY_TO` (the inbox `hello@` forwards to). A test email from `forms@` arrived there.

- A second Turnstile widget, "Local testing", that only works on `localhost`.
- Two firewall rules (Security > Security rules), both only for addresses that start with `/api/`:

1. Custom rule, action Block: `starts_with(http.request.uri.path, "/api/") and not (http.request.method eq "POST" and http.request.uri.path eq "/api/enquiry") and not (http.request.method eq "GET" and http.request.uri.path eq "/api/health")`
2. Rate limiting rule, action Block for 10 seconds: `starts_with(http.request.uri.path, "/api/")`, 20 requests per 10 seconds per IP.

Bot Fight Mode is off and should stay off: it covers the whole site, and it can block GitHub's daily question.

After the first deploy: send one real brief from a phone and see it arrive, then run the "Form health" action by hand an hour later. Never press "Report spam" on these mails: Cloudflare may then stop sending to that inbox.

Run it locally: `npx wrangler d1 migrations apply DB --local`, then `npx wrangler dev`, with a `.dev.vars` copied from `.dev.vars.example` and a build made with `PUBLIC_TURNSTILE_SITEKEY` set to the "Local testing" widget's site key.
