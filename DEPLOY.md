# Deploying to GitHub + Cloudflare

Short answer: **yes, it will render fine.** Nothing here needs a build
step, a server, or a database — it's one HTML file and a folder of
media. But there are four things worth knowing before you push.

---

## 1. Three things I fixed for this specifically

**Social share image was broken.** The `og:image` was a relative path.
Twitter, Discord, WhatsApp and iMessage all reject those — they need a
full `https://` URL. Anyone sharing your link would have got a blank
card. Now hardcoded to `https://thedivinemove.com/...`, which means
**it only works once the domain is live** — on a `github.io` preview
URL the share card won't resolve. That's expected, not a bug.

**Favicon paths started with `/`.** Fine at `thedivinemove.com`, broken
at `username.github.io/repo-name`. Now relative, so both work.

**Anton (the display font) is now self-hosted** from `assets/fonts/`.
It was loading from Google Fonts only. If that request is slow or
blocked, your headlines would have fallen back to a generic sans and
the whole page would have looked wrong. Google Fonts is still the
primary source; the local copy is the safety net.

---

## 2. Files already included for you

| File | Why |
|---|---|
| `CNAME` | Tells GitHub Pages your domain is `thedivinemove.com` |
| `.nojekyll` | Stops GitHub's Jekyll processor touching your files |
| `robots.txt` | Lets search engines index the site |
| `sitemap.xml` | Helps Google find it |
| `_headers` | Cache rules — media cached a year, HTML never cached |

**Note on `_headers`:** that's a Cloudflare Pages / Netlify format.
GitHub Pages ignores it. If you deploy via GitHub Pages, set caching
in Cloudflare's dashboard instead (see below). If you deploy via
**Cloudflare Pages**, it works automatically — which is one reason
Cloudflare Pages is the better choice here.

`_headers` also sets baseline security headers (CSP, `X-Frame-Options`,
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`). On
GitHub Pages behind Cloudflare, replicate those with a Cloudflare
**Rules → Transform Rules → Modify Response Header** rule for `/*` — see
the same values in `_headers`.

---

## 3. The one real risk: video on Cloudflare's free plan

The site is 38MB, and 32MB of that is video.

Cloudflare's self-serve terms (section 2.8) restrict using the free
CDN to serve large amounts of video. A handful of short MP4s on a
low-traffic site is normally fine and thousands of sites do exactly
this — but if Shadow Step takes off and you're pushing serious
traffic, you could get a notice.

Two things protect you:

- The page only loads the hero clip up front (**2.5MB desktop, 0.5MB
  mobile**). The rest download only when scrolled into view. Most
  visitors never pull all 32MB.
- If you ever do get flagged, the fix is moving the clips to
  Cloudflare Stream or hosting them as unlisted YouTube embeds. Tell
  me and it's a small change.

GitHub's own limits are not a problem: your biggest file is 3.7MB
against a 100MB ceiling, and the repo is well under the 1GB soft
limit. No Git LFS needed.

---

## 4. Deploy steps

**Option A — Cloudflare Pages (recommended)**

Better fit: `_headers` works, caching is automatic, and video is on
Cloudflare's own infrastructure rather than proxied from elsewhere.

1. Push this folder to a GitHub repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect
   to Git → pick the repo.
3. Build settings: **Framework preset: None. Build command: leave
   empty. Output directory: `/`**
4. Custom domains → add `thedivinemove.com`. Cloudflare handles the
   DNS itself since it's your registrar/nameserver.

**Option B — GitHub Pages behind Cloudflare**

1. Push to a repo, Settings → Pages → deploy from `main`, root.
2. In Cloudflare DNS add four A records for the apex pointing at
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`, proxied (orange cloud).
3. In GitHub Pages settings tick **Enforce HTTPS** once the cert
   issues. If it fails to issue, set Cloudflare SSL to **Full
   (strict)** — Flexible causes a redirect loop.
4. Delete `_headers` (GitHub ignores it) and set cache rules in
   Cloudflare instead: Rules → Cache Rules → for `/assets/*` set Edge
   TTL to a year.

Either way: **case matters.** GitHub and Cloudflare are both
case-sensitive where your laptop probably isn't. All filenames here
are already lowercase and hyphenated, so don't rename anything to
`Assets/` or `Hero-Walk.mp4`.

---

## 5. After it's live, check these

- Open on a phone on mobile data — confirm the hero plays and the
  page doesn't crawl.
- Paste your link into Discord or WhatsApp — the share card should
  show the rooftop image with the SHADOW STEP billboard.
- Scroll the whole page and watch the network tab: clips should load
  as you reach them, not all at once.

If any of those look wrong, tell me what you saw and I'll fix it.
