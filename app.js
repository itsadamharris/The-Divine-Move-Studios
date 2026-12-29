/* ============================================================
   THE DIVINE MOVE 2.0 — runtime
   Engines: FrameSeq (progressive), Opening, Characters,
   ShadowStep demo, Mutation scrubber, Turntable, Gallery.
   Every visual comes from window.ASSETS via window.A.
   ============================================================ */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOB=matchMedia('(max-width: 820px)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
window.__TDM={RM,MOB,clamp,$,$$};

/* ============================================================
   FrameSeq — progressive, interruptible frame-sequence loader.
   Loads a coarse pass first (every Nth frame) so the sequence is
   scrubbable almost immediately, then fills in the gaps.
   Nearest-loaded frame is drawn until the exact one arrives.
   ============================================================ */
class FrameSeq{
  constructor(urls,{onFirst,onProgress}={}){
    this.urls=urls; this.n=urls.length;
    this.imgs=new Array(this.n); this.ok=new Array(this.n).fill(false);
    this.loaded=0; this.onFirst=onFirst; this.onProgress=onProgress;
    this.firstDone=false; this.started=false;
  }
  _load(i){
    return new Promise(res=>{
      if(this.imgs[i]) return res();
      const im=new Image(); im.decoding='async';
      im.onload=()=>{ this.ok[i]=true; this.loaded++;
        if(!this.firstDone){this.firstDone=true; this.onFirst&&this.onFirst();}
        this.onProgress&&this.onProgress(this.loaded/this.n); res(); };
      im.onerror=()=>{ this.loaded++; this.onProgress&&this.onProgress(this.loaded/this.n); res(); };
      im.src=this.urls[i]; this.imgs[i]=im;
    });
  }
  async start(){
    if(this.started||!this.n) return; this.started=true;
    // pass 1: first frame immediately
    await this._load(0);
    // pass 2: coarse — every 6th
    const coarse=[]; for(let i=6;i<this.n;i+=6) coarse.push(i);
    await this._chunk(coarse,3);
    // pass 3: everything else, low concurrency so it never blocks scroll
    const rest=[]; for(let i=1;i<this.n;i++) if(!this.imgs[i]) rest.push(i);
    this._chunk(rest,2);
  }
  async _chunk(list,conc){
    let k=0;
    const worker=async()=>{ while(k<list.length){ const i=list[k++]; await this._load(i); } };
    await Promise.all(Array.from({length:conc},worker));
  }
  /* nearest already-decoded frame to index i */
  nearest(i){
    if(this.ok[i]) return this.imgs[i];
    for(let d=1;d<this.n;d++){
      if(i-d>=0&&this.ok[i-d]) return this.imgs[i-d];
      if(i+d<this.n&&this.ok[i+d]) return this.imgs[i+d];
    }
    return null;
  }
  at(p){ return this.nearest(Math.min(this.n-1,Math.max(0,Math.round(p*(this.n-1))))); }
}
window.FrameSeq=FrameSeq;

/* cover-draw helper */
function cover(ctx,img,W,H){
  if(!img||!img.width) return;
  const ir=img.width/img.height, cr=W/H;
  let w,h,x,y;
  if(ir>cr){h=H;w=h*ir;x=(W-w)/2;y=0}else{w=W;h=w/ir;x=0;y=(H-h)/2}
  ctx.drawImage(img,x,y,w,h);
}
function containDraw(ctx,img,W,H){
  if(!img||!img.width) return;
  const ir=img.width/img.height, cr=W/H;
  let w,h,x,y;
  if(ir>cr){w=W;h=w/ir;x=0;y=(H-h)/2}else{h=H;w=h*ir;y=0;x=(W-w)/2}
  ctx.drawImage(img,x,y,w,h);
}
window.__TDM.cover=cover; window.__TDM.containDraw=containDraw;
})();

/* ============================================================
   OPENING — the official clip plays on arrival, full quality.
   Scroll then carries the eye-black / ink / logo beat.
   ============================================================ */
(function(){
const {RM,clamp,$,$$}=window.__TDM, A=window.A;
const opening=$('#opening'); if(!opening) return;
const vid=$('#opVid'), vbg=$('#opVidBg'), pres=$('#opPresents'), eyes=$('#opEyes'), tint=$('#opTint'),
      logo=$('#opLogo'), ink=$('#inkCanvas'), ictx=ink.getContext('2d'),
      cue=$('#opScroll'), cta=$('#opCta');

const V=A.get('opening.video')||{};
if(V.src){ vid.src=V.src; if(V.poster) vid.poster=V.poster; if(vbg) vbg.src=V.src; }
if(RM) vid.removeAttribute('autoplay');
const eSrc=A.src('opening.eyesBlack');
if(eSrc) eyes.src=eSrc; else eyes.style.display='none';

/* hold the final expression once the clip has played through */
vid.addEventListener('ended',()=>{ try{vid.pause()}catch(e){} });

function fit(){
  const d=Math.min(devicePixelRatio||1,2);
  ink.width=innerWidth*d; ink.height=innerHeight*d;
  ictx.setTransform(d,0,0,d,0,0); draw();
}

/* ink-black smoke: layered soft plumes, faint violet rim light.
   No bright particles — this reads as shadow, not sparkle. */
const puffs=[];
for(let i=0;i<22;i++) puffs.push({
  a:Math.random()*6.28, r:.05+Math.random()*.34,
  w:120+Math.random()*220, s:.6+Math.random()*.9, wob:Math.random()*6.28
});
function drawInk(t){
  ictx.clearRect(0,0,innerWidth,innerHeight);
  if(t<=0) return;
  const cx=innerWidth*.5, cy=innerHeight*.46, R=Math.max(innerWidth,innerHeight);
  // violet underlight first, so it sits behind the black
  const vg=ictx.createRadialGradient(cx,cy,0,cx,cy,R*.6*t);
  vg.addColorStop(0,'rgba(120,60,210,'+(.26*t)+')');
  vg.addColorStop(.6,'rgba(60,24,120,'+(.14*t)+')');
  vg.addColorStop(1,'rgba(0,0,0,0)');
  ictx.fillStyle=vg; ictx.fillRect(0,0,innerWidth,innerHeight);
  // black plumes
  puffs.forEach((p,i)=>{
    const reach=t*p.r*R*1.7*p.s;
    const ang=p.a+Math.sin(p.wob+t*2)*0.25;
    const x=cx+Math.cos(ang)*reach, y=cy+Math.sin(ang)*reach*.8;
    const rad=p.w*(0.7+t*2.3);
    const g=ictx.createRadialGradient(x,y,0,x,y,rad);
    g.addColorStop(0,'rgba(4,2,8,'+(.55*t)+')');
    g.addColorStop(.45,'rgba(8,4,16,'+(.34*t)+')');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ictx.fillStyle=g; ictx.beginPath(); ictx.arc(x,y,rad,0,6.3); ictx.fill();
  });
  // final blackout
  const g2=ictx.createRadialGradient(cx,cy,0,cx,cy,R*.85*t);
  g2.addColorStop(0,'rgba(2,1,5,'+(.95*t*t)+')');
  g2.addColorStop(.7,'rgba(10,4,22,'+(.6*t*t)+')');
  g2.addColorStop(1,'rgba(0,0,0,'+(.2*t)+')');
  ictx.fillStyle=g2; ictx.fillRect(0,0,innerWidth,innerHeight);
}

function draw(){
  const r=opening.getBoundingClientRect();
  const total=opening.offsetHeight-innerHeight;
  const p=total>0?clamp(-r.top/total):0;
  const e=clamp((p-0.30)/0.26);            // eyes blacken
  if(eSrc) eyes.style.opacity=e;
  tint.style.opacity=e*0.5;
  const t=clamp((p-0.52)/0.30);            // ink consumes
  if(!RM) drawInk(t);
  const l=clamp((p-0.74)/0.26);            // logo emerges through the darkness
  logo.style.opacity=l;
  logo.style.transform='scale('+(.97+l*.03)+')';
  cue.style.opacity=p>.05?0:1;
  if(pres) pres.style.opacity=clamp(1-(p/0.18));
  cta.style.opacity=1;                      // always reachable
  if(p>0.30 && !vid.paused) { try{vid.pause();if(vbg)vbg.pause()}catch(err){} }
  if(p<=0.05 && vid.paused && !RM) { vid.play().catch(()=>{}); if(vbg) vbg.play().catch(()=>{}); }
}
addEventListener('resize',fit); addEventListener('scroll',draw,{passive:true});
fit(); draw();
})();

