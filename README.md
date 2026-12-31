# Happy New Year 2027 ✦ Ek chhota sa tohfa

Ek self-contained, animated New Year page — koi build step nahi, koi internet/CDN zaroori nahi.
Sab kuch local files se chalta hai, is liye folder copy karke kahin bhi share kar sakte ho.

## Kya khaas hai

- **Cinematic intro** — glowing orb with "To / From" gift tags, ghoomti rings, fireworks, confetti, bokeh, live New Year countdown aur "Kholo" par tap karte hi stars, heart firework aur shooting star.
- **Hero** — script "Happy New Year", shimmer gradient, hand-drawn underline, firework sparklers, crescent moon, chhote hint chips aur mouse parallax.
- **Night sky canvas** — twinkling stars, shooting stars, cursor ke peeche sparkle trail, click par burst.
- **Animated bike ride card** — chand, pahaad, sadak aur chalti hui bike (pure SVG + CSS).
- **Heart constellation** — 24 sitaron ka dil; kisi bhi sitare ko tap karo to naya khayal aur sparkle.
- **Khat (letter)** — dil ki baat, bina kisi pressure ke; "Haan" ya "Na" dono ka ehtram.
- **Sawaal** — "Haan, zaroor" par fireworks show; "Thora waqt chahiye" par narm jawab.
- **Soft music** — Web Audio se bana music-box ambience (koi audio file nahi); top-right "Sound On/Off" se control.
- **Mobile-friendly** — 360px se desktop tak; reduced-motion aur no-Web-Audio ke liye graceful fallback.

## Chalane ka tareeqa

1. `index.html` ko double-click karo (Chrome / Edge / Safari / Firefox).
2. Bas. Koi server ya install nahi chahiye.

Agar local server se dekhna ho:

```powershell
python -m http.server 8123
# phir browser mein: http://127.0.0.1:8123/index.html
```

## Naam ke saath personalize karo

Link ke aakhir mein `?to=` (uska naam) aur `?from=` (tumhara naam) lagao:

```
index.html?to=Ayesha&from=Bilal
```

- `to` = uska naam → intro ki line (\"Ayesha, tumhare liye ek chhota sa tohfa\"), browser title aur khat ki shuruaat.
- `from` = tumhara naam → khat ke aakhir mein signature.

Spaces ke liye `%20` use karo, jaise `?to=Ayesha%20Khan&from=Bilal`.
Naam khali chhod do to page default ("Tumhare liye…" / "— Tumhara") dikhata hai.

## Online share karna (free)

- **Netlify Drop** → [app.netlify.com/drop](https://app.netlify.com/drop) par yeh poora folder drag & drop karo, turant link mil jayega.
- **GitHub Pages** → folder ko repo mein push karo, Settings → Pages → branch select karo.
- **Vercel** → folder import karo, framework "Other" rakho.

Share karte waqt link mein `?to=...&from=...` zaroor lagao.

## Text badalna

- **Khat / wish / headings** → `index.html` mein seedha edit karo (har paragraph alag `<p>` hai).
- **Haan / Thora waqt chahiye ke jawab** → `assets/js/main.js` mein `ANSWERS` object.
- **Constellation ke khayal** → `assets/js/main.js` mein `heartHints` array.
- **Colors** → `assets/css/base.css` ke top par `:root` variables (`--gold`, `--rose`, `--violet` waghera).

## Files

```
index.html
assets/
  css/   base.css, hero.css, ride.css, story.css, responsive.css
  js/    sky.js (canvas), sound.js (music), main.js (page logic)
  fonts/ Cormorant, Great Vibes, Manrope (local woff2)
```

Koi tracking, koi external request nahi — sab kuch tumhare paas rehta hai. ✨
