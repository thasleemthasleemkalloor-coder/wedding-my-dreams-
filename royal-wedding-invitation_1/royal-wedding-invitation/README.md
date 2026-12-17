# Royal Wedding Invitation: Muhammed Thasleem & Zuhda Rawiyya

A static website (no build step, no backend). Open `index.html` to preview locally.

## Files
- `index.html`: structure and SEO / Open Graph tags
- `style.css` + `theme.css`: all visuals (theme.css holds the reference-inspired look)
- `script.js`: envelope animation, countdown, music, film
- `config.js`: **the only file you normally edit** (date/year, venue, map link, video, music)
- `assets/`: favicon, `og-image.png` (WhatsApp preview), put your MP4 / MP3 here

## 1. Configure (config.js)
- **Year**: `year: null` auto-targets the next 18 July. Set e.g. `year: 2027` to lock it.
- **Time**: `time` is a placeholder (`00:00`). Set the real start time, and `utcOffset` (default `+05:30`, India).
- **Map + QR**: `mapsUrl` is the venue link for the button. The QR code on the venue card is an image (`assets/venue-qr.svg`); if you change the link, regenerate it: `python3 tools/make_qr.py "<new link>" assets/venue-qr.svg` (link up to 42 characters; for longer links use any online QR generator and replace the SVG/PNG).
- **Time text / couple image**: `timeText` (e.g. "7:00 PM onwards") appears on the date card; `coupleImg` (a transparent PNG you own) appears in the film.
- **Video**: copy your MP4 to `assets/invitation.mp4`, set `videoSrc: "assets/invitation.mp4"` (vertical 9:16, under ~15 MB works best on mobile data). Empty = built-in cinematic film.
- **Music**: copy a licensed MP3 to `assets/music.mp3`, set `musicSrc`. Empty = built-in soft instrumental. Music starts only after the guest taps the seal and can be paused with the button at top right.

## 2. Publish (free options)
**Netlify Drop (easiest):** go to app.netlify.com/drop and drag the whole folder in. You get a link like `https://name.netlify.app`; rename it under Site settings, or attach your own domain.
**Cloudflare Pages / GitHub Pages / Vercel:** upload the folder as a static site; no build command, output directory = root.

## 3. Fix the WhatsApp preview (important)
1. Open `index.html` and replace every `https://YOUR-DOMAIN/` with your real link (3 places: `og:image`, `og:url`, `twitter:image`). Image URLs must be absolute.
2. Re-upload. `assets/og-image.png` is a simple placeholder; replace it with a nicer 1200x630 image (keep under 300 KB).
3. WhatsApp caches previews. If it shows an old or blank preview, add `?v=2` to the link you share.
4. Test by sending the link to yourself first.

## 4. Share
Send the link in WhatsApp (works in chat, groups and broadcast lists). Guests open it, tap the gold seal, and the experience begins.

## Notes
- Fonts load from Google Fonts (needs internet); elegant serif fallbacks are built in.
- Honors "reduce motion" accessibility settings.
- No photographs of the couple are used. To add some, place them in `assets/` and add `<img>` tags where you like.