/* ============================================================
   CHARACTERS — interactive showcase
   Adam:   outfit selector + mutation activation + body/face
   Darius: mutation stage slider with directional metal reveal
   All imagery read from the manifest. Nothing hardcoded.
   ============================================================ */
(function(){
const {RM,clamp,$,$$}=window.__TDM, A=window.A;
const C=window.CHARACTERS;
const stage=$('#chStage'); if(!stage) return;
const rail=$('#chRail'), art=$('#chArt'), info=$('#chInfo'),
      glow=$('#chGlow'), count=$('#chCount'), nameBg=$('#chNameBg'),
      ctrls=$('#chCtrls');

let cur=0;
const S={ outfit:0, active:false, view:'body', stage:0 };

/* which characters have any public art at all */
function hasArt(c){
  if(c.classified) return false;
  if(c.outfits) return c.outfits.some(o=>A.has(o.body));
  if(c.slots&&c.slots.stages) return ((A.get(c.slots.stages)||{}).items||[]).length>0;
  return false;
}
function thumbOf(c){
  if(c.classified) return null;
  return A.src(c.thumb) || A.src(c.slots&&c.slots.face) ||
         (c.outfits&&A.src(c.outfits[0].face)) || null;
}

/* ---------- roster ---------- */
C.forEach((c,i)=>{
  const b=document.createElement('button');
  b.className='thumb'; b.setAttribute('aria-label',c.name);
  const t=thumbOf(c);
  if(c.classified){ b.className='thumb classified';
    b.innerHTML='<span class="mk">?</span><span class="tn">Classified</span>'; }
  else b.innerHTML=(t?'<img src="'+t+'" alt="" loading="lazy">'
                :'<span class="mk">'+c.name.charAt(0)+'</span>')
    +'<span class="tn">'+c.name+'</span>';
  b.addEventListener('click',()=>show(i));
  rail.appendChild(b);
});

/* ---------- image layer helpers ---------- */
function layer(src,cls){
  const im=document.createElement('img');
  im.className='master '+(cls||''); im.src=src; im.alt=''; im.decoding='async';
  return im;
}

/* current Adam-style image set */
function adamCurrent(c){
  const o=c.outfits[S.outfit];
  if(S.view==='face'){
    if(S.active) return A.src(o.faceActAlt)||A.src(o.faceAct)||A.src(o.face);
    return A.src(o.face);
  }
  if(S.active && A.has(o.bodyAct)) return A.src(o.bodyAct);
  return A.src(o.body);
}
function adamActiveAvailable(c){
  const o=c.outfits[S.outfit];
  return S.view==='face' ? (A.has(o.faceAct)||A.has(o.faceActAlt)) : A.has(o.bodyAct);
}


/* Loop videos are created once, kept decoded, and re-attached on
   selection. Re-creating them per click is what caused the pause
   before playback. */
const vidCache=new Map();
function loopVideo(key, fallbackPoster){
  let v=vidCache.get(key);
  if(!v){
    const a=A.get(key)||{};
    v=document.createElement('video');
    v.className='master'; v.muted=true; v.loop=true; v.playsInline=true;
    v.setAttribute('muted',''); v.setAttribute('playsinline','');
    v.preload='auto';
    if(a.poster) v.poster=a.poster; else if(fallbackPoster) v.poster=fallbackPoster;
    v.src=A.src(key);
    v.load();
    vidCache.set(key,v);
  }
  return v;
}
function attachLoop(key, fallbackPoster, still){
  const v=loopVideo(key, fallbackPoster);
  art.appendChild(v);
  const reveal=()=>{
    v.classList.add('on');
    if(still){ still.classList.remove('on'); still.style.opacity='0'; }
    stage.classList.add('has-loop');
  };
  if(v.readyState>=2) reveal(); else v.addEventListener('loadeddata',reveal,{once:true});
  try{ v.currentTime=0; }catch(e){}
  const pr=v.play(); if(pr&&pr.catch) pr.catch(()=>{});
  return v;
}
/* pre-warm every character loop as soon as the roster is in view,
   so the first click on any of them is instant too */
function prewarmLoops(){
  (window.CHARACTERS||[]).forEach(c=>{
    const k=(c.media||{}).bodyLoop;
    if(A.has(k)) loopVideo(k);
  });
}

/* ---------- render art ---------- */
function paint(c){
  art.innerHTML='';
  stage.classList.remove('no-art','is-face','is-stages','activated','has-loop');
  stage.dataset.fx = (S.active && c.fx) ? c.fx : '';
  if(c.classified){ stage.classList.add('no-art'); return; }

  if(c.outfits){
    const src=adamCurrent(c);
    if(!src){ stage.classList.add('no-art'); return; }
    const im=layer(src, S.view==='face'?'face-fit':'feather');
    art.appendChild(im);
    requestAnimationFrame(()=>im.classList.add('on'));
    // video-first: in the body view, an ambient loop replaces the still when one exists.
    // The still stays underneath as the poster, so nothing flashes empty while it loads.
    if(S.view==='body'){
      const md0=c.media||{};
      const bl=S.active&&A.has(md0.bodyLoopAct)?md0.bodyLoopAct:md0.bodyLoop;
      if(A.has(bl)&&!RM) attachLoop(bl, src, im);
    }
    if(S.view==='face'){
      stage.classList.add('is-face');
      const fl=(c.media||{}).faceLoop;
      if(A.has(fl)){
        const v=document.createElement('video');
        v.className='master face-fit on'; v.muted=true; v.loop=true; v.playsInline=true;
        v.preload='none'; v.src=A.src(fl); if(A.get(fl).poster) v.poster=A.get(fl).poster;
        art.appendChild(v); if(!RM) v.play().catch(()=>{});
      }
    }
    // activation atmosphere
    stage.classList.toggle('activated', S.active);
    return;
  }

  if(c.slots&&c.slots.stages && A.get(c.slots.stages)){
    const st=A.get(c.slots.stages);
    stage.classList.add('is-stages');
    if(S.view==='face'){
      const f=A.src(c.slots.face);
      if(f){ const im=layer(f,'face-fit'); art.appendChild(im); requestAnimationFrame(()=>im.classList.add('on')); }
      return;
    }
    /* stack every stage; reveal higher stages with a top-down mask so
       metal appears to spread down the arms rather than cross-fade */
    st.items.forEach((it,k)=>{
      const im=layer(it.src,'feather stage-l');
      im.dataset.k=k;
      art.appendChild(im);
      requestAnimationFrame(()=>{ im.classList.add('on'); applyStageMask(); });
    });
    applyStageMask();
    // at the default stage, the rotation plays over the stills; touching the
    // stage controls drops back to them so the pips still mean something.
    const md1=c.media||{};
    if(S.stage===0 && !S.active && A.has(md1.bodyLoop) && !RM){
      const v=attachLoop(md1.bodyLoop, st.items[0].src, null);
      const hide=()=>art.querySelectorAll('.stage-l').forEach(x=>{x.classList.remove('on');x.style.opacity='0';});
      if(v.readyState>=2) hide(); else v.addEventListener('loadeddata',hide,{once:true});
    }
    return;
  }

  if(A.has(c.slots&&c.slots.master)){
    const im=layer(A.src(c.slots.master),'feather');
    art.appendChild(im); requestAnimationFrame(()=>im.classList.add('on'));
  } else stage.classList.add('no-art');
}

/* Stage display: the approved stage image is shown exactly as drawn.
   Because all stages share one pose, changing stage animates a downward
   wipe of the new image over the old, so the metal reads as spreading
   rather than cross-fading. No blending of mismatched anatomy. */
let wipeRAF=null;
function applyStageMask(){
  $$('#chArt .stage-l').forEach(im=>{
    const k=+im.dataset.k;
    im.style.opacity = (k<=S.stage)?1:0;
    im.style.zIndex = k;
    im.style.webkitMaskImage=''; im.style.maskImage='';
  });
}
function wipeToStage(prev){
  const layers=$$('#chArt .stage-l');
  if(!layers.length) return applyStageMask();
  const top=layers.find(l=>+l.dataset.k===S.stage);
  layers.forEach(im=>{
    const k=+im.dataset.k;
    im.style.zIndex=k;
    im.style.opacity=(k<=S.stage)?1:0;
    im.style.webkitMaskImage=''; im.style.maskImage='';
  });
  if(!top||RM||prev===S.stage) return;
  const down = S.stage>prev;           // spreading vs receding
  if(wipeRAF) cancelAnimationFrame(wipeRAF);
  const dur=520, t0=performance.now();
  function frame(now){
    const p=Math.min(1,(now-t0)/dur);
    const e=1-Math.pow(1-p,3);
    const cut = down ? (1-e)*100 : e*100;   // reveal top-down / hide
    const g='linear-gradient(to bottom, transparent '+cut.toFixed(1)+'%, #000 '+Math.min(100,cut+9).toFixed(1)+'%)';
    if(down){ top.style.webkitMaskImage=g; top.style.maskImage=g; }
    else{
      const above=layers.find(l=>+l.dataset.k===prev);
      if(above){ above.style.opacity=1; above.style.zIndex=99;
        const g2='linear-gradient(to bottom, transparent '+cut.toFixed(1)+'%, #000 '+Math.min(100,cut+9).toFixed(1)+'%)';
        above.style.webkitMaskImage=g2; above.style.maskImage=g2; }
    }
    if(p<1) wipeRAF=requestAnimationFrame(frame);
    else { layers.forEach(im=>{im.style.webkitMaskImage='';im.style.maskImage='';
            im.style.opacity=(+im.dataset.k<=S.stage)?1:0; im.style.zIndex=+im.dataset.k;}); wipeRAF=null; }
  }
  wipeRAF=requestAnimationFrame(frame);
}

/* ---------- controls ---------- */
function buildControls(c){
  let h='';
  if(c.classified){ ctrls.innerHTML=''; return; }
  if(c.outfits){
    const avail=c.outfits.filter(o=>A.has(o.body)||A.has(o.face));
    if(avail.length>1 && c.outfits.some(o=>o.label)){
      h+='<div class="ctl"><span class="mono ctl-l">'+(c.id==='titan'?'Scene':'Appearance')+'</span><div class="seg">'
        +c.outfits.map((o,i)=>'<button class="'+(i===S.outfit?'on':'')+'" data-outfit="'+i+'">'+o.label+'</button>').join('')
        +'</div></div>';
    }
    const o=c.outfits[S.outfit];
    if(A.has(o.face)) h+='<div class="ctl"><span class="mono ctl-l">View</span><div class="seg">'
      +'<button class="'+(S.view==='body'?'on':'')+'" data-view="body">Full body</button>'
      +'<button class="'+(S.view==='face'?'on':'')+'" data-view="face">Close-up</button></div></div>';
    if(c.ability && (A.has(o.faceAct)||A.has(o.faceActAlt)||A.has(o.bodyAct))){
      const can=adamActiveAvailable(c);
      h+='<div class="ctl"><span class="mono ctl-l">Mutation</span>'
        +'<button class="actv '+(S.active?'on':'')+'" data-act'+(can?'':' disabled title="Activated artwork for this view not supplied"')+'>'
        +'<span class="dot"></span>'+(S.active?(c.activeLabel||'Active'):(c.actionLabel||'Activate'))+'</button></div>';
    }
  }
  if(c.slots&&c.slots.stages&&A.get(c.slots.stages)){
    const st=A.get(c.slots.stages);
    h+='<div class="ctl"><span class="mono ctl-l">View</span><div class="seg">'
      +'<button class="'+(S.view==='body'?'on':'')+'" data-view="body">Full body</button>'
      +'<button class="'+(S.view==='face'?'on':'')+'" data-view="face">Close-up</button></div></div>';
    if(S.view==='body'){
      h+='<div class="ctl wide"><span class="mono ctl-l">Mutation stage</span>'
        +'<input id="stSlider" class="slider" type="range" min="0" max="'+(st.items.length-1)+'" step="1" value="'+S.stage+'" aria-label="Mutation stage">'
        +'<div class="stage-pips">'+st.items.map((it,i)=>
            '<button class="pip '+(i===S.stage?'on':'')+'" data-stage="'+i+'"><b>'+String(i).padStart(2,'0')+'</b><span>'+it.label+'</span></button>').join('')
        +'</div>'
        +'<p class="stage-note" id="stNote">'+st.items[S.stage].note+'</p></div>';
    }
  }
  ctrls.innerHTML=h;

  ctrls.querySelectorAll('[data-outfit]').forEach(b=>b.addEventListener('click',()=>{
    S.outfit=+b.dataset.outfit; if(!adamActiveAvailable(C[cur])) S.active=false; render(); }));
  ctrls.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
    S.view=b.dataset.view; if(c.outfits&&!adamActiveAvailable(c)) S.active=false; render(); }));
  const ab=ctrls.querySelector('[data-act]');
  if(ab&&!ab.disabled) ab.addEventListener('click',()=>{
    // if the activated master only exists as a close-up, go there rather than lie with the normal body
    setTimeout(()=>{ try{
      if(S.active && S.view==='body' && !A.has(c.slots.bodyAct) && A.has(c.slots.faceAct)){
        S.view='face'; renderCtrls(); renderArt();
      }
    }catch(e){} },0);
  });
  if(ab&&!ab.hasAttribute('disabled')) ab.addEventListener('click',()=>{ S.active=!S.active; render(); });
  const sl=ctrls.querySelector('#stSlider');
  if(sl) sl.addEventListener('input',()=>{ S.stage=+sl.value; quickStage(); });
  ctrls.querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>{
    S.stage=+b.dataset.stage; const s2=ctrls.querySelector('#stSlider'); if(s2) s2.value=S.stage; quickStage(); }));
}

