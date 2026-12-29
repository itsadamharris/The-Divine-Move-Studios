/* ============================================================
   ASSET MANIFEST — single source of truth.
   Change a `src` here and it updates everywhere on the site.
   Nothing visual is hardcoded in index.html or characters.js.

   status: "approved"    final production asset
           "placeholder" temporary V1 reference, replace
           "empty"       not supplied; component self-hides
                         or shows a neutral state (never a
                         visible "TODO" to the visitor)
   ============================================================ */
window.ASSETS = {

  /* ---------- BRAND (approved) ---------- */
  "brand.studioLogo": { type:"image", status:"approved", src:"assets/brand/logo-horizontal.png" },
  "brand.monogram":   { type:"image", status:"approved", src:"assets/brand/monogram-512.png" },
  "brand.seriesLogo": { type:"image", status:"approved", src:"assets/brand/shadowstep-white.png" },
  "brand.ogImage":    { type:"image", status:"approved", src:"assets/tz/teaser-poster.jpg" },

  /* ---------- OPENING (from official teaser 35.6-43.6s) ---------- */
  "opening.video": { type:"video", status:"approved",
    src:"assets/openseq/adam-opening-v2.mp4", poster:"assets/openseq/hero-poster-v2.jpg", ratio:"480/854" },
  "opening.eyesBlack": { type:"image", status:"approved", src:"assets/openseq/eyes-black-official.jpg" },
  "opening.finalFrame": { type:"image", status:"approved", src:"assets/openseq/o_082.jpg" },
  "opening.inkReveal": { type:"video", status:"empty", src:null, webm:null, mov:null },

  /* ---------- STORY SEQUENCE ---------- */
  "story.beats": { type:"list", status:"approved", items:[
    { at:0.00, src:"assets/tz/poster-arena.jpg" },
    { at:0.16, src:"assets/tz/poster-cage.jpg" },
    { at:0.34, src:"assets/chars/adam-fighter-body-normal.jpg" },
    { at:0.50, src:"assets/tz/poster-adam.jpg" },
    { at:0.66, src:"assets/chars/mazada-body.jpg" },
    { at:0.82, src:"assets/tz/poster-shadow.jpg" }
  ]},
  "story.portrait": { type:"image", status:"approved", src:"assets/tz/poster-adam.jpg" },

  /* ---------- SHADOW STEP SECTION (teaser 55.6s -> 57.15s) ---------- */
  "shadowstep.normal": { type:"image", status:"approved", src:"assets/tz/eyes-normal.jpg" },
  "shadowstep.black":  { type:"image", status:"approved", src:"assets/tz/eyes-black.jpg" },

  /* ---------- OFFICIAL TEASER ---------- */

  /* ---------- OFFICIAL TRAILER ----------
     preview = short silent loop that autoplays in the section (light).
     full    = the whole trailer with audio, fetched only on tap.      */
  "trailer.full":    { type:"video", status:"approved", src:"assets/tz/trailer.mp4", poster:"assets/tz/trailer-poster.jpg" },
  "trailer.poster":  { type:"image", status:"approved", src:"assets/tz/trailer-poster.jpg" },

  /* ---------- WORLD (from official teaser) ---------- */
  "world.city":  { type:"video", status:"empty",    src:null, poster:null },
  "world.cage":  { type:"video", status:"empty", src:null, poster:null },
  "world.arena": { type:"video", status:"empty", src:null, poster:null },

  /* ---------- GALLERY (from official teaser) ---------- */
  /* Only on-model, roster-accurate footage belongs here.
     The two ring clips were pulled: off-model anatomy, no named
     character, and visible third-party branding. */
  "gallery.clips": { type:"list", status:"approved", items:[
    { src:"assets/tz/adam-intro.mp4",poster:"assets/tz/poster-adam.jpg",   cap:"The fighter" },
    { src:"assets/tz/shadow.mp4",    poster:"assets/tz/poster-shadow.jpg", cap:"Something in the dark" },
    { src:"assets/tz/suit.mp4",      poster:"assets/tz/poster-suit.jpg",   cap:"The offer" },
    { src:"assets/tz/inkhand.mp4",   poster:"assets/tz/poster-inkhand.jpg",cap:"Ink and shadow" },
    { src:"assets/tz/titlecard.mp4", poster:"assets/tz/eyes-black.jpg",    cap:"Book One" }
  ]},
  "outro.titlecard": { type:"video", status:"approved", src:"assets/tz/titlecard.mp4", poster:"assets/tz/eyes-black.jpg" },

  /* ---------- CHARACTERS ----------
     Per character: master (full body), face (portrait),
     cutout (alpha), turntable (frameseq), mutation (frameseq),
     clip (profile footage). Any may be empty.          */

  /* ---------- ADAM (approved, Batch 01) ---------- */
  "char.adam.thumb":            { type:"image", status:"approved", src:"assets/chars/thumb-adam.jpg" },
  "char.adam.civilian.body":    { type:"image", status:"approved", src:"assets/chars/adam-civilian-body-normal.jpg", bg:"dark" },
  "char.adam.civilian.face":    { type:"image", status:"approved", src:"assets/chars/adam-civilian-face-normal.jpg" },
  "char.adam.civilian.faceAct": { type:"image", status:"approved", src:"assets/chars/adam-civilian-face-active.jpg" },
  "char.adam.civilian.faceActShadow":{ type:"image", status:"approved", src:"assets/chars/adam-civilian-face-active-shadows.jpg" },
  "char.adam.fighter.body":     { type:"image", status:"approved", src:"assets/chars/adam-fighter-body-normal.jpg", bg:"dark" },
  "char.adam.fighter.face":     { type:"image", status:"approved", src:"assets/chars/adam-fighter-face-normal.jpg" },
  "char.adam.fighter.faceAct":  { type:"image", status:"approved", src:"assets/chars/adam-fighter-face-active.jpg" },
  "char.adam.cutout":           { type:"image", status:"approved", src:"assets/chars/adam-fighter-cutout-w.png" },
  "char.adam.civilian.bodyAct": { type:"image", status:"empty", src:null },
  "char.adam.fighter.bodyAct":  { type:"image", status:"approved", src:"assets/chars/adam-fighter-body-active.jpg", bg:"dark" },
  "char.adam.turn.full":  { type:"frameseq", status:"approved", pattern:"assets/turn/full/f_{n}.jpg",  frames:48, pad:3, start:1, ratio:"480/854", label:"Full body" },
  "char.adam.turn.upper": { type:"frameseq", status:"approved", pattern:"assets/turn/upper/f_{n}.jpg", frames:48, pad:3, start:1, ratio:"480/854", label:"Upper body" },
  "char.adam.turn.face":  { type:"frameseq", status:"approved", pattern:"assets/turn/face/f_{n}.jpg",  frames:48, pad:3, start:1, ratio:"854/480", label:"Face" },

  /* ---------- DARIUS (approved, Batch 01) ---------- */
  "char.darius.thumb": { type:"image", status:"approved", src:"assets/chars/thumb-darius.jpg" },
  "char.darius.face":  { type:"image", status:"approved", src:"assets/chars/darius-face-normal.jpg" },
  "char.darius.stages":{ type:"stages", status:"approved", items:[
      { id:"s00", label:"Normal",            src:"assets/chars/darius-body-s00.jpg", note:"Natural human skin." },
      { id:"s01", label:"Metallic Fists",    src:"assets/chars/darius-body-s01.jpg", note:"Metal begins covering the fingers and knuckles." },
      { id:"s02", label:"Metallic Forearms", src:"assets/chars/darius-body-s02.jpg", note:"Metal spreads across the forearms." },
      { id:"s03", label:"Arms & Shoulders",  src:"assets/chars/darius-body-s03.jpg", note:"Transformation progresses above the elbows to the shoulders." }
    ],
    /* reveal heights: fraction of figure height, measured from the top,
       that the metal has reached at each stage. Drives the directional
       mask so metal appears to spread rather than cross-fade. */
    reveal:[0.00,0.62,0.52,0.36]
  },
  "char.darius.turntable": { type:"frameseq", status:"empty", pattern:null, frames:36, pad:2, start:1 },


  /* ---------- MAZADA (approved, Batch 02) ---------- */
  "char.mazada.thumb": { type:"image", status:"approved", src:"assets/chars/thumb-mazada.jpg" },
  "char.mazada.body":  { type:"image", status:"approved", src:"assets/chars/mazada-body.jpg", bg:"scene" },
  "char.mazada.face":  { type:"image", status:"approved", src:"assets/chars/mazada-face.jpg" },

  /* ---------- YUKI NAKAMORA (approved, Batch 02) ---------- */
  "char.yuki.thumb": { type:"image", status:"approved", src:"assets/chars/thumb-yuki.jpg" },
  "char.yuki.body":  { type:"image", status:"approved", src:"assets/chars/yuki-body.jpg", bg:"dark" },
  "char.yuki.face":  { type:"image", status:"approved", src:"assets/chars/yuki-face.jpg" },

  /* ---------- ZERO (approved, Batch 02) ---------- */
  "char.zero.thumb":   { type:"image", status:"approved", src:"assets/chars/thumb-zero.jpg" },
  "char.zero.body":    { type:"image", status:"approved", src:"assets/chars/zero-body-normal.jpg", bg:"dark" },
  "char.zero.face":    { type:"image", status:"approved", src:"assets/chars/zero-face-normal.jpg" },
  "char.zero.faceAct": { type:"image", status:"approved", src:"assets/chars/zero-face-active.jpg" },
  "char.zero.bodyAct": { type:"image", status:"empty", src:null },

  /* ---------- ECHO (approved, Batch 02) ---------- */
  "char.echo.thumb":   { type:"image", status:"approved", src:"assets/chars/thumb-echo.jpg" },
  "char.echo.body":    { type:"image", status:"approved", src:"assets/chars/echo-body-normal.jpg", bg:"dark" },
  "char.echo.face":    { type:"image", status:"approved", src:"assets/chars/echo-face-normal.jpg" },
  "char.echo.faceAct": { type:"image", status:"approved", src:"assets/chars/echo-face-active.jpg" },
  "char.echo.bodyAct": { type:"image", status:"empty", src:null },

  /* ---------- TITAN (approved, Batch 02) ---------- */
  "char.titan.thumb":    { type:"image", status:"approved", src:"assets/chars/thumb-titan.jpg" },
  "char.titan.alone":    { type:"image", status:"approved", src:"assets/chars/titan-alone.jpg", bg:"scene" },
  "char.titan.scale":    { type:"image", status:"approved", src:"assets/chars/titan-with-adam.jpg", bg:"dark" },


  /* ============================================================
     FUTURE CHARACTER UPGRADES — empty until supplied.
     Every control below stays hidden while status is "empty".
     Fill in `src`/`pattern` and the UI appears automatically.
     ============================================================ */
  "char.darius.turn.full": { type:"frameseq", status:"approved", pattern:"assets/turn/darius/f_{n}.jpg", frames:48, pad:3, start:1, ratio:"480/854", label:"Rotation · Metal" },
  "char.darius.turn.face":  { type:"frameseq", status:"empty", pattern:null, frames:48, pad:3, start:1, ratio:"854/480", label:"Face" },
  "char.zero.turn.full": { type:"frameseq", status:"approved", pattern:"assets/turn/zero/f_{n}.jpg", frames:48, pad:3, start:1, ratio:"480/854", label:"Rotation · Code" },
  "char.echo.turn.full": { type:"frameseq", status:"approved", pattern:"assets/turn/echo/f_{n}.jpg", frames:48, pad:3, start:1, ratio:"480/854", label:"Rotation · Psi" },
  "char.mazada.turn.full":  { type:"frameseq", status:"empty", pattern:null, frames:48, pad:3, start:1, ratio:"480/854", label:"Full body" },
  "char.yuki.turn.full":    { type:"frameseq", status:"empty", pattern:null, frames:48, pad:3, start:1, ratio:"480/854", label:"Full body" },
  "char.titan.turn.full":   { type:"frameseq", status:"approved", pattern:"assets/turn/titan/f_{n}.jpg", frames:48, pad:3, start:1, ratio:"480/854", label:"Rotation" },

  /* animated facial close-ups */
  "char.adam.faceLoop":   { type:"video", status:"empty", src:null, poster:null },
  "char.darius.faceLoop": { type:"video", status:"empty", src:null, poster:null },
  "char.zero.faceLoop":   { type:"video", status:"empty", src:null, poster:null },
  "char.echo.faceLoop":   { type:"video", status:"empty", src:null, poster:null },
  "char.mazada.faceLoop": { type:"video", status:"empty", src:null, poster:null },
  "char.yuki.faceLoop":   { type:"video", status:"empty", src:null, poster:null },
  "char.titan.faceLoop":  { type:"video", status:"empty", src:null, poster:null },

  /* ability demonstration videos */
  "char.adam.abilityVid": { type:"video", status:"approved", src:"assets/tz/adam-ability.mp4", poster:"assets/tz/poster-adam-ability.jpg" },
  "char.darius.abilityVid": { type:"video", status:"approved", src:"assets/tz/darius-ability.mp4", poster:"assets/tz/poster-darius-ability.jpg" },
  "char.zero.abilityVid": { type:"video", status:"approved", src:"assets/tz/zero-ability.mp4", poster:"assets/tz/poster-zero-ability.jpg" },
  "char.echo.abilityVid": { type:"video", status:"approved", src:"assets/tz/echo-ability.mp4", poster:"assets/tz/poster-echo-ability.jpg" },

  /* character-specific cinematic footage */
  "char.adam.clip":   { type:"video", status:"empty", src:null, poster:null },
  "char.darius.clip": { type:"video", status:"empty", src:null, poster:null },
  "char.mazada.clip": { type:"video", status:"empty", src:null, poster:null },
  "char.yuki.clip":   { type:"video", status:"empty", src:null, poster:null },
  "char.zero.clip":   { type:"video", status:"empty", src:null, poster:null },
  "char.echo.clip":   { type:"video", status:"empty", src:null, poster:null },
  "char.titan.clip":  { type:"video", status:"approved", src:"assets/tz/titan-scene.mp4", poster:"assets/tz/poster-titan-scene.jpg" },
  "char.titan.scene2": { type:"video", status:"approved", src:"assets/tz/titan-scene2.mp4", poster:"assets/tz/poster-titan-scene2.jpg" },

  /* ---- AMBIENT BODY LOOPS: silent motion in the full-body view.
     Drop a clip in and the still master becomes its poster automatically. ---- */
  "char.adam.bodyLoop":    { type:"video", status:"approved", src:"assets/turnvid/adam.mp4" },
  "char.adam.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },
  "char.darius.bodyLoop":    { type:"video", status:"approved", src:"assets/turnvid/darius.mp4" },
  "char.darius.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },
  "char.mazada.bodyLoop":    { type:"video", status:"empty", src:null, poster:null },
  "char.mazada.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },
  "char.yuki.bodyLoop":    { type:"video", status:"empty", src:null, poster:null },
  "char.yuki.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },
  "char.zero.bodyLoop":    { type:"video", status:"approved", src:"assets/turnvid/zero.mp4" },
  "char.zero.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },
  "char.echo.bodyLoop":    { type:"video", status:"approved", src:"assets/turnvid/echo.mp4" },
  "char.echo.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },
  "char.titan.bodyLoop":    { type:"video", status:"approved", src:"assets/turnvid/titan.mp4" },
  "char.titan.bodyLoopAct": { type:"video", status:"empty", src:null, poster:null },

  /* RESTRICTED — production reference only. Never rendered publicly.
     Metal extends beyond the shoulders onto the torso/neck. */
  "_restricted.darius.torso":     { type:"image", status:"restricted", src:null, master:"assets/masters/RESTRICTED-darius-body-torso.png" },
  "_restricted.darius.faceTorso": { type:"image", status:"restricted", src:null, master:"assets/masters/RESTRICTED-darius-face-torso.png" },

};

/* ---------- manifest API ---------- */
window.A = {
  get(id){ return window.ASSETS[id] || null; },
  has(id){ const a=window.ASSETS[id]; return !!(a && (a.src || a.pattern || (a.items&&a.items.length))); },
  src(id){ const a=window.ASSETS[id]; return a ? (a.src||null) : null; },
  poster(id){ const a=window.ASSETS[id]; return a ? (a.poster||a.src||null) : null; },
  items(id){ const a=window.ASSETS[id]; return a&&a.items ? a.items : []; },
  /* build frame URL list for a frameseq slot */
  frames(id, opts){
    const a=window.ASSETS[id]; if(!a) return [];
    const mobile = opts && opts.mobile;
    const pat = (mobile && a.mobilePattern) ? a.mobilePattern : a.pattern;
    if(!pat) return [];
    const step = (mobile && a.mobileStep) ? a.mobileStep : 1;
    const out=[];
    for(let i=0;i<a.frames;i+=step){
      out.push(pat.replace('{n}', String(a.start+i).padStart(a.pad||3,'0')));
    }
    return out;
  }

};
