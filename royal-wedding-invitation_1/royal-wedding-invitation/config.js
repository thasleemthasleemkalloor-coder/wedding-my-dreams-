/* ==========================================================
   EDIT THIS FILE to change the details of the invitation.
   You never need to touch script.js or style.css for these.
   ========================================================== */
window.WEDDING = {
  // ---- DATE -------------------------------------------------
  // Year is left empty on purpose. When null, the countdown automatically
  // targets the NEXT upcoming 18 July. Set a number (e.g. 2027) to fix it.
  year: null,
  month: 7,          // 1-12  (7 = July)
  day: 18,
  time: "11:00",     // 24h start time (11:00 AM)
  timeText: "11:00 AM",      // optional text shown on the date card, e.g. "7:00 PM onwards"
  utcOffset: "+05:30", // Pothencode, Kerala = India Standard Time. Change if needed.

  // ---- VENUE / MAP -----------------------------------------
  venueName: "TK Convention Center",
  venuePlace: "Pothencode",
  // Venue map link (used by the View Location button).
  // The QR code image (assets/venue-qr.svg) is separate: if you change this link,
  // regenerate it with:  python3 tools/make_qr.py "<new link>" assets/venue-qr.svg
  mapsUrl: "https://share.google/jwABYumdP0nYAuVjl",

  // ---- VIDEO -----------------------------------------------
  // Leave "" to show the built-in cinematic invitation film.
  // To use your own video, put the file in /assets and set e.g. "assets/invitation.mp4"
  videoSrc: "",
  heroImg: "assets/hero.jpg", // picture revealed when the curtains open (replace with your clean original)
  coupleImg: "",    // optional: your own couple illustration/photo (transparent PNG) shown in the film, e.g. "assets/couple.png"
  videoPoster: "",   // optional, e.g. "assets/poster.jpg"

  // ---- MUSIC -----------------------------------------------
  // Leave "" to use the built-in soft instrumental pad (generated in the browser,
  // no copyright issues). Or set "assets/music.mp3" for your own licensed track.
  musicSrc: ""
};