/* update stage without rebuilding the DOM (keeps the slider smooth) */
let _prevStage=0;
function quickStage(){
  const c=C[cur], st=A.get(c.slots.stages);
  wipeToStage(_prevStage); _prevStage=S.stage;
  ctrls.querySelectorAll('[data-stage]').forEach((b,i)=>b.classList.toggle('on',i===S.stage));
  const n=ctrls.querySelector('#stNote'); if(n) n.textContent=st.items[S.stage].note;
  const sweep=$('#chSweep'); if(sweep&&!RM){ sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go'); }
}

/* ---------- info panel ---------- */
function buildInfo(c){
  const live=hasArt(c);
  if(c.classified){
    info.innerHTML='<div class="mono c-role">Unrevealed</div>'
      +'<h3 class="display c-name c-locked">Classified</h3>'
      +'<p class="c-bio">This character has not been revealed yet.</p>'
      +'<div class="c-actions"><a href="https://www.youtube.com/@thedivinemovestudios" target="_blank" rel="noopener" class="btn ghost">Get notified</a></div>';
    return;
  }
  let h='<div class="mono c-role">'+c.role+'</div><h3 class="display c-name">'+c.name+'</h3>';
  if(c.tags.length) h+='<div class="c-tags">'+c.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>';
  const bio=c.bio||c.look;
  if(bio) h+=bio.split('\n\n').map(p=>'<p class="c-bio">'+p+'</p>').join('');
  if(c.ability&&c.ability.name) h+='<div class="c-ability"><div class="an">'+c.ability.name+'</div>'
    +(c.ability.line?'<div class="al">'+c.ability.line+'</div>':'')+'</div>';
  if(c.facts.length) h+='<div class="c-facts">'+c.facts.map(f=>
    '<div><div class="k">'+f[0]+'</div><div class="v">'+f[1]+'</div></div>').join('')+'</div>';
  const act=[];
  const md=c.media||{};
  const hasTT=(c.turntable||[]).some(id=>A.has(id));
  if(hasTT) act.push('<button class="btn" data-tt><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:14px;height:14px"><ellipse cx="12" cy="12" rx="10" ry="4.4"/><path d="M4.2 10.3A10 10 0 0 0 12 22a10 10 0 0 0 7.8-11.7"/></svg>Spin 360°</button>');
  else if(live) act.push('<button class="btn ghost" disabled title="360\u00b0 rotation for this character is not supplied yet" style="opacity:.42;cursor:not-allowed">360° soon</button>');
  if(live) act.push('<button class="btn ghost" data-full>Full screen</button>');
  if(c.demo==='shadowstep'&&A.has(c.slots.cutout)) act.push('<a href="#ability" class="btn ghost">Ability demo</a>');

  if(A.has(md.clip)) act.push('<button class="btn ghost" data-vid="'+A.src(md.clip)+'">Cinematic</button>');
  if(live) act.push('<button class="btn ghost" data-share>Share</button>');
  else act.push('<a href="https://www.youtube.com/@thedivinemovestudios" target="_blank" rel="noopener" class="btn ghost">Get notified</a>');
  h+='<div class="c-actions">'+act.join('')+'</div>';
  info.innerHTML=h;

  const sb=info.querySelector('[data-share]');
  if(sb) sb.addEventListener('click',()=>{
    const u=location.origin+location.pathname+'#character='+c.id;
    if(navigator.share) navigator.share({title:c.name+' — Shadow Step',url:u}).catch(()=>{});
    else if(navigator.clipboard){navigator.clipboard.writeText(u); sb.textContent='Link copied';}
  });
  const fb=info.querySelector('[data-full]');
  if(fb) fb.addEventListener('click',()=>{
    const im=art.querySelector('.master.on')||art.querySelector('.master');
    if(im) window.__TDM.openImage(im.src);
  });
  const tb=info.querySelector('[data-tt]');
  if(tb) tb.addEventListener('click',()=>window.__TDM.openTurntable(c));
  const badge=document.getElementById('ttBadge');
  if(badge){
    stage.classList.toggle('has-tt',hasTT);
    badge.onclick=()=>window.__TDM.openTurntable(c);
  }
  info.querySelectorAll('[data-vid]').forEach(bt=>
    bt.addEventListener('click',()=>window.__TDM.openVideo(bt.dataset.vid)));
}

function render(){ const c=C[cur]; paint(c); buildControls(c); }

function show(i){
  cur=(i+C.length)%C.length;
  const c=C[cur];
  S.outfit=0; S.active=false; S.view='body'; S.stage=0; _prevStage=0;
  $$('#chRail .thumb').forEach((e,k)=>e.classList.toggle('on',k===cur));
  stage.style.setProperty('--acc',c.accent);
  stage.style.setProperty('--acc2',c.accent2);
  glow.style.background='radial-gradient(ellipse 62% 72% at 50% 52%,'+c.accent2+' 0%,transparent 72%)';
  count.textContent=String(cur+1).padStart(2,'0')+' / '+String(C.length).padStart(2,'0');
  nameBg.textContent=c.name;
  buildInfo(c); render();
  if(window.__TDM.showAbilityVideo) window.__TDM.showAbilityVideo(c);
  if(history.replaceState) history.replaceState(null,'','#character='+c.id);
}

if('IntersectionObserver' in window){
  const pw=new IntersectionObserver(es=>{
    if(es.some(e=>e.isIntersecting)){ prewarmLoops(); pw.disconnect(); }
  },{rootMargin:'600px'});
  pw.observe(stage);
} else prewarmLoops();

$('#chNext').addEventListener('click',()=>show(cur+1));
$('#chPrev').addEventListener('click',()=>show(cur-1));
let sx=null,sy=null;
stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchend',e=>{
  if(sx===null) return;
  const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5) show(cur+(dx<0?1:-1));
  sx=null;
},{passive:true});
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT') return;
  if(e.key==='ArrowRight') show(cur+1); if(e.key==='ArrowLeft') show(cur-1);
});

