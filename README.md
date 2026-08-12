# The Divine Move Studios — thedivinemove.com

One HTML file plus assets. No build tools, no CMS.

For hosting instructions see **DEPLOY.md**.

---

## The only block you need to edit

Open `index.html`, scroll to the bottom, find `UPDATE CONFIG`:

```js
const CONFIG = {
  trailerLive: false,
  trailerYouTubeId: "",        // just the ID, e.g. "dQw4w9WgXcQ"

  episode1Live: false,
  episode1Url: "",             // full YouTube link

  useSeamlessHeroLoop: true
};
```

**When the teaser is ready**
1. `trailerLive: true`
2. Paste the video ID into `trailerYouTubeId`
   (from `youtube.com/watch?v=ABC123`, the ID is `ABC123`)

**When Episode 1 drops**
1. `episode1Live: true`
2. Paste the full YouTube link into `episode1Url`

The hero status becomes NOW STREAMING, the hero button becomes "Watch
Episode 1", the Watch section rewrites itself, and the slate card
updates. One flag, four places.

**Hero loop switch**
`useSeamlessHeroLoop: true` plays the crossfaded version (the closing
close-up dissolves back into the opening wide shot, so it repeats with
no visible cut). Set `false` to use your original uncut clip. Both are
included — your originals were never modified.

---

## Adding a second series

Find `oGrid`. Copy the `oCard live` block, swap the image, number and
title, delete one `oCard tba` placeholder.

## Adding clips to the reel

Find `reelTrack`. Each clip is one `cell` block — copy it, point
`data-src` at the new video and the `img` at its poster frame. Cards
with class `still` are image-only and don't play video.

---

## What's in assets/

**video/** — each clip in two versions:
- `name.mp4` — seamless loop (what the site uses)
- `name-raw.mp4` — your original cut, untouched
- `hero-walk-mobile.mp4` — 0.5MB version, auto-loads on phones

**art/** — the key art you supplied:

| File | Where it appears |
|---|---|
| `adam-standing` | Adam's profile panel |
| `city-wide` | "Rule it or vanish" world section |
| `goliath` | Opponents section + reel card |
| `adam-portrait` | Reel card |
| `power-tendrils` | Teaser section background |
| `rooftop-billboards` | Slate card + social share image |
| `adam-sheet` | Not placed — production reference, see below |

The `-sm` variants are half-size copies, currently unused. They're
there for a responsive-image pass if the site ever needs it. Safe to
delete if you want a leaner repo.

**The Adam character sheet** is production reference (height, build,
personality notes), not audience-facing art. It would work as a
"behind the studio" beat later, but on a launch page it gives away
things the show should reveal. Say the word and I'll place it.

**img/** — poster frames from each clip. These show while video loads
and for reduced-motion users.

**brand/** — `logo-horizontal.png` (header/footer), `monogram-512.png`,
`shadowstep-white.png` (the series logo used over video),
`shadowstep-full.png` (with black smoke, for solid black backgrounds),
and `icon-1024.png` for your YouTube, Instagram and TikTok profile
pictures.

**fonts/** — Anton, self-hosted so headlines still render correctly if
Google Fonts is slow or blocked.

---

## Performance

Background clips don't download until scrolled into view, so the page
opens on the hero alone (~2.5MB desktop, ~0.5MB mobile) rather than
pulling 32MB up front. Video pauses when scrolled past. Reduced-motion
users get poster frames instead of playing video.

---

## Still open

- Hero button says "Watch the Teaser" but no teaser exists yet.
- Footer assumes `@thedivinemovestudios` on YouTube, TikTok, Instagram,
  and `hello@thedivinemove.com` as contact.