const hash=(location.hash.match(/character=([a-z0-9-]+)/i)||[])[1];
const si=hash?C.findIndex(c=>c.id===hash):0;
show(si<0?0:si);

/* favourite chips */
const row=$('#fbRow');
if(row){
  C.forEach(c=>{
    const b=document.createElement('button'); b.className='fb-chip'; b.textContent=c.name;
    b.addEventListener('click',()=>{ $$('.fb-chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on'); $('#fbThanks').classList.add('on');
      try{localStorage.setItem('tdm_fav',c.id)}catch(e){} });
    row.appendChild(b);
  });
  try{const f=localStorage.getItem('tdm_fav'); const i=C.findIndex(c=>c.id===f);
    if(i>-1){$$('.fb-chip')[i].classList.add('on'); $('#fbThanks').classList.add('on');}
  }catch(e){}
}
})();

/* ============================================================
   MUTATION SCROLL SECTION — driven by the approved stage images
   ============================================================ */
(function(){
const {clamp,$,$$}=window.__TDM, A=window.A;
const sec=$('#mut'); if(!sec) return;
const C=window.CHARACTERS.find(c=>c.demo==='mutation');
const st=C&&C.slots.stages?A.get(C.slots.stages):null;
const holder=$('#mutLayers'), bar=$('#mutBar'), pctEl=$('#mutPct'),
      pipWrap=$('#mutPips'), stepWrap=$('#mutSteps');
if(!st||!st.items||!st.items.length){ sec.classList.add('awaiting'); return; }
$('#mutFallback')&&$('#mutFallback').remove();

const N=st.items.length;
// percentages are derived from the approved art, never hand-written,
// so the captions can never claim a stage the manifest does not have.
const PCT=st.items.map((_,k)=>Math.round(k/(N-1)*100));

st.items.forEach((it,k)=>{
  const im=document.createElement('img');
  im.src=it.src; im.alt=''; im.className='mut-l'; im.dataset.k=k; im.loading='lazy';
  holder.appendChild(im);
});

// caption inside the frame
const cap=document.createElement('div'); cap.className='mut-cap';
pipWrap.parentNode.insertBefore(cap,pipWrap);

// stage buttons on the image
if(pipWrap) pipWrap.innerHTML=st.items.map((it,k)=>
  '<button type="button" data-k="'+k+'" aria-label="'+PCT[k]+' per cent — '+it.label+'">'+PCT[k]+'%</button>').join('');
// descriptive list beneath, generated from the same source
if(stepWrap) stepWrap.innerHTML=st.items.map((it,k)=>
  '<div class="mut-step" data-k="'+k+'"><div class="pc">'+PCT[k]+'%</div><div class="tx">'+it.note+'</div></div>').join('');

const pips=$$('#mutPips button'), steps=$$('#mutSteps .mut-step');
const rv=st.reveal||[];

function paint(idx,frac){
  $$('#mutLayers .mut-l').forEach(im=>{
    const k=+im.dataset.k;
    if(k===0){ im.style.opacity=1; im.style.webkitMaskImage=''; im.style.maskImage=''; return; }
    if(frac==null){
      im.style.opacity = k<=idx?1:0;
      im.style.webkitMaskImage=''; im.style.maskImage='';
    } else {
      const local=clamp(frac-(k-1));
      im.style.opacity = local>0?1:0;
      const base=rv[k]!=null?rv[k]:0.5;
      const top=(1-local)*100 + local*base*100;
      const g='linear-gradient(to bottom, transparent '+top.toFixed(1)+'%, #000 '+Math.min(100,top+7).toFixed(1)+'%)';
      im.style.webkitMaskImage=g; im.style.maskImage=g;
    }
  });
  const pct=PCT[idx];
  bar.style.width=pct+'%'; if(pctEl) pctEl.textContent=pct+'%';
  pips.forEach((b,j)=>b.classList.toggle('on',j===idx));
  steps.forEach((d,j)=>d.classList.toggle('on',j===idx));
  cap.innerHTML='<b>'+st.items[idx].label+'</b>'+st.items[idx].note;
}
function setIdx(i){ paint(Math.max(0,Math.min(N-1,i)),null); }
function upd(){
  const total=sec.offsetHeight-innerHeight;
  if(total<=0) return;
  const p=clamp(-sec.getBoundingClientRect().top/total);
  const fpos=p*(N-1);
  paint(Math.min(N-1,Math.round(fpos)),fpos);
}
pips.forEach((b,i)=>b.addEventListener('click',()=>setIdx(i)));
steps.forEach((d,i)=>d.addEventListener('click',()=>setIdx(i)));

const mq=matchMedia('(max-width:1000px)');
function wire(){ if(mq.matches) setIdx(0); else upd(); }
addEventListener('scroll',()=>{ if(!mq.matches) upd(); },{passive:true});
addEventListener('resize',wire);
mq.addEventListener&&mq.addEventListener('change',wire);
wire();
})();

/* ============================================================
   SHADOW STEP DEMO — ink-black smoke dissolve.
   The figure is consumed by dark smoke with a faint violet
   under-light, then re-forms. No bright particles.
   ============================================================ */
(function(){
const {RM,$,$$}=window.__TDM, A=window.A;
const sec=$('#ability'); if(!sec) return;
const C=window.CHARACTERS.find(c=>c.demo==='shadowstep');
const src=C&&A.src(C.slots.cutout);
const wrap=$('#demo'), cv=$('#stepCanvas');
if(!src||!cv){ wrap&&wrap.classList.add('awaiting'); return; }
const ctx=cv.getContext('2d'), hint=$('#demoHint');
const sprite=new Image(); sprite.src=src;

let W=0,H=0,loaded=false,anim=null;
let pos=.5,target=.5,phase='idle',t=0;
let smoke=[], seeds=[];

function fit(){
  const r=wrap.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2);
  cv.width=r.width*d; cv.height=r.height*d; ctx.setTransform(d,0,0,d,0,0);
  W=r.width; H=r.height; render();
}
sprite.onload=()=>{ loaded=true; buildSeeds(); fit(); };

/* sample the silhouette so smoke rises from the figure's own shape */
function buildSeeds(){
  const c=document.createElement('canvas');
  const sw=70, sh=Math.round(sw*sprite.height/sprite.width);
  c.width=sw; c.height=sh;
  const cx=c.getContext('2d'); cx.drawImage(sprite,0,0,sw,sh);
  let d; try{ d=cx.getImageData(0,0,sw,sh).data; }catch(e){ seeds=null; return; }
  seeds=[];
  for(let y=0;y<sh;y+=1) for(let x=0;x<sw;x+=1){
    const i=(y*sw+x)*4;
    if(d[i+3]>40 && (d[i]+d[i+1]+d[i+2])/3 > 10) seeds.push([x/sw, y/sh]);
  }
}
function figRect(x){
  const h=H*.80, w=h*(sprite.width/sprite.height)||h*.35;
  return {x:W*x-w/2, y:H*.92-h, w, h};
}
function spawn(x){
  const r=figRect(x); smoke=[];
  const n=innerWidth<700?260:460;
  for(let i=0;i<n;i++){
    const s=(seeds&&seeds.length)?seeds[(Math.random()*seeds.length)|0]:[Math.random(),Math.random()];
    smoke.push({
      x:r.x+s[0]*r.w, y:r.y+s[1]*r.h,
      vx:(Math.random()-.5)*.55, vy:-(Math.random()*.55+.12),
      r:5+Math.random()*16, g:Math.random()<0.22?Math.random():0, a:.85+Math.random()*.15,
      d:.011+Math.random()*.016, w:Math.random()*6.28
    });
  }
}
function render(){
  if(!W) return;
  ctx.clearRect(0,0,W,H);

  // violet under-light beneath the smoke
  if(smoke.length){
    const r=figRect(phase==='out'?pos:target);
    const g=ctx.createRadialGradient(r.x+r.w/2,r.y+r.h*.55,0,r.x+r.w/2,r.y+r.h*.55,r.w*1.05);
    g.addColorStop(0,'rgba(120,56,214,.14)');
    g.addColorStop(.5,'rgba(56,22,116,.06)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }

  if(loaded&&phase!=='gone'){
    const r=figRect(pos);
    ctx.save();
    ctx.globalAlpha = phase==='out'?Math.max(0,1-t*3.4):(phase==='in'?Math.min(1,t*2.2):1);
    const sg=ctx.createRadialGradient(W*pos,H*.93,2,W*pos,H*.93,r.w*1.0);
    sg.addColorStop(0,'rgba(0,0,0,.62)'); sg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=sg; ctx.beginPath(); ctx.ellipse(W*pos,H*.93,r.w,r.w*.2,0,0,6.3); ctx.fill();
    ctx.drawImage(sprite,r.x,r.y,r.w,r.h);
    ctx.restore();
  }

  // ink smoke — soft dark plumes, drawn normally so they darken, never glow
  smoke.forEach(p=>{
    if(p.a<=0) return;
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
    const vi=p.g;                                   // a minority carry violet
    g.addColorStop(0,'rgba('+(4+vi*70)+','+(2+vi*22)+','+(9+vi*120)+','+(p.a*.82)+')');
    g.addColorStop(.45,'rgba(3,1,7,'+(p.a*.52)+')');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.3); ctx.fill();
  });
}
function tick(){
  t+=.016;
  smoke.forEach(p=>{
    p.w+=.05;
    p.x+=p.vx+Math.sin(p.w)*.22;
    p.y+=p.vy; p.vy-=.004;
    p.r+=.42; p.a-=p.d;
  });
  smoke=smoke.filter(p=>p.a>0);
  if(phase==='out'&&t>.62){ phase='gone'; pos=target; spawn(pos); t=0; setTimeout(()=>{phase='in';t=0;},110); }
  else if(phase==='in'&&t>.75){ phase='idle'; smoke=[]; }
  render();
  anim=(phase!=='idle'||smoke.length)?requestAnimationFrame(tick):null;
}
function step(x){
  if(phase!=='idle'||x===pos) return;
  if(RM){ pos=x; render(); return; }
  target=x; phase='out'; t=0; spawn(pos);
  if(hint) hint.style.opacity=0;
  if(!anim) anim=requestAnimationFrame(tick);
}
$$('#marks .mark').forEach(m=>m.addEventListener('click',()=>{
  $$('#marks .mark').forEach(o=>o.classList.remove('on')); m.classList.add('on');
  step(parseFloat(m.dataset.x));
}));
addEventListener('resize',fit); fit();
})();

/* ============================================================
   TURNTABLE + VIDEO LIGHTBOX (shared overlay)
   ============================================================ */
(function(){
const {MOB,RM,$,$$,containDraw}=window.__TDM;
const lb=$('#lb'), body=$('#lbBody');
function open(){ lb.classList.add('on'); document.body.style.overflow='hidden'; }
function close(){ lb.classList.remove('on'); body.innerHTML=''; document.body.style.overflow=''; }
$('#lbX').addEventListener('click',close);
lb.addEventListener('click',e=>{if(e.target===lb)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&lb.classList.contains('on'))close()});

window.__TDM.openImage=function(src){
  body.innerHTML='';
  const i=document.createElement('img');
  i.src=src; i.className='lb-img'; i.alt='';
  body.appendChild(i); open();
};

window.__TDM.openVideo=function(src){
  body.innerHTML='';
  const v=document.createElement('video');
  v.src=src; v.controls=true; v.playsInline=true; v.autoplay=true; v.loop=true; v.muted=true;
  v.className='lb-video'; body.appendChild(v); open();
};

window.__TDM.openTurntable=function(c){
  const sets=(c.turntable||[]).filter(id=>window.A.has(id));
  if(!sets.length) return;
  let mode=0;                        // defaults to the first set = full body
  body.innerHTML=
    '<div class="tt">'
     +'<div class="tt-stage"><canvas id="ttCv" class="tt-cv"></canvas>'
       +'<div class="tt-load" id="ttLoad"><i></i></div>'
       +'<div class="mono tt-hint" id="ttHint">Drag to rotate</div></div>'
     +'<div class="tt-bar">'
       +'<div class="seg tt-modes" id="ttModes">'
         + sets.map((id,k)=>'<button class="'+(k===0?'on':'')+'" data-m="'+k+'">'
             +(window.A.get(id).label||('View '+(k+1)))+'</button>').join('')
       +'</div>'
       +'<div class="tt-tools">'
         +'<button class="tt-btn" id="ttAuto" aria-pressed="false" title="Auto-rotate">'
           +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>'
           +'<span>Auto</span></button>'
         +'<button class="tt-btn" id="ttReset" title="Reset to front">'
           +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v4M12 21v-2M3 12h4M21 12h-2"/><circle cx="12" cy="12" r="4"/></svg>'
           +'<span>Front</span></button>'
         +'<button class="tt-btn" id="ttFull" title="Full screen">'
           +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>'
           +'<span>Expand</span></button>'
       +'</div>'
     +'</div></div>';

  const cv=$('#ttCv'), ctx=cv.getContext('2d'),
        load=$('#ttLoad'), hint=$('#ttHint'), stageEl=body.querySelector('.tt-stage');
  const seqs=sets.map(()=>null);
  let frame=0, auto=false, rafA=null, dragging=false, lastX=0, moved=0;

  function ratioOf(k){
    const r=(window.A.get(sets[k]).ratio||'1/1').split('/').map(Number);
    return r[0]/r[1];
  }
  function ensure(k){
    if(seqs[k]) return seqs[k];
    load.classList.add('on');
    const s2=new window.FrameSeq(window.A.frames(sets[k],{mobile:MOB}),{
      onFirst(){ render(); },
      onProgress(f){ load.querySelector('i').style.width=(f*100)+'%';
                     if(f>=1) load.classList.remove('on'); }
    });
    s2.start(); seqs[k]=s2; return s2;
  }
  function fit(){
    const r=stageEl.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2);
    cv.width=r.width*d; cv.height=r.height*d; render();
  }
  function render(){
    const s2=seqs[mode]; if(!s2) return;
    const n=s2.n, idx=((Math.round(frame)%n)+n)%n;
    const im=s2.nearest(idx); if(!im) return;
    ctx.clearRect(0,0,cv.width,cv.height);
    containDraw(ctx,im,cv.width,cv.height);   // never stretches or crops
  }
  function setMode(k){
    mode=k; frame=0;
    body.querySelectorAll('#ttModes button').forEach((b,i)=>b.classList.toggle('on',i===k));
    stageEl.style.setProperty('--ar',ratioOf(k));
    stageEl.classList.add('xfade');
    setTimeout(()=>stageEl.classList.remove('xfade'),420);
    ensure(k); fit();
  }
  const SENS=0.16;                      // px of drag per frame step
  function down(x){dragging=true;lastX=x;moved=0;stopAuto();}
  function move(x){
    if(!dragging) return;
    const dx=x-lastX; lastX=x; moved+=Math.abs(dx);
    frame -= dx*SENS; render();
    if(moved>14&&hint) hint.style.opacity=0;
  }
  function up(){dragging=false}
  cv.addEventListener('mousedown',e=>{e.preventDefault();down(e.clientX)});
  addEventListener('mousemove',e=>move(e.clientX));
  addEventListener('mouseup',up);
  // vertical scroll still works: only capture horizontal intent
  let ty=null,tx=null,horiz=null;
  cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;horiz=null;down(tx)},{passive:true});
  cv.addEventListener('touchmove',e=>{
    const X=e.touches[0].clientX, Y=e.touches[0].clientY;
    if(horiz===null){ horiz=Math.abs(X-tx)>Math.abs(Y-ty); }
    if(!horiz){ dragging=false; return; }       // let the page scroll
    if(e.cancelable) e.preventDefault();
    move(X);
  },{passive:false});
  cv.addEventListener('touchend',up,{passive:true});

  function tick(){ frame+=0.28; render(); rafA=requestAnimationFrame(tick); }
  function startAuto(){ if(rafA) return; auto=true; $('#ttAuto').classList.add('on');
    $('#ttAuto').setAttribute('aria-pressed','true'); tick(); }
  function stopAuto(){ if(rafA){cancelAnimationFrame(rafA);rafA=null} auto=false;
    const a=$('#ttAuto'); if(a){a.classList.remove('on');a.setAttribute('aria-pressed','false')} }
  $('#ttAuto').addEventListener('click',()=>auto?stopAuto():startAuto());
  $('#ttReset').addEventListener('click',()=>{stopAuto();frame=0;render()});
  $('#ttFull').addEventListener('click',()=>{
    const el=body.querySelector('.tt');
    if(!document.fullscreenElement){ (el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el); }
    else document.exitFullscreen();
    setTimeout(fit,260);
  });
  body.querySelectorAll('#ttModes button').forEach(b=>b.addEventListener('click',()=>setMode(+b.dataset.m)));
  addEventListener('resize',fit);
  open(); setMode(0); requestAnimationFrame(fit);
  lb.addEventListener('click',function once(e){ if(e.target===lb){stopAuto();lb.removeEventListener('click',once)} });
};
})();

/* ============================================================
   WORLD + GALLERY — built from the manifest
   ============================================================ */
(function(){
const {RM,$,$$}=window.__TDM, A=window.A;

/* world videos */
$$('[data-world]').forEach(sec=>{
  const slot=sec.dataset.world;
  const a=A.get(slot)||{};
  const holder=sec.querySelector('.w-media');
  if(a.src){
    const v=document.createElement('video');
    v.muted=true; v.loop=true; v.playsInline=true; v.preload='none';
    if(a.poster) v.poster=a.poster;
    v.dataset.src=a.src; v.setAttribute('data-lazyvid','');
    holder.appendChild(v);
  }else if(a.poster){
    const im=document.createElement('img'); im.src=a.poster; im.alt=''; im.loading='lazy';
    holder.appendChild(im);
  }else{
    sec.classList.add('no-media');   // renders as a designed type-only panel
  }
});

/* gallery */
const gal=$('#gal');
if(gal){
  const items=A.items('gallery.clips');
  items.forEach(it=>{
    const c=document.createElement('div'); c.className='gcell'; c.dataset.src=it.src;
    c.innerHTML='<img src="'+it.poster+'" alt="" loading="lazy">'
      +'<div class="exp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></div>'
      +'<div class="cap mono">'+it.cap+'</div>';
    gal.appendChild(c);
  });
  const canHover=matchMedia('(hover: hover)').matches;
  $$('.gcell').forEach(cell=>{
    let v=null;
    const start=()=>{ if(RM) return;
      if(!v){v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;
        v.preload='none';v.src=cell.dataset.src;cell.insertBefore(v,cell.querySelector('.cap'));}
      cell.classList.add('play'); v.play().catch(()=>{}); };
    const stop=()=>{ if(v){v.pause();cell.classList.remove('play')} };
    if(canHover){cell.addEventListener('mouseenter',start);cell.addEventListener('mouseleave',stop)}
    // autoplay whenever the cell is on screen; pause when it leaves so we
    // never have several clips decoding at once on a phone.
    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>es.forEach(e=>{
        if(e.isIntersecting){ if(v) v.preload='auto'; start(); } else stop();
      }),{threshold:0.4}).observe(cell);
    }
    cell.querySelector('.exp').addEventListener('click',e=>{e.stopPropagation();window.__TDM.openVideo(cell.dataset.src)});
    cell.addEventListener('click',()=>canHover?window.__TDM.openVideo(cell.dataset.src)
      :(cell.classList.contains('play')?window.__TDM.openVideo(cell.dataset.src):start()));
  });
}

/* lazy background video */
const vids=$$('[data-lazyvid]');
if('IntersectionObserver' in window){
  const vo=new IntersectionObserver(es=>es.forEach(e=>{
    const v=e.target;
    if(e.isIntersecting){ if(!v.src&&v.dataset.src) v.src=v.dataset.src; if(!RM) v.play().catch(()=>{}); }
    else v.pause();
  }),{threshold:.12});
  vids.forEach(v=>vo.observe(v));
}else vids.forEach(v=>{v.src=v.dataset.src;v.play().catch(()=>{})});
})();

/* ============================================================
   SIMPLE SLOT BINDINGS + CHROME
   ============================================================ */
(function(){
const {RM,$,$$}=window.__TDM, A=window.A;
$$('[data-slot]').forEach(el=>{
  const a=A.get(el.dataset.slot);
  if(!a||!a.src){ if(el.dataset.hideIfEmpty!==undefined) el.remove(); return; }
  if(el.tagName==='VIDEO'){ el.dataset.src=a.src; if(a.poster) el.poster=a.poster; }
  else el.src=a.src;
});

const hdr=$('#hdr');
addEventListener('scroll',()=>hdr.classList.toggle('solid',scrollY>40),{passive:true});
const burger=$('#burger'), mnav=$('#mnav');
burger.addEventListener('click',()=>{const o=mnav.classList.toggle('open');
  document.body.style.overflow=o?'hidden':''});
mnav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  mnav.classList.remove('open'); document.body.style.overflow='';}));

if(RM||!('IntersectionObserver' in window)) $$('.rv').forEach(e=>e.classList.add('in'));
else{ const ro=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('in'); ro.unobserve(e.target);}}),
    {threshold:.16,rootMargin:'0px 0px -5% 0px'});
  $$('.rv').forEach(e=>ro.observe(e)); }

/* teaser config */
const CONFIG={trailerLive:false,trailerYouTubeId:"",episode1Live:false,episode1Url:""};
if(CONFIG.trailerLive&&CONFIG.trailerYouTubeId){
  $('#tslot').innerHTML='<iframe src="https://www.youtube.com/embed/'+CONFIG.trailerYouTubeId
    +'" title="Shadow Step teaser" loading="lazy" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen></iframe>';
}
if(CONFIG.episode1Live&&CONFIG.episode1Url){
  const t=$('#tcopy'); if(t) t.textContent='Episode one is live on YouTube.';
  const b=$('#tslot').querySelector('.btn'); if(b){b.textContent='Watch Episode 1';b.href=CONFIG.episode1Url;}
}
$('#yr').textContent=new Date().getFullYear();

/* ambient particles */
const pc=$('#particles');
if(pc&&!RM){
  const ctx=pc.getContext('2d'); let ps=[],W,H;
  function fit(){const d=Math.min(devicePixelRatio||1,2);
    W=pc.width=innerWidth*d;H=pc.height=innerHeight*d;
    ps=Array.from({length:innerWidth<700?26:54},()=>({
      x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.6+.4)*d,
      vy:-(Math.random()*.18+.05)*d,vx:(Math.random()-.5)*.1*d,a:Math.random()*.35+.08}));}
  function loop(){ctx.clearRect(0,0,W,H);
    ps.forEach(p=>{p.y+=p.vy;p.x+=p.vx;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
      ctx.fillStyle='rgba(175,130,255,'+p.a+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.3);ctx.fill();});
    requestAnimationFrame(loop);}
  addEventListener('resize',fit); fit(); loop();
}
})();

/* ============================================================
   CHARACTER ACTIVATION FX — cascading code (ZERO) / psi (Echo)
   ============================================================ */
(function(){
const {RM,$}=window.__TDM;
const cv=document.getElementById('chFx'), stage=document.getElementById('chStage');
if(!cv||!stage||RM) return;
const ctx=cv.getContext('2d');
let W=0,H=0,D=1,cols=[],mode='',raf=null,psi=[];
const GLYPH='01010110ｱｳｴｵｶｷｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾗﾘ';
function fit(){
  const r=stage.getBoundingClientRect(); D=Math.min(devicePixelRatio||1,2);
  cv.width=r.width*D; cv.height=r.height*D; W=r.width; H=r.height;
  ctx.setTransform(D,0,0,D,0,0);
  const step=16;
  cols=Array.from({length:Math.ceil(W/step)},(_,i)=>({x:i*step,y:Math.random()*-H,v:2.2+Math.random()*3.4}));
  psi=Array.from({length:26},()=>({a:Math.random()*6.28,r:0,sp:.5+Math.random()*1.1,o:Math.random()}));
}
function frame(){
  ctx.clearRect(0,0,W,H);
  if(mode==='code'){
    ctx.font='13px "JetBrains Mono",monospace';
    cols.forEach(c=>{
      c.y+=c.v; if(c.y>H+120) {c.y=-Math.random()*220;}
      for(let k=0;k<9;k++){
        const y=c.y-k*16; if(y<0||y>H) continue;
        const a=(1-k/9)*.72;
        ctx.fillStyle='rgba(67,224,106,'+a.toFixed(3)+')';
        ctx.fillText(GLYPH[(Math.random()*GLYPH.length)|0], c.x, y);
      }
    });
  } else if(mode==='psi'){
    const cx=W*0.5, cy=H*0.26;
    psi.forEach(p=>{
      p.r+=p.sp; if(p.r>Math.max(W,H)*0.55){p.r=0;p.a=Math.random()*6.28}
      const x=cx+Math.cos(p.a)*p.r, y=cy+Math.sin(p.a)*p.r*.6;
      const a=Math.max(0,(1-p.r/(Math.max(W,H)*0.55)))*0.5*p.o;
      ctx.strokeStyle='rgba(190,120,255,'+a.toFixed(3)+')';
      ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,p.r,p.a-0.3,p.a+0.3); ctx.stroke();
      ctx.fillStyle='rgba(215,170,255,'+(a*1.4).toFixed(3)+')';
      ctx.fillRect(x,y,2,2);
    });
  }
  raf=requestAnimationFrame(frame);
}
function sync(){
  const f=stage.dataset.fx||'';
  const want=(f==='code'||f==='psi')?f:'';
  if(want===mode) return;
  mode=want;
  if(mode){ fit(); if(!raf) raf=requestAnimationFrame(frame); }
  else { if(raf){cancelAnimationFrame(raf);raf=null;} ctx.clearRect(0,0,W,H); }
}
new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-fx']});
addEventListener('resize',()=>{if(mode)fit()});
fit(); sync();
})();

/* ============================================================
   SECTION 02 — STORY: pinned progressive reveal
   ============================================================ */
(function(){
const {clamp,$,$$}=window.__TDM, A=window.A;
const rail=$('#stRail'); if(!rail) return;
const bg=$('#stBg'), kol=$('#stKol'), lines=$$('#story .st-line');
const beats=A.items('story.beats');
beats.forEach(b=>{ const i=new Image(); i.src=b.src; });   // warm
let curBeat=-1;
function upd(){
  const r=rail.getBoundingClientRect(), total=rail.offsetHeight-innerHeight;
  const p=clamp(-r.top/total);
  lines.forEach(l=>{
    const at=parseFloat(l.dataset.at);
    l.classList.toggle('on', p>=at && p<at+0.16);
  });
  let b=0; beats.forEach((x,i)=>{ if(p>=x.at) b=i; });
  if(b!==curBeat && beats[b]){ curBeat=b; bg.style.backgroundImage='url('+beats[b].src+')'; }
  bg.style.transform='scale('+(1.08-p*0.06)+') translateY('+(p*-20)+'px)';
  const k=p>0.88;
  kol.classList.toggle('on', k);
  lines.forEach(l=>{ l.style.visibility = k?'hidden':'visible'; });
}
addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd); upd();
})();

/* ============================================================
   SECTION 03 — SHADOW STEP: scroll-driven eye transition + ink
   ============================================================ */
(function(){
const {RM,clamp,$}=window.__TDM, A=window.A;
const rail=$('#ssRail'); if(!rail) return;
const a=$('#ssA'), b=$('#ssB'), ink=$('#ssInk'), copy=$('#ssCopy');
const sa=A.src('shadowstep.normal'), sb=A.src('shadowstep.black');
if(sa) a.src=sa; if(sb) b.src=sb;
const ctx=ink.getContext('2d');
let W,H,seeds=[];
function fit(){
  const d=Math.min(devicePixelRatio||1,2);
  ink.width=innerWidth*d; ink.height=innerHeight*d; ctx.setTransform(d,0,0,d,0,0);
  W=innerWidth; H=innerHeight;
  seeds=Array.from({length:16},()=>({ang:Math.random()*6.28,r:.08+Math.random()*.3,w:90+Math.random()*150}));
  upd();
}
function drawInk(t){
  ctx.clearRect(0,0,W,H); if(t<=0) return;
  const cx=W*.5, cy=H*.42, R=Math.max(W,H);
  seeds.forEach(s=>{
    const reach=t*s.r*R*2.0, x=cx+Math.cos(s.ang)*reach, y=cy+Math.sin(s.ang)*reach*.74,
          rad=s.w*(1+t*3.4);
    const g=ctx.createRadialGradient(x,y,0,x,y,rad);
    g.addColorStop(0,'rgba(6,3,12,'+(.5*t)+')');
    g.addColorStop(.7,'rgba(60,25,120,'+(.1*t)+')');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,rad,0,6.3); ctx.fill();
  });
  const g2=ctx.createRadialGradient(cx,cy,0,cx,cy,R*.7*t);
  g2.addColorStop(0,'rgba(3,1,7,'+(.95*t)+')');
  g2.addColorStop(.55,'rgba(40,12,80,'+(.6*t)+')');
  g2.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g2; ctx.fillRect(0,0,W,H);
}
function upd(){
  const r=rail.getBoundingClientRect(), total=rail.offsetHeight-innerHeight;
  const p=clamp(-r.top/total);
  b.style.opacity=clamp((p-0.26)/0.26);              // brown -> black eyes
  const inkT=clamp((p-0.62)/0.32);                    // ink floods the viewport
  if(!RM) drawInk(inkT); 
  copy.style.opacity=1-clamp((p-0.80)/0.18);
  const sc=1+p*0.07;
  a.style.transform=b.style.transform='scale('+sc+')';
}
addEventListener('resize',fit); addEventListener('scroll',upd,{passive:true}); fit();
})();

/* ============================================================
   SECTION 07 — TEASER: dual-ratio player
   ============================================================ */

/* ============================================================
   SECTION 08 — OUTRO: drifting embers, callback to the opening
   ============================================================ */
(function(){
const {RM,$}=window.__TDM;
const cv=$('#outroCv'); if(!cv||RM) return;
const ctx=cv.getContext('2d'); let W,H,ps=[],io=null,run=false;
function fit(){
  const r=cv.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2);
  cv.width=r.width*d; cv.height=r.height*d; ctx.setTransform(d,0,0,d,0,0);
  W=r.width; H=r.height;
  ps=Array.from({length:innerWidth<700?30:64},()=>({
    x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.4,
    vy:-(Math.random()*.22+.05),vx:(Math.random()-.5)*.14,a:Math.random()*.4+.1}));
}
function loop(){
  if(!run) return;
  ctx.clearRect(0,0,W,H);
  ps.forEach(p=>{p.y+=p.vy;p.x+=p.vx;if(p.y<-8){p.y=H+8;p.x=Math.random()*W}
    ctx.fillStyle='rgba(175,130,255,'+p.a+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.3);ctx.fill();});
  requestAnimationFrame(loop);
}
io=new IntersectionObserver(es=>es.forEach(e=>{
  run=e.isIntersecting; if(run){fit();loop();}
}),{threshold:.08});
io.observe(cv);
addEventListener('resize',()=>{if(run)fit()});
})();

/* ---- outro title card ---- */
(function(){
const {RM,$}=window.__TDM, A=window.A;
const v=$('#outroVid'); if(!v) return;
const a=A.get('outro.titlecard');
if(!a||!a.src){ v.remove(); return; }
if(a.poster) v.poster=a.poster;
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){ if(!v.src) v.src=a.src; if(!RM) v.play().catch(()=>{}); }
  else v.pause();
}),{threshold:.1});
io.observe(v);
})();

/* The World section only earns its place when it has footage.
   With every slot empty it hides itself, nav link included, rather
   than showing a row of empty frames. Drop a clip in and it returns. */
(function(){
  const {$,$$}=window.__TDM, A=window.A;
  const sec=$('#world'); if(!sec) return;
  const any=$$('#world [data-slot]').some(el=>A.has(el.dataset.slot));
  if(!any){
    sec.style.display='none';
    $$('a[href="#world"]').forEach(a=>a.remove());
  }
})();

/* ============================================================
   OFFICIAL TRAILER — silent preview loop in place, full trailer
   with audio on tap. Browsers only allow sound after a real user
   gesture, so the tap is what unlocks it.
   ============================================================ */
(function(){
  const {RM,$}=window.__TDM, A=window.A;
  const frame=$('#trFrame'); if(!frame) return;
  const prev=$('#trPrev'), full=$('#trFull'), btn=$('#trPlay');
  // the full supplied trailer, untrimmed, is what loops in place and what plays.
  const F=A.get('trailer.full')||{}, P=F;
  if(!F.src){ frame.closest('section').style.display='none'; return; }
  if(F.poster) full.poster=F.poster;

  // light silent loop, only while on screen
  if(P.src && !RM){
    prev.src=P.src;
    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>es.forEach(e=>{
        if(frame.classList.contains('live')) return;
        if(e.isIntersecting){ prev.preload='auto'; prev.play().catch(()=>{}); }
        else prev.pause();
      }),{threshold:0.25}).observe(frame);
    } else prev.play().catch(()=>{});
  } else if(F.poster){
    prev.poster=F.poster;
  }

  let loaded=false;
  btn.addEventListener('click',()=>{
    if(!loaded){ full.src=F.src; full.preload='auto'; loaded=true; }
    frame.classList.add('live');
    prev.pause();
    full.currentTime=0;
    full.muted=false;              // allowed: we are inside a user gesture
    full.play().catch(()=>{ full.muted=true; full.play().catch(()=>{}); });
  });

  // when it finishes, go back to the silent loop
  full.addEventListener('ended',()=>{
    frame.classList.remove('live');
    if(P.src && !RM) prev.play().catch(()=>{});
  });
})();

/* ============================================================
   CHARACTER FOOTAGE — every supplied scene for this character,
   in full, under their card. Silent on screen; unmute with the
   controls. Nothing is trimmed.
   ============================================================ */
(function(){
  const {RM,$}=window.__TDM, A=window.A;
  const box=$('#chVid'), list=$('#chVidList'), lab=$('#chVidLabel');
  if(!box||!list) return;
  let io=null;
  function show(c){
    const md=(c&&c.media)||{};
    const keys=['abilityVid','clip','scene2'].map(k=>md[k]).filter(k=>A.has(k));
    if(io){ io.disconnect(); io=null; }
    list.querySelectorAll('video').forEach(v=>{ try{v.pause()}catch(e){} });
    list.innerHTML='';
    if(!keys.length){ box.hidden=true; return; }
    box.hidden=false;
    lab.textContent = (c.ability && c.ability.name)
      ? c.ability.name+' — in use'
      : (c.name ? c.name+' — scenes' : 'Scenes');
    keys.forEach(k=>{
      const a=A.get(k)||{};
      const f=document.createElement('div'); f.className='ch-vid-frame';
      const v=document.createElement('video');
      v.playsInline=true; v.controls=true; v.loop=true; v.muted=true;
      v.setAttribute('muted',''); v.setAttribute('playsinline','');
      v.preload='metadata'; if(a.poster) v.poster=a.poster;
      v.src=a.src;
      f.appendChild(v); list.appendChild(f);
    });
    if('IntersectionObserver' in window && !RM){
      io=new IntersectionObserver(es=>es.forEach(e=>{
        const v=e.target.querySelector('video'); if(!v) return;
        if(e.isIntersecting){ v.preload='auto'; v.play().catch(()=>{}); }
        else { try{v.pause()}catch(err){} }
      }),{threshold:0.35});
      list.querySelectorAll('.ch-vid-frame').forEach(f=>io.observe(f));
    }
  }
  window.__TDM.showAbilityVideo=show;
  const on=document.querySelector('#chRail .thumb.on');
  if(on&&window.CHARACTERS){
    const i=[...document.querySelectorAll('#chRail .thumb')].indexOf(on);
    const l=window.CHARACTERS.filter(c=>!c.hidden);
    if(l[i]) show(l[i]);
  }
})();
