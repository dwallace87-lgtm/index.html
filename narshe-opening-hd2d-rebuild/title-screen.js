/* HD-2D title subsystem. Original source images hosted unchanged; runtime Canvas2D compositing.
Fire: Animated fire by Nevit (Wikimedia Commons), CC BY-SA 3.0. Original GIF unchanged.
https://commons.wikimedia.org/wiki/File:Animated_fire_by_nevit.gif
https://creativecommons.org/licenses/by-sa/3.0/
The masked presentation crops/repeats the original fire; fire-derived presentation remains CC BY-SA 3.0. */
(function(){
'use strict';
const ASSETS={"bg":{"name":"title_bg_storm.png","url":"https://v3b.fal.media/files/b/0ab6783c/xFZf6xA6pjEbui58Qr1wC_a_wide_cinematic_high_detail_pixel_art_cloudscap.png","width":1672,"height":941},"mid":{"name":"title_cloud_mid.png","url":"https://v3b.fal.media/files/b/0ab6783c/6sivStOTITaazn02T_KJw_a_high_detail_digital_art_png_of_a_storm_cloud_lay.png","width":1774,"height":887},"fore":{"name":"title_cloud_fore.png","url":"https://v3b.fal.media/files/b/0ab6783c/DHbiWabjj5hEojk-AhaXJ_a_wide_png_style_transparent_background_foreground.png","width":1774,"height":887},"boltA":{"name":"title_lightning_a.png","url":"https://v3b.fal.media/files/b/0ab6783c/nCceGG_W1hIAQPCrM83fF_a_transparent_png_style_lightning_bolt_effect_on_a.png","width":1774,"height":887},"boltB":{"name":"title_lightning_b.png","url":"https://v3b.fal.media/files/b/0ab6783d/bYcZ1qREEChmPhKEFgPgo_a_high_detail_isolated_lightning_bolt_electrical.png","width":1024,"height":1536},"light":{"name":"title_lightning_c.png","url":"https://v3b.fal.media/files/b/0ab6783d/HIi1LhM5WQaT843KuQhUK_a_single_isolated_volumetric_storm_illumination_cl.png","width":1254,"height":1254},"mask":{"name":"ff6_title_alpha_mask.png","url":"https://v3b.fal.media/files/b/0ab6783d/wvY-4424fx2CKe8KcL3aX_ff6_title_alpha_mask.png","width":2048,"height":512},"emblem":{"name":"ff6_magitek_emblem.png","url":"https://v3b.fal.media/files/b/0ab6783d/Mi0yN1pRwebVDnrHdirsc_terra_and_magitek_armor_emblem.png","width":1254,"height":1254},"cursor":{"name":"title_menu_cursor.png","url":"https://v3b.fal.media/files/b/0ab6783e/t28Cf2EWuhKG6XnFrL5mF_champagne_pixel_menu_cursor.png","width":1254,"height":1254},"fog":{"name":"title_fog_overlay.png","url":"https://v3b.fal.media/files/b/0ab6783e/xZKUqwpIxWOMnLcSyrAqk_a_transparent_png_overlay_wispy_cinematic_semi.png","width":1774,"height":887},"mountain":{"name":"title_mountain_transition.png","url":"https://v3b.fal.media/files/b/0ab6783e/enYc7GbtZ4kCdBx9y6rYB_a_detailed_pixel_art_style_mountain_range_foregrou.png","width":1672,"height":941},"stencil":{"name":"ff6_title_cutout_stencil.png","url":"https://v3b.fal.media/files/b/0ab6783e/vlrE4gZ1jw4iVQiO-Vmkt_ff6_title_cutout_stencil.png","width":2048,"height":512},"still":{"name":"title_fire_reference.jpeg","url":"https://v3b.fal.media/files/b/0ab6783f/9HDdVXBFRGvl81E_h_XQg_IMG_9236.jpeg","width":480,"height":360},"fire":{"name":"title_fire.gif","url":"https://v3b.fal.media/files/b/0ab6783f/BRQMgxbnDX8hJ7kZ-GapL_Animated_fire_by_nevit.gif","width":480,"height":360}};

const W=1280,H=720,cl=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=(a,b,t)=>{let x=cl((t-a)/(b-a));return x*x*(3-2*x);};
const mod=(a,b)=>((a%b)+b)%b,lerp=(a,b,t)=>a+(b-a)*t;
const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// V2 pass 1: one aspect-preserving transformation for the entire logo composition.
// V2 pass 2: ambient attenuation and spatial lighting are independent per plane.
const stormProfiles={
 bg:{dark:.47,opacity:.88,amp:40,speed:.026,zoom:1.14,y:0,shear:.010,breath:.009,light:.78,radius:1.12,offset:-24},
 mid:{dark:.46,opacity:.56,amp:68,speed:.061,zoom:1.25,y:12,shear:.021,breath:.016,light:1,radius:1,offset:0},
 fore:{dark:.56,opacity:.72,amp:100,speed:.085,zoom:1.36,y:0,shear:.031,breath:.021,light:.45,radius:.73,offset:24}
};
function stormEvent(t,reduced){
 const n=Math.floor(t/6.8),f=mod(t,6.8),seed=mod(Math.sin(n*12.9898+7.3)*43758.5453,1),at=1.7+seed*1.8,age=f-at;
 if(age<0||age>1.15)return null;
 const energy=reduced?.14*ease(0,.32,age)*(1-ease(.42,1.15,age)):ease(0,.065,age)*(1-ease(.11,.83,age));
 return {x:W*(.22+.57*seed),y:H*(.14+.22*mod(seed*7.3,1)),energy,type:n%3,seed};
}
function stormPose(p,t,aspect){
 const ww=W*p.zoom*(1+p.breath*Math.sin(t*p.speed*.61+1.1)),hh=ww/aspect;
 return {x:(W-ww)/2+Math.sin(t*p.speed)*p.amp,y:(H-hh)/2+p.y+Math.sin(t*p.speed*.77+1)*p.amp*.09,w:ww,h:hh,shear:p.shear*Math.sin(t*p.speed*.43+.6)};
}
const logoScale=.85,BASE_MASK_W=960,MASK_H=188,WORD_GAP_EXTRA=80,MASK_W=BASE_MASK_W+WORD_GAP_EXTRA,logoLayout={x:640-MASK_W*logoScale/2,y:279-94*logoScale,w:MASK_W*logoScale,h:MASK_H*logoScale};
// Pass 3: proportions measured relative to the wordmark, not to the old 4:3 screen.
// The emblem's visual (alpha) bounds, not its padded source canvas, drive placement.
function emblemLayout(bounds,aspect){
 const left=logoLayout.x+bounds.x*logoScale,w=bounds.w*logoScale;
 const bottom=logoLayout.y+(bounds.y+bounds.h)*logoScale+1.0;
 const ew=w*.43,eh=ew/aspect;
 return{x:left+w*.445-ew/2,y:bottom-eh,w:ew,h:eh};
}
function emblemColor(lum,x,y,kind,drift=0,warmth=0){
 const v=cl(lum/255),detail=.20+.80*Math.pow(v,.86);
 // Reference: subdued burgundy at crown and base, concentrated scarlet across
 // the upper armor, with a slight diagonal bias. Preserve ink density.
 const band=Math.exp(-Math.pow((y-(.54+drift+.055*(x-.5)))/.175,2));
 const edge=ease(.02,.24,y)*(1-ease(.80,.99,y));
 if(kind===0){const silver=39+216*Math.pow(v,.86);return [silver,silver*.985,silver*.98]}
 const warm=kind===2?1:cl(warmth);
 const r=(53+151*band+15*edge+warm*(13+30*band))*detail;
 const g=(8+22*band+3*edge+warm*(3+14*band))*detail;
 const b=(28-9*band+warm*1)*detail;
 return [r,g,b];
}
// P6: slow deterministic vertical glow; reduced motion freezes the sweep.
function mythicPhase(t,reduced=false){return reduced?0:Math.sin((t-29)*Math.PI*2/9.6)}
// The apparition rises out of darkness, briefly catches pale light, then settles to crimson.
function emblemReveal(t){return {alpha:ease(22.8,29,t),silver:.76*ease(23,25.6,t)*(1-ease(25.8,29,t)),rise:ease(22.8,27.8,t)}}
// Restore an intentional emblem opening using integer-pixel translation.
function expandWordGap(src,out,w,h,extra=WORD_GAP_EXTRA){
 const filled=new Uint8Array(w);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(src[(y*w+x)*4+3]>0)filled[x]=1;
 const pivot=Math.round(w*334/960);if(filled[pivot])return null;
 let a=pivot,b=pivot;while(a>0&&!filled[a-1])a--;while(b<w&&!filled[b])b++;
 const gap=b-a;if(gap<20||a===0||b===w)return null;
 const dw=w+extra;out.fill(0);
 for(let y=0;y<h;y++){const i=y*w*4,j=y*dw*4;out.set(src.subarray(i,i+b*4),j);out.set(src.subarray(i+b*4,i+w*4),j+(b+extra)*4)}
 return {before:gap,after:gap+extra,extra,split:b};
}
function fireSpec(w,h){
 const border=Math.min(4,Math.floor(Math.min(w,h)/8)),inner=w-2*border,overlap=Math.min(28,Math.max(1,Math.floor(inner/8))),period=inner-overlap;
 return {border,inner,overlap,period,h:h-2*border};
}
// Generate a periodic material in source-pixel space. The first overlap blends
// the preceding tile's tail into its head. No per-tile geometry gaps or white border sampling.
function prepareFireTile(src,w,h,out,spec=fireSpec(w,h)){
 const {border,overlap,period}=spec;
 for(let y=0;y<spec.h;y++)for(let x=0;x<period;x++){
  const a=((y+border)*w+x+border)*4,b=a+period*4,i=(y*period+x)*4;
  const u=x<overlap?ease(0,overlap-1||1,x):1;
  const r=lerp(x<overlap?src[b]:src[a],src[a],u),g=lerp(x<overlap?src[b+1]:src[a+1],src[a+1],u),bl=lerp(x<overlap?src[b+2]:src[a+2],src[a+2],u);
  const hot=ease(105,240,g)*ease(130,250,r);
  out[i]=r*(1-.045*hot);out[i+1]=g*(.96-.16*hot);out[i+2]=bl*(.96-.09*hot)+5*hot;
  out[i+3]=255;
 }
 return out;
}
function alphaBounds(data,w,h,threshold=0){let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>threshold){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}

function lzw(data,min,expected){
 if(min<2||min>8)throw Error('Unsupported GIF LZW size');
 const clear=1<<min,end=clear+1,prefix=new Int16Array(4096),suffix=new Uint8Array(4096),stack=new Uint8Array(4097),out=new Uint8Array(expected);
 for(let i=0;i<clear;i++)suffix[i]=i;
 let next=end+1,bits=min+1,pos=0,old=-1,first=0,bit=0;
 while(bit+bits<=data.length*8&&pos<expected){
  let code=0;for(let k=0;k<bits;k++,bit++)code|=((data[bit>>3]>>(bit&7))&1)<<k;
  if(code===clear){next=end+1;bits=min+1;old=-1;continue}if(code===end)break;
  if(old<0){if(code>=clear)throw Error('Invalid GIF first code');out[pos++]=first=code;old=code;continue}
  const input=code;let top=0;
  if(code===next){stack[top++]=first;code=old}else if(code>next)throw Error('Invalid GIF code');
  while(code>=clear){if(code>=next||top>=4096)throw Error('GIF dictionary loop');stack[top++]=suffix[code];code=prefix[code]}
  first=suffix[code];stack[top++]=first;
  while(top&&pos<expected)out[pos++]=stack[--top];
  if(next<4096){prefix[next]=old;suffix[next]=first;next++;if(next===(1<<bits)&&bits<12)bits++}
  old=input;
 }
 if(pos!==expected)throw Error('Incomplete GIF image');
 return out;
}
function decodeGif(buffer){
 const b=new Uint8Array(buffer);let p=0;const byte=()=>{if(p>=b.length)throw Error('Truncated GIF');return b[p++]},word=()=>byte()|(byte()<<8),str=n=>String.fromCharCode(...Array.from({length:n},byte));
 if(!/^GIF8[79]a$/.test(str(6)))throw Error('Not a GIF');
 const w=word(),h=word(),packed=byte(),bg=byte();byte();
 if(!w||!h||w*h>4000000)throw Error('GIF dimensions exceed budget');
 const palette=n=>{const a=new Uint8Array(n*3);for(let i=0;i<a.length;i++)a[i]=byte();return a};
 const global=packed&128?palette(1<<((packed&7)+1)):null;
 const blocks=()=>{let list=[],len=0;for(let n;(n=byte());){if(p+n>b.length)throw Error('Truncated GIF subblock');list.push(b.subarray(p,p+n));p+=n;len+=n}const r=new Uint8Array(len);let off=0;for(const a of list){r.set(a,off);off+=a.length}return r};
 let gce={disposal:0,delay:40,transparent:-1},prev=null,restore=null,total=0,frames=[];
 const rgba=new Uint8ClampedArray(w*h*4);
 function clearRect(r,trans){for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){let i=(y*w+x)*4;if(!trans&&global&&bg*3+2<global.length){rgba[i]=global[bg*3];rgba[i+1]=global[bg*3+1];rgba[i+2]=global[bg*3+2];rgba[i+3]=255}else rgba.fill(0,i,i+4)}}
 while(p<b.length){
  const marker=byte();if(marker===0x3b)break;
  if(marker===0x21){const ext=byte();if(ext===0xf9){if(byte()!==4)throw Error('Invalid GIF control');const flags=byte(),delay=word(),tr=byte();if(byte()!==0)throw Error('Invalid GIF terminator');gce={disposal:(flags>>2)&7,delay:delay?delay*10:100,transparent:flags&1?tr:-1}}else blocks();continue}
  if(marker!==0x2c)throw Error('Unexpected GIF block');
  if(prev?.disposal===2)clearRect(prev,prev.transparent>=0);
  else if(prev?.disposal===3&&restore)rgba.set(restore);
  const x=word(),y=word(),iw=word(),ih=word(),flags=byte();
  if(!iw||!ih||x+iw>w||y+ih>h)throw Error('GIF frame outside logical screen');
  const pal=flags&128?palette(1<<((flags&7)+1)):global;if(!pal)throw Error('GIF lacks palette');
  const min=byte(),indices=lzw(blocks(),min,iw*ih);
  if(!frames.length&&gce.transparent<0)clearRect({x:0,y:0,w,h},false);
  restore=gce.disposal===3?rgba.slice():null;
  const rows=[];if(flags&64){for(const [start,step] of [[0,8],[4,8],[2,4],[1,2]])for(let r=start;r<ih;r+=step)rows.push(r)}else for(let r=0;r<ih;r++)rows.push(r);
  let q=0;for(const row of rows)for(let col=0;col<iw;col++){const index=indices[q++];if(index===gce.transparent)continue;const i=((y+row)*w+x+col)*4,k=index*3;if(k+2>=pal.length)throw Error('GIF palette index');rgba[i]=pal[k];rgba[i+1]=pal[k+1];rgba[i+2]=pal[k+2];rgba[i+3]=255}
  total+=gce.delay;if((frames.length+1)*w*h*4>64*1024*1024)throw Error('GIF decoded memory budget exceeded');
  frames.push({end:total,pixels:rgba.slice()});prev={x,y,w:iw,h:ih,...gce};gce={disposal:0,delay:40,transparent:-1};
 }
 if(frames.length<2)throw Error('Fire is not animated');
 return {w,h,frames,total};
}
function frameIndex(gif,ms){const t=mod(ms,gif.total);let i=gif.frames.findIndex(f=>t<f.end);return i<0?0:i}
function loadImage(url){return new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin='anonymous';const timer=setTimeout(()=>{im.onload=im.onerror=null;reject(Error('Image timeout: '+url))},18000);im.onload=()=>{clearTimeout(timer);resolve(im)};im.onerror=()=>{clearTimeout(timer);reject(Error('Image failed: '+url))};im.src=url})}
function saveSettings(s){try{localStorage.setItem('ff6TitleSettingsV1',JSON.stringify(s))}catch(e){}}
function getSettings(){let p={};try{p=JSON.parse(localStorage.getItem('ff6TitleSettingsV1')||'{}')}catch(e){}return{music:p.music!==false,reduced:typeof p.reduced==='boolean'?p.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,quality:p.quality==='auto'?'auto':'high',grain:p.grain!==false}}
// V2 pass 4: cursor anchored to the measured label; selection never lands on a disabled row.
function nextEnabled(disabled,start,dir){for(let i=1;i<=disabled.length;i++){const j=mod(start+i*dir,disabled.length);if(!disabled[j])return j}return -1}
function menuCursorPosition(nav,label,size,gap){return{x:label.left-nav.left-size-gap,y:label.top-nav.top+(label.height-size)/2}}
// V2 P5: local emission, independent quality adaptation and transition envelope.
const linearLUT=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
const toSRGB=v=>{v=cl(v);return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055};
function emissionMask(src,out,kind){
 for(let i=0;i<src.length;i+=4){
  const r=linearLUT[src[i]],g=linearLUT[src[i+1]],b=linearLUT[src[i+2]],a=src[i+3]/255;
  const l=.2126*r+.7152*g+.0722*b;
  const heat=kind==='fire'?ease(.30,.64,l)*ease(.22,.68,r-g*.35):ease(.36,.76,l),q=a*heat;
  out[i]=r*q;out[i+1]=g*q;out[i+2]=b*q;out[i+3]=q;
 }return out;
}
function blurEmission(src,tmp,out,w,h,r=2){
 const n=2*r+1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<4;c++){let sum=0;for(let k=-r;k<=r;k++){const xx=x+k;if(xx>=0&&xx<w)sum+=src[(y*w+xx)*4+c]}tmp[(y*w+x)*4+c]=sum/n}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<4;c++){let sum=0;for(let k=-r;k<=r;k++){const yy=y+k;if(yy>=0&&yy<h)sum+=tmp[(yy*w+x)*4+c]}out[(y*w+x)*4+c]=sum/n}
 return out;
}
function adaptiveStep(s,fps,now){s.slow=fps<27?s.slow+1:0;s.fast=fps>49?s.fast+1:0;if(now-s.changed>=7000){if(s.slow>=3&&s.level<2){s.level++;s.changed=now;s.slow=s.fast=0}else if(s.fast>=5&&s.level>0){s.level--;s.changed=now;s.slow=s.fast=0}}return s.level}
function transitionAt(t){return{logo:ease(0,1.55,t),mountain:ease(.9,2.65,t)*(1-ease(3.1,4.2,t)),mist:.15+.25*ease(.6,2.7,t),black:ease(2.95,4.2,t)}}
function mount(hooks){
 const settings=getSettings(), root=document.createElement('section');root.id='ff6-title';root.setAttribute('aria-label','Final Fantasy VI title screen');
 root.innerHTML='<div class="ff-stage"><canvas class="ff-art" aria-hidden="true"></canvas><div class="ff-native" hidden><div class="ff-native-mask"></div><div class="ff-native-line"></div></div><nav class="ff-menu" aria-label="Main menu" hidden><span class="ff-selection" aria-hidden="true"><i></i></span><button data-act="new"><span>NEW GAME</span></button><button data-act="continue" disabled title="No save system connected"><span>CONTINUE</span></button><button data-act="options"><span>OPTIONS</span></button><button data-act="watch"><span>WATCH OPENING</span></button></nav><div class="ff-options" hidden><h2>OPTIONS</h2><button data-opt="music"></button><button data-opt="reduced"></button><button data-opt="quality"></button><button data-opt="grain"></button><button data-opt="audit">ASSET / RENDER STATUS</button><button data-opt="back">BACK</button><pre class="ff-audit" hidden></pre></div><div class="ff-intro-gate" hidden><button class="ff-start">START INTRO ›</button><button class="ff-silent">START WITHOUT MUSIC</button><p class="ff-gate-note" role="status"></p></div><div class="ff-info" role="status">Preparing the storm…</div><button class="ff-skip">SKIP REVEAL ›</button><div class="ff-credit">UNOFFICIAL FAN PROJECT · <a href="https://commons.wikimedia.org/wiki/File:Animated_fire_by_nevit.gif" target="_blank" rel="noopener">Fire: Nevit</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a> (masked / cropped)</div></div>';
 const style=document.createElement('style');style.textContent='#ff6-title{position:fixed;inset:0;background:#05070f;z-index:70;display:grid;place-items:center;font-family:Georgia,serif;color:#f2dfc2}#ff6-title[hidden],#ff6-title [hidden]{display:none!important}#ff6-title .ff-stage{position:relative;width:min(100vw,177.778vh);height:min(56.25vw,100vh);overflow:hidden;isolation:isolate;background:#05070f}#ff6-title .ff-art{position:absolute;inset:0;width:100%;height:100%}#ff6-title .ff-native{position:absolute;inset:0;pointer-events:none;z-index:1}#ff6-title .ff-native-mask{position:absolute;left:10%;top:20.96%;width:80%;height:35.63%;background-repeat:repeat-x;background-size:auto 100%;mask-size:100% 100%;-webkit-mask-size:100% 100%;mask-repeat:no-repeat;-webkit-mask-repeat:no-repeat}#ff6-title .ff-native-line{position:absolute;left:14.8%;top:51.9%;width:70.4%;height:.65%;background-size:auto 1800%;background-position:center 78%;transform-origin:center}#ff6-title .ff-menu{position:absolute;z-index:2;left:50%;top:55.8%;transform:translate(-50%,6px);width:66%;display:flex;flex-direction:column;align-items:center;gap:0;opacity:0;transition:opacity .58s ease,transform .58s ease;isolation:isolate}#ff6-title .ff-menu.entered{opacity:1;transform:translate(-50%,0)}#ff6-title .ff-menu:before{content:"";position:absolute;z-index:-1;pointer-events:none;inset:-14% -18%;background:radial-gradient(ellipse at center,rgba(3,5,12,.65),rgba(3,5,12,.32) 44%,transparent 74%)}#ff6-title button{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:0;padding:0;box-shadow:none;border-radius:0}#ff6-title .ff-menu button{position:relative;letter-spacing:.155em;font-size:clamp(11px,2.1vmin,25px);font-size:clamp(11px,1.75cqw,25px);line-height:1.3;min-height:clamp(25px,3.05vmin,43px);min-height:clamp(25px,3.05cqw,43px);width:100%;white-space:nowrap;text-align:center;color:#d0c4b3;text-shadow:0 2px 5px #000;touch-action:manipulation;display:flex;align-items:center;justify-content:center}#ff6-title .ff-menu button span{display:inline-block;position:relative;left:.0775em}#ff6-title .ff-menu button:disabled{color:#86828a;opacity:.6;cursor:default}#ff6-title .ff-menu button.selected{color:#fff0d1;text-shadow:0 1px 4px #000,0 0 9px #bd84412a}#ff6-title .ff-selection{position:absolute;z-index:1;left:0;top:0;width:clamp(13px,1.8cqw,24px);height:clamp(13px,1.8cqw,24px);pointer-events:none;visibility:hidden;transition:transform .17s cubic-bezier(.2,.7,.25,1);will-change:transform}#ff6-title .ff-selection i{display:block;width:100%;height:100%;background:var(--ff-cursor) center/contain no-repeat;animation:ffpulse 1.8s ease-in-out infinite}#ff6-title button:focus-visible,#ff6-title a:focus-visible{outline:1px solid #e4cba4;outline-offset:-2px}#ff6-title .ff-menu button:focus-visible{outline:none}#ff6-title .ff-menu button:focus-visible span{outline:1px solid #bda47c;outline-offset:4px;border-radius:1px}@keyframes ffpulse{50%{opacity:.65;transform:translateX(2px)}}#ff6-title .ff-options{z-index:3;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88%,520px);max-height:90%;overflow:auto;background:#090e1aef;padding:clamp(8px,2vmin,24px);border:1px solid #68546a;text-align:center;font-size:clamp(10px,2vmin,20px)}#ff6-title .ff-options h2{font-size:1em;letter-spacing:.2em;margin:0 0 .5em}#ff6-title .ff-options button{display:block;width:100%;padding:.3em;letter-spacing:.08em}#ff6-title .ff-audit{font:10px/1.4 system-ui;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}#ff6-title .ff-skip,#ff6-title .ff-info,#ff6-title .ff-credit{position:absolute;z-index:4;font:clamp(7px,1.2vmin,12px) system-ui;letter-spacing:.06em;text-shadow:0 1px 4px #000}#ff6-title .ff-skip{right:3%;bottom:5%;padding:8px}#ff6-title .ff-info{left:3%;bottom:5%;max-width:48%;color:#c6c9d7}#ff6-title .ff-credit{bottom:1.4%;left:50%;transform:translateX(-50%);white-space:nowrap;color:#9095a6}#ff6-title a{color:inherit;text-decoration:none;border:0;background:none;padding:0;min-height:0}#ff6-title .ff-credit a{text-decoration:underline}';
 // Keep the art's 16:9 aspect ratio. Portrait gets a separate comfortable touch area.
 style.textContent+='#ff6-title{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#ff6-title .ff-stage{container-type:inline-size;width:min(100%,calc((100vh - env(safe-area-inset-top) - env(safe-area-inset-bottom))*1.777778));height:auto;aspect-ratio:16/9}#ff6-title .ff-options button{min-height:34px;touch-action:manipulation}#ff6-title .ff-credit{max-width:96%;text-align:center;white-space:normal;line-height:1.3}#ff6-title .ff-skip{min-height:28px;touch-action:manipulation}#ff6-title.motion-reduced .ff-menu,#ff6-title.motion-reduced .ff-selection{transition:none}#ff6-title.motion-reduced .ff-selection i{animation:none}@media(prefers-reduced-motion:reduce){#ff6-title .ff-menu,#ff6-title .ff-selection{transition:none}#ff6-title .ff-selection i{animation:none}}@media(orientation:portrait) and (max-width:700px){#ff6-title .ff-stage{width:100%;height:min(100%,calc(56.25vw + 210px));aspect-ratio:auto;background:linear-gradient(#05070f,#05070f)}#ff6-title .ff-art,#ff6-title .ff-native{height:auto;aspect-ratio:16/9;bottom:auto}#ff6-title .ff-art{mask-image:linear-gradient(#000 73%,transparent 100%);-webkit-mask-image:linear-gradient(#000 73%,transparent 100%)}#ff6-title .ff-menu{top:calc(36vw + 5px);top:calc(36cqw + 5px);width:84%}#ff6-title .ff-menu button{font-size:clamp(13px,4.3vw,19px);font-size:clamp(13px,4.3cqw,19px);min-height:44px}#ff6-title .ff-selection{width:20px;height:20px}#ff6-title .ff-options{font-size:14px}#ff6-title .ff-options button{min-height:44px}#ff6-title .ff-credit{font-size:9px;bottom:2%}#ff6-title .ff-skip{font-size:11px;min-height:44px;bottom:7%}#ff6-title .ff-info{font-size:10px;bottom:7%;max-width:55%}}';
 style.textContent+='#ff6-title .ff-intro-gate{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#05070f;color:#e8d8bc;text-align:center;font-family:Georgia,serif}#ff6-title .ff-intro-gate button{min-height:44px;padding:8px 20px;letter-spacing:.15em;font-size:clamp(13px,2.4cqw,22px)}#ff6-title .ff-intro-gate .ff-silent{font:11px system-ui;letter-spacing:.08em;color:#a0a2ae}#ff6-title .ff-gate-note{font:11px/1.4 system-ui;max-width:80%;color:#aaaeb9;margin:0}';
 document.head.appendChild(style);document.body.appendChild(root);root.style.setProperty('--ff-cursor','url("'+ASSETS.cursor.url+'")');
 const $=s=>root.querySelector(s),art=$('.ff-art'),ctx=art.getContext('2d',{alpha:false}),nav=$('.ff-menu'),options=$('.ff-options'),info=$('.ff-info'),skip=$('.ff-skip'),audit=$('.ff-audit'),native=$('.ff-native'),gate=$('.ff-intro-gate'),gateNote=$('.ff-gate-note');
 const buttons=[...nav.querySelectorAll('button')],images={},errors=[],status={loaded:0,fire:'LOADING',frames:0,period:0,draws:0,firstDraw:false,maskCheck:'PENDING',fireChange:'PENDING',fireSeams:'PENDING',emblem:'PENDING',spacing:'PENDING',fps:null,cpuMs:0,peakCpuMs:0,fireCacheMiB:0,bloom:'PENDING',grain:'ON',transition:'IDLE',renderErrors:0};let gif=null,fireCanvas=null,fireCtx=null,fireTile=null,firePixels=null,fireStrip=null,fireStripCtx=null,frameNo=-1,maskCanvas=null,logoBounds={x:0,y:0,w:MASK_W,h:MASK_H},logoCanvas=null,logoCtx=null,emblemCanvas=null,emblemCtx=null,emblemMaterial=null,cursorCanvas=null,selected=0,active=true,transition=null,elapsed=0,last=0,raf=0,assetsReady=false,sceneReady=false,sceneError='',inOptions=false,gamepadLast=0,gamepadConfirm=false,gamepadBack=false,shown=false,menuEpoch=0,cursorRAF=0,backgroundState=[],logoFrameKey=-2,fireGlow=null,boltGlows={},grainCanvas=null,grainPattern=null,vignette=null,frameStats={frames:0,ms:0,cpu:0,level:0,slow:0,fast:0,changed:-Infinity},fixedTime=null,introRequested=false,introStarted=false,previewMode=false;
 // Three reusable offscreen surfaces; no extra WebGL context competing with Narshe.
 let stormSurfaces=null;
 function stormBuffers(){
  const w=art.width,h=art.height;if(!stormSurfaces||stormSurfaces.w!==w||stormSurfaces.h!==h){
   const layer=makeCanvas(w,h),lit=makeCanvas(w,h),mask=makeCanvas(w,h);
   stormSurfaces={w,h,layer,lit,mask,a:layer.getContext('2d'),b:lit.getContext('2d'),m:mask.getContext('2d')};
  }return stormSurfaces;
 }
 function clearSurface(c,b){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,b.w,b.h);c.setTransform(b.w/W,0,0,b.h/H,0,0)}
 function stormLayer(key,t,event){
  const im=images[key];if(!im)return;const p=stormProfiles[key],B=stormBuffers(),a=B.a,b=B.b,m=B.m;
  clearSurface(a,B);const q=stormPose(p,t,im.width/im.height);
  // Gentle shear + independent breathing simulate low-frequency advection without wrap seams.
  a.save();a.translate(0,H/2);a.transform(1,0,q.shear,1,0,0);a.translate(0,-H/2);
  a.drawImage(im,q.x,q.y,q.w,q.h);a.restore();
  const e=event?event.energy*p.light:0;
  if(e>.001){
   // Preserve the original cloud density/shape. Reveal the brighter source only where the light hits.
   clearSurface(b,B);b.drawImage(B.layer,0,0,W,H);
   b.globalCompositeOperation='source-atop';b.fillStyle='rgba(178,132,220,.13)';b.fillRect(0,0,W,H);
   clearSurface(m,B);const cx=event.x+p.offset,cy=event.y+p.offset*.24,rad=(330+85*event.seed)*p.radius;
   if(images.light){m.globalAlpha=.9;m.drawImage(images.light,cx-rad,cy-rad,rad*2,rad*2);m.globalAlpha=1}
   const g=m.createRadialGradient(cx,cy,rad*.06,cx,cy,rad);g.addColorStop(0,'rgba(255,255,255,.50)');g.addColorStop(.42,'rgba(255,255,255,.23)');g.addColorStop(1,'rgba(255,255,255,0)');m.fillStyle=g;m.fillRect(cx-rad,cy-rad,rad*2,rad*2);
   b.globalCompositeOperation='destination-in';b.drawImage(B.mask,0,0,W,H);b.globalCompositeOperation='source-over';
  }
  // Source-atop darkens color without destroying alpha or silhouetted negative space.
  a.globalCompositeOperation='source-atop';a.fillStyle='rgba(2,4,10,'+p.dark+')';a.fillRect(0,0,W,H);
  if(e>.001){a.globalAlpha=cl(e);a.drawImage(B.lit,0,0,W,H);a.globalAlpha=1}
  a.globalCompositeOperation='source-over';
  ctx.save();ctx.globalAlpha=p.opacity;ctx.drawImage(B.layer,0,0,W,H);ctx.restore();
 }
 const resize=()=>{queueCursor();const q=settings.quality==='auto'?Math.min([1,.83,.68][frameStats.level],Math.max(.60,root.clientWidth/1280)):1;const w=Math.round(W*q),h=Math.round(H*q);if(art.width!==w||art.height!==h){art.width=w;art.height=h;vignette=null;grainPattern=null;ctx.setTransform(w/W,0,0,h/H,0,0)}};
 function img(k,x,y,w,h,a=1,mode='source-over'){let im=images[k];if(!im||a<=0)return;ctx.save();ctx.globalAlpha=cl(a);ctx.globalCompositeOperation=mode;ctx.drawImage(im,x,y,w,h);ctx.restore()}
 function drift(k,t,amp,speed,zoom,y,alpha){let im=images[k];if(!im)return;const ww=W*zoom,hh=ww*im.height/im.width,dx=Math.sin(t*speed)*amp,dy=Math.sin(t*speed*.77+1)*amp*.09;img(k,(W-ww)/2+dx,(H-hh)/2+y+dy,ww,hh,alpha)}
 // Bounded movement: no wrap/reset boundaries. Lightning events share the same deterministic clock.
 function flash(t){return stormEvent(t,settings.reduced)}
 function makeGlow(width,height,kind){
  const w=Math.ceil(width/4)+12,h=Math.ceil(height/4)+12,canvas=makeCanvas(w,h),c=canvas.getContext('2d',{willReadFrequently:true}),n=w*h*4;
  return{canvas,c,w,h,kind,a:new Float32Array(n),tmp:new Float32Array(n),out:new Float32Array(n),pixels:c.createImageData(w,h)}
 }
 function updateGlow(g,source){
  g.c.clearRect(0,0,g.w,g.h);g.c.drawImage(source,6,6,g.w-12,g.h-12);
  emissionMask(g.c.getImageData(0,0,g.w,g.h).data,g.a,g.kind);blurEmission(g.a,g.tmp,g.out,g.w,g.h,2);
  const p=g.pixels.data;
  for(let i=0;i<p.length;i+=4){const a=g.out[i+3];if(a<.0001){p[i]=p[i+1]=p[i+2]=p[i+3]=0;continue}p[i]=255*toSRGB(g.out[i]/a);p[i+1]=255*toSRGB(g.out[i+1]/a);p[i+2]=255*toSRGB(g.out[i+2]/a);p[i+3]=Math.round(255*cl(a))}
  g.c.putImageData(g.pixels,0,0)
 }
 function drawGlow(g,x,y,w,h,alpha){
  if(!g||alpha<=0)return;const px=w*6/(g.w-12),py=h*6/(g.h-12);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(alpha);ctx.drawImage(g.canvas,x-px,y-py,w+2*px,h+2*py);ctx.restore()
 }
 function initGrain(){grainCanvas=makeCanvas(128,128);const c=grainCanvas.getContext('2d'),p=c.createImageData(128,128);let seed=601;for(let i=0;i<p.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=(seed>>>24)<128?0:255;p.data[i]=p.data[i+1]=p.data[i+2]=v;p.data[i+3]=5+((seed>>>17)&3)}c.putImageData(p,0,0)}
 function drawGrain(t){if(!settings.grain||!grainCanvas)return;if(!grainPattern)grainPattern=ctx.createPattern(grainCanvas,'repeat');if(!grainPattern)return;ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.42;const shift=settings.reduced?0:Math.floor(t*3)%128;ctx.translate(-shift,-Math.floor(shift*.53));ctx.fillStyle=grainPattern;ctx.fillRect(0,0,W+128,H+128);ctx.restore()}
 function lightning(l){if(!l||l.energy<=0||settings.reduced||l.type===2)return;
  const k=l.type===0?'boltA':'boltB',w=l.type===0?820:245,h=l.type===0?410:367;
  ctx.save();ctx.translate(l.x,l.y);ctx.rotate((l.seed-.5)*.25);
  drawGlow(boltGlows[k],-w/2,-h*.38,w,h,l.energy*.24);img(k,-w/2,-h*.38,w,h,l.energy*.54,'lighter');ctx.restore()
 }
 function initFireMaterial(w,h){
  fireTile=fireSpec(w,h);fireCanvas=makeCanvas(fireTile.period,fireTile.h);fireCtx=fireCanvas.getContext('2d');firePixels=fireCtx.createImageData(fireTile.period,fireTile.h);
  // One contiguous strip, integer-aligned copies, sampled with one draw per logo/underline.
  fireStrip=makeCanvas(fireTile.period*6,fireTile.h);fireStripCtx=fireStrip.getContext('2d');
 }
 function updateFireMaterial(pixels,w,h){
  prepareFireTile(pixels,w,h,firePixels.data,fireTile);fireCtx.putImageData(firePixels,0,0);
  for(let j=0;j<6;j++)fireStripCtx.drawImage(fireCanvas,j*fireTile.period,0);
 }
 function fireFrame(t){if(!gif)return false;const i=frameIndex(gif,t*1000);if(i!==frameNo){const f=gif.frames[i];if(f.tile){firePixels.data.set(f.tile);fireCtx.putImageData(firePixels,0,0);for(let j=0;j<6;j++)fireStripCtx.drawImage(fireCanvas,j*fireTile.period,0)}else updateFireMaterial(f.pixels,gif.w,gif.h);frameNo=i}return true}
 function paintFire(target,x,y,w,h,t,line=false){
  if(!fireStrip)return;
  const sy=line?Math.floor(fireTile.h*.72):Math.floor(fireTile.h*.13),sh=line?Math.max(2,Math.floor(fireTile.h*.05)):Math.floor(fireTile.h*.85);
  // The line and logo sample the same spatial scale and material; the line is a thin crop.
  const scale=(line?logoLayout.h:h)/Math.floor(fireTile.h*.85),sw=w/scale;
  const sx=cl(fireTile.period*.38,0,Math.max(0,fireStrip.width-sw));
  target.drawImage(fireStrip,sx,sy,Math.min(sw,fireStrip.width-sx),sh,x,y,w,h);
 }
 function nativePanel(target,mask,layout,line=false){
  Object.assign(target.style,{left:layout.x/W*100+'%',top:layout.y/H*100+'%',width:layout.w/W*100+'%',height:layout.h/H*100+'%',backgroundImage:'none',overflow:'hidden'});
  if(mask){target.style.maskImage=target.style.webkitMaskImage='url("'+mask+'")'}
  target.replaceChildren();
  const spec=fireSpec(480,360),cropH=Math.floor(spec.h*.85),scale=(line?logoLayout.h:layout.h)/cropH,tileW=spec.inner*scale,step=spec.period*scale;
  const cropY=spec.border+Math.floor(spec.h*(line?.72:.13));
  for(let x=0,i=0;x<layout.w;x+=step,i++){
   const panel=document.createElement('div'),im=document.createElement('img');Object.assign(panel.style,{position:'absolute',top:'0',left:x/layout.w*100+'%',width:tileW/layout.w*100+'%',height:'100%',overflow:'hidden'});
   if(i){const feather=spec.overlap/spec.inner*100+'%';panel.style.maskImage=panel.style.webkitMaskImage='linear-gradient(to right,transparent,black '+feather+')'}
   Object.assign(im.style,{position:'absolute',maxWidth:'none',width:480/spec.inner*100+'%',height:360*scale/layout.h*100+'%',left:-spec.border/spec.inner*100+'%',top:-cropY*scale/layout.h*100+'%',filter:'saturate(.92) brightness(.94)'});
   im.src=ASSETS.fire.url;im.alt='';panel.appendChild(im);target.appendChild(panel);
  }
 }
 function lineLayout(){return{x:logoLayout.x+logoBounds.x*logoScale,y:logoLayout.y+(logoBounds.y+logoBounds.h)*logoScale+2.4,w:logoBounds.w*logoScale,h:4.7*logoScale}}
 function initEmblem(){
  const im=images.emblem;if(!im)return;
  // Read the original alpha at a bounded working resolution, retain the source file.
  const dim=768,src=makeCanvas(dim,Math.round(dim*im.height/im.width)),c=src.getContext('2d',{willReadFrequently:true});
  c.drawImage(im,0,0,src.width,src.height);
  const data=c.getImageData(0,0,src.width,src.height),b=alphaBounds(data.data,src.width,src.height,8);
  if(!b)throw Error('Emblem has no visible alpha');
  const w=b.w,h=b.h,alpha=makeCanvas(w,h),ac=alpha.getContext('2d'),mask=ac.createImageData(w,h);
  const palettes=[0,1,2,3,4,5].map(()=>{const canvas=makeCanvas(w,h),cx=canvas.getContext('2d');return {canvas,cx,pixels:cx.createImageData(w,h)}});
  let transparent=0,solid=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,j=((y+b.y)*src.width+x+b.x)*4,a=data.data[j+3],lum=.2126*data.data[j]+.7152*data.data[j+1]+.0722*data.data[j+2];
   // Suppress isolated low-alpha matte specks; retain soft antialiased linework.
   const ma=Math.round(a*ease(4,14,a));mask.data[i]=mask.data[i+1]=mask.data[i+2]=255;mask.data[i+3]=ma;
   if(ma===0)transparent++;if(ma>=250)solid++;
   for(let k=0;k<6;k++){const p=palettes[k].pixels.data,phase=(k-3)/2,rgb=emblemColor(lum,x/Math.max(1,w-1),y/Math.max(1,h-1),k===0?0:1,k===0?0:phase*.075,.34+.10*phase);p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2];p[i+3]=255}
  }
  if(!transparent||!solid)throw Error('Emblem alpha is not usable');
  ac.putImageData(mask,0,0);for(const p of palettes)p.cx.putImageData(p.pixels,0,0);
  emblemCanvas=makeCanvas(w,h);emblemCtx=emblemCanvas.getContext('2d');
  emblemMaterial={alpha,palettes:palettes.map(p=>p.canvas),layout:emblemLayout(logoBounds,w/h)};
  status.emblem='PASS · '+w+'×'+h+' alpha-cropped · 9.6s internal glow · ±7.5% vertical drift · 43% wordmark width';
 }
 function emblemFire(t){
  // Sample the actual graded GIF material, not a random flicker or new fire.
  if(!gif||!firePixels)return .36;
  fireFrame(t);const {period,h}=fireTile,p=firePixels.data;let sum=0;
  for(const u of [.18,.36,.54,.72,.89]){const i=(Math.floor(h*.57)*period+Math.floor((period-1)*u))*4;sum+=p[i+1]/255}
  return cl(sum/5);
 }
 function drawEmblem(t,op,useNative){
  if(!emblemMaterial||t<=22.8){if(emblemCanvas?.parentNode===native)emblemCanvas.hidden=true;return}
  const M=emblemMaterial,L=M.layout,w=emblemCanvas.width,h=emblemCanvas.height,c=emblemCtx;
  const R=emblemReveal(t),a=R.alpha*op,p=1-R.silver,l=flash(t),phase=mythicPhase(t,settings.reduced),blend=3+2*phase,lo=Math.floor(blend),hi=Math.min(5,lo+1);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(M.palettes[lo],0,0);
  // Crossfade precomputed luminance palettes, keeping every source pixel stationary.
  c.globalAlpha=blend-lo;c.drawImage(M.palettes[hi],0,0);
  c.globalAlpha=1-p;c.drawImage(M.palettes[0],0,0);
  c.globalAlpha=1;
  // A small local lightning response; no full-emblem flash or permanent halo.
  if(l&&l.energy>.001){
   const cx=(l.x-L.x)/L.w*w,cy=(l.y-L.y)/L.h*h,rad=w*.64;
   const g=c.createRadialGradient(cx,cy,0,cx,cy,rad);
   g.addColorStop(0,'rgba(212,180,224,'+(l.energy*(.045+.035*(1-p)))+')');g.addColorStop(1,'rgba(212,180,224,0)');
   c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  // Apply alpha exactly once, so graded layers never fill the transparent ink gaps.
  c.globalCompositeOperation='destination-in';c.drawImage(M.alpha,0,0);
  if(R.rise<1&&!settings.reduced){const edge=h*(1-R.rise),soft=h*.24,g=c.createLinearGradient(0,Math.max(0,edge-soft),0,Math.min(h,edge+soft));g.addColorStop(0,'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=g;c.fillRect(0,0,w,h)}
  c.globalCompositeOperation='source-over';
  if(useNative){
   if(emblemCanvas.parentNode!==native){native.insertBefore(emblemCanvas,native.firstChild);Object.assign(emblemCanvas.style,{position:'absolute',left:L.x/W*100+'%',top:L.y/H*100+'%',width:L.w/W*100+'%',height:L.h/H*100+'%',pointerEvents:'none',zIndex:'0'})}
   emblemCanvas.hidden=false;emblemCanvas.style.opacity=a;emblemCanvas.style.filter='drop-shadow(0 0 3px rgba(153,22,39,'+(.12*p)+'))';
  }else{
   ctx.save();ctx.globalAlpha=a;
   if(p<.45){ctx.shadowColor='rgba(237,214,222,.45)';ctx.shadowBlur=4*(1-p)*ease(23,25,t)}else{ctx.shadowColor='rgba(153,22,39,'+(.15+.05*phase)+')';ctx.shadowBlur=3.5*p}
   ctx.drawImage(emblemCanvas,L.x,L.y,L.w,L.h);ctx.restore();
  }
 }
 function drawLogo(t,fade){
  const reveal=ease(18,23,t),line=ease(15,18,t),op=1-fade;if(!maskCanvas||op<=0){native.hidden=true;return}
  const L=logoLayout,U=lineLayout(),useNative=status.fire==='NATIVE GIF';
  drawEmblem(t,op,useNative);
  if(useNative){native.hidden=false;const n=$('.ff-native-mask'),ln=$('.ff-native-line');n.style.zIndex=ln.style.zIndex='1';n.style.opacity=op;n.style.clipPath='inset('+((1-reveal)*100)+'% 0 0 0)';ln.style.transform='scaleX('+line+')';ln.style.opacity=op}
  else{
   if(line>0){ctx.save();ctx.globalAlpha=op;const ww=U.w*line;ctx.beginPath();ctx.rect(U.x+(U.w-ww)/2,U.y,ww,U.h);ctx.clip();paintFire(ctx,U.x,U.y,U.w,U.h,t,true);ctx.restore()}
   if(reveal>0&&fireStrip){fireFrame(t);if(logoFrameKey!==frameNo){logoCtx.clearRect(0,0,MASK_W,MASK_H);paintFire(logoCtx,0,0,MASK_W,MASK_H,t);logoCtx.globalCompositeOperation='destination-in';logoCtx.drawImage(maskCanvas,0,0,MASK_W,MASK_H);logoCtx.globalCompositeOperation='source-over';if(fireGlow){try{updateGlow(fireGlow,logoCanvas)}catch(e){fireGlow=null;status.bloom='FIRE GLOW FALLBACK';errors.push('Fire glow: '+e.message)}}logoFrameKey=frameNo}
    ctx.save();ctx.beginPath();ctx.rect(L.x-22,L.y+L.h*(1-reveal)-1,L.w+44,L.h*reveal+23);ctx.clip();drawGlow(fireGlow,L.x,L.y,L.w,L.h,op*.24);ctx.restore();
    ctx.save();ctx.globalAlpha=op;ctx.beginPath();ctx.rect(L.x,L.y+L.h*(1-reveal),L.w,L.h*reveal);ctx.clip();ctx.drawImage(logoCanvas,L.x,L.y,L.w,L.h);ctx.restore()}
  }
 }
 const cursor=$('.ff-selection'),optionButtons=[...options.querySelectorAll('button')];
 function isolate(on){
  if(on&&!backgroundState.length){
   for(const node of document.body.children){if(node===root||!('inert' in node)||['SCRIPT','STYLE'].includes(node.tagName))continue;backgroundState.push([node,node.inert]);node.inert=true}
  }else if(!on){for(const [node,prior] of backgroundState)node.inert=prior;backgroundState=[]}
 }
 function enabledButtons(){return inOptions?optionButtons:buttons}
 function queueCursor(){
  cancelAnimationFrame(cursorRAF);cursorRAF=requestAnimationFrame(()=>{
   if(nav.hidden||!active||transition||buttons[selected]?.disabled){cursor.style.visibility='hidden';return}
   const n=nav.getBoundingClientRect(),r=buttons[selected].querySelector('span').getBoundingClientRect(),size=cursor.offsetWidth;
   if(!size||!r.width)return;
   const gap=Math.max(5,Math.min(12,r.height*.36)),p=menuCursorPosition(n,r,size,gap);
   cursor.style.transform='translate3d('+p.x+'px,'+p.y+'px,0)';cursor.style.visibility='visible';
  })
 }
 function showMenu(on){
  if(nav.hidden===!on)return;const token=++menuEpoch;
  nav.hidden=!on;nav.classList.remove('entered');
  if(on){select(selected,false);nav.getBoundingClientRect();requestAnimationFrame(()=>{if(token===menuEpoch&&!nav.hidden){nav.classList.add('entered');queueCursor()}})}
  else cursor.style.visibility='hidden';
 }
 function select(index,focus){
  if(!buttons[index]||buttons[index].disabled){index=nextEnabled(buttons.map(b=>b.disabled),index,1);if(index<0)return}
  selected=index;buttons.forEach((b,i)=>{b.classList.toggle('selected',i===index);b.tabIndex=i===index?0:-1});
  if(focus&&!nav.hidden)buttons[index].focus({preventScroll:true});queueCursor()
 }
 function step(dir){
  if(inOptions){const i=optionButtons.indexOf(document.activeElement),j=nextEnabled(optionButtons.map(b=>b.disabled),i<0?(dir===1?-1:0):i,dir);if(j>=0)optionButtons[j].focus({preventScroll:true});return}
  const i=nextEnabled(buttons.map(b=>b.disabled),selected,dir);if(i>=0)select(i,true)
 }
 function refreshOptions(){for(const [key,v] of [['music',settings.music?'ON':'OFF'],['reduced',settings.reduced?'ON':'OFF'],['quality',settings.quality.toUpperCase()],['grain',settings.grain?'ON':'OFF']])$('[data-opt="'+key+'"]').textContent=({'music':'MUSIC','reduced':'REDUCED FLASHES','quality':'QUALITY','grain':'FILM GRAIN'})[key]+': '+v;root.classList.toggle('motion-reduced',settings.reduced);status.grain=settings.grain?'ON':'OFF'}
 function showOptions(on){
  if(!active||transition||!assetsReady)return;
  inOptions=on;options.hidden=!on;showMenu(!on&&elapsed>=29);
  if(on){refreshOptions();$('[data-opt="music"]').focus({preventScroll:true})}else select(2,true)
 }
 function report(){return ['TITLE V2 P9 — HAUNTING EMBLEM / THREE CUES','Assets '+status.loaded+'/13 image assets (includes still/stencil)','Fire: '+status.fire+(status.frames?' · '+status.frames+' frames · '+status.period+' ms loop':''),'Mask alpha: '+status.maskCheck,'Decoded fire variation: '+status.fireChange,'Fire seam audit: '+status.fireSeams,'Storm: layer attenuation 47 / 46 / 56% · localized density mask','Emblem: '+status.emblem+' · behind letters · soft apparition','Word spacing: '+status.spacing,'Intro: '+(introStarted?'RUNNING':'WAITING')+' · Audio: '+hooks.audioState(),'Canvas '+art.width+'×'+art.height+' · '+status.draws+' frames submitted','Narshe: '+(sceneReady?'READY':sceneError||'LOADING'),'Menu: measured cursor · keyboard / touch / gamepad · responsive portrait','Renderer: Canvas2D · linear-light emission / sRGB display','FPS: '+(status.fps===null?'sampling':status.fps.toFixed(1))+' · CPU submit '+status.cpuMs.toFixed(1)+' ms (peak '+status.peakCpuMs.toFixed(1)+')','Quality: '+settings.quality.toUpperCase()+' / '+Math.round(art.width/W*100)+'%','Prepared fire frames: '+status.fireCacheMiB.toFixed(2)+' MiB','Bloom: '+status.bloom,'Film grain: '+status.grain,'Transition: '+status.transition,'Render errors: '+status.renderErrors,'Continue: no connected save system',...errors].join('\n')}
 function startIntro(){
  if(!assetsReady||introStarted||transition)return;
  introRequested=true;hooks.startIntro(settings.music);
  if(!settings.music){introStarted=true;gate.hidden=true;elapsed=0;last=0}
 }
 function pollIntro(){
  if(introStarted||previewMode)return;
  if(!introRequested)startIntro();
  const a=hooks.audioState();
  if(a==='PLAYING'||a==='OFF'){introStarted=true;gate.hidden=true;elapsed=0;last=0;return}
  gate.hidden=false;gateNote.textContent=a==='BLOCKED'||a==='FAILED'?'Your browser requires a tap to start sound. The full intro will begin from zero.':'Preparing orchestral music…';
 }
 $('.ff-start').onclick=startIntro;
 $('.ff-silent').onclick=()=>{settings.music=false;hooks.settings(settings);startIntro();refreshOptions()};
 function begin(mode){
  if(!active||transition||!sceneReady||!assetsReady||inOptions)return;
  // Lock before any audio or UI hook, including rapid click/key/controller repeats.
  fixedTime=null;transition={time:0,mode};status.transition='STARTED '+mode.toUpperCase();hooks.settings(settings);hooks.unlock();inOptions=false;options.hidden=true;showMenu(false);skip.hidden=true;info.textContent='';cursor.style.visibility='hidden';
  // The narrated film already supplies its own opening transition. On a real
  // menu gesture, hand off synchronously so Safari retains media permission.
  // Keep the original snowy transition for standalone/legacy builds.
  if(window.FFVIPrologue?.available()){
   status.transition='HANDED OFF · '+mode.toUpperCase();active=false;
   root.hidden=true;native.hidden=true;isolate(false);
   cancelAnimationFrame(cursorRAF);cancelAnimationFrame(raf);hooks.enter(mode);return;
  }
 }
 function activate(act){
  if(!active||transition||!assetsReady||elapsed<29)return;
  if(act==='options'){showOptions(true);return}
  if(act==='new'||act==='watch')begin(act)
 }
 nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!transition&&!nav.hidden){select(buttons.indexOf(b),false);activate(b.dataset.act)}});
 buttons.forEach((b,i)=>{b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&!b.disabled&&!transition)select(i,false)});b.addEventListener('focus',()=>{if(!b.disabled&&!transition&&selected!==i)select(i,false)})});
 options.addEventListener('click',e=>{
  if(!active||transition||!inOptions)return;const k=e.target.closest('button')?.dataset.opt;
  if(k==='back'){showOptions(false);return}if(k==='audit'){audit.hidden=!audit.hidden;audit.textContent=report();return}
  if(k==='music')settings.music=!settings.music;if(k==='reduced')settings.reduced=!settings.reduced;if(k==='quality'){settings.quality=settings.quality==='high'?'auto':'high';frameStats.level=frameStats.slow=frameStats.fast=0;frameStats.changed=performance.now();resize()}if(k==='grain')settings.grain=!settings.grain;saveSettings(settings);hooks.settings(settings);refreshOptions()
 });
 skip.onclick=()=>{if(!active||transition||!assetsReady||!introStarted)return;fixedTime=null;elapsed=Math.max(elapsed,32);skip.hidden=true;showMenu(true);select(selected,true)};
 document.addEventListener('keydown',e=>{
  if(!active||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Tab'){
   if(transition){e.preventDefault();return}
   const list=[...root.querySelectorAll('button:not([disabled]),a[href]')].filter(b=>!b.closest('[hidden]')&&b.tabIndex>=0);
   if(list.length){const i=list.indexOf(document.activeElement);if(i<0||(!e.shiftKey&&i===list.length-1)||(e.shiftKey&&i===0)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus({preventScroll:true})}}return
  }
  if(!['Escape','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
  if(e.target.closest?.('a')&&(e.key==='Enter'||e.key===' '))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(transition)return;
  if(e.key==='Escape'){if(!e.repeat){if(inOptions)showOptions(false);else if(elapsed<29)skip.click()}return}
  if(!assetsReady)return;
  if(!introStarted){if(!e.repeat&&(e.key==='Enter'||e.key===' ')){if(e.target===$('.ff-silent'))$('.ff-silent').click();else startIntro()}return}
  if(elapsed<29){if(!e.repeat&&(e.key==='Enter'||e.key===' '))skip.click();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){step(e.key==='ArrowDown'?1:-1);return}
  if(e.repeat)return;
  if(inOptions){const b=document.activeElement;if(optionButtons.includes(b))b.click()}
  else if(!buttons[selected].disabled)activate(buttons[selected].dataset.act);
 },true);
 function gamepad(ms){
  if(!assetsReady||transition)return;const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
  if(!p){gamepadConfirm=gamepadBack=false;return}
  const a=!!p.buttons[0]?.pressed,b=!!p.buttons[1]?.pressed,confirm=a&&!gamepadConfirm,back=b&&!gamepadBack;
  gamepadConfirm=a;gamepadBack=b;
  if(!introStarted){if(confirm)startIntro();return}
  if(elapsed<29){if(confirm)skip.click();return}
  if(back&&inOptions){showOptions(false);return}
  const dir=p.buttons[13]?.pressed||p.axes[1]>.6?1:p.buttons[12]?.pressed||p.axes[1]<-.6?-1:0;
  if(dir&&ms-gamepadLast>200){step(dir);gamepadLast=ms}
  if(confirm){if(inOptions){const el=document.activeElement;if(optionButtons.includes(el))el.click()}else if(!buttons[selected].disabled)activate(buttons[selected].dataset.act)}
 }
 function sampleTitle(raw,cpu,ms){if(!assetsReady||raw<=0||raw>1000)return;frameStats.frames++;frameStats.ms+=raw;frameStats.cpu+=cpu;status.peakCpuMs=Math.max(status.peakCpuMs,cpu);if(frameStats.ms<2000)return;status.fps=frameStats.frames*1000/frameStats.ms;status.cpuMs=frameStats.cpu/frameStats.frames;frameStats.frames=frameStats.ms=frameStats.cpu=0;if(settings.quality==='auto'&&!transition){const old=frameStats.level;adaptiveStep(frameStats,status.fps,ms);if(old!==frameStats.level)resize()}}
 function render(ms){
  if(!active)return;const raw=last?Math.max(0,ms-last):0,dt=Math.min(.1,raw/1000),began=performance.now();last=ms;
  if(document.hidden){last=0;frameStats.frames=frameStats.ms=frameStats.cpu=0;raf=requestAnimationFrame(render);return}
  if(assetsReady){pollIntro();if(introStarted)elapsed=fixedTime===null?elapsed+dt:fixedTime;}
  if(transition)transition.time+=dt;
  const t=elapsed,tr=transition?transitionAt(transition.time):null,fade=tr?tr.logo:0,black=tr?tr.black:0;
  try{
  ctx.setTransform(art.width/W,0,0,art.height/H,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#05070f';ctx.fillRect(0,0,W,H);
  const l=flash(t);stormLayer('bg',t,l);stormLayer('mid',t,l);lightning(l);stormLayer('fore',t,l);
  if(tr){const z=1+.025*ease(.9,3.1,transition.time);img('mountain',W*(1-z)/2,H*(1-z)/2,W*z,H*z,tr.mountain);status.transition='MOUNTAIN / FADE '+Math.round(100*cl(transition.time/4.2))+'%'}
  // Vignette confines atmospheric light, preserving title contrast.
  if(!vignette){vignette=ctx.createRadialGradient(W/2,H*.46,100,W/2,H*.5,735);vignette.addColorStop(0,'rgba(0,0,0,.16)');vignette.addColorStop(1,'rgba(0,0,0,.58)')}ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);drawGrain(t);
  if(assetsReady){fireFrame(t);drawLogo(t,fade);drift('fog',t,105,.095,1.4,65,tr?tr.mist:.055)}
  if(t<3){ctx.fillStyle='rgba(0,0,0,'+(1-ease(0,3,t))+')';ctx.fillRect(0,0,W,H)}
  if(black){ctx.fillStyle='rgba(0,0,0,'+black+')';ctx.fillRect(0,0,W,H)}
  if(transition&&transition.time>=4.2){const mode=transition.mode;status.transition='HANDED OFF · '+mode.toUpperCase();active=false;root.hidden=true;native.hidden=true;isolate(false);cancelAnimationFrame(cursorRAF);cancelAnimationFrame(raf);hooks.enter(mode);return}
  if(!transition){const disabled=!sceneReady||!assetsReady;if(buttons[0].disabled!==disabled||buttons[3].disabled!==disabled){buttons[0].disabled=buttons[3].disabled=disabled;if(buttons[selected].disabled)select(selected,false);else queueCursor()}showMenu(assetsReady&&t>=29&&!inOptions);skip.hidden=t>=29||!assetsReady||!introStarted;info.textContent=!assetsReady?'Preparing title assets…':sceneError?'Narshe unavailable — '+sceneError:!sceneReady?'Preparing Narshe…':status.fire==='STILL FALLBACK'?'Fire animation unavailable — still preview':!images.mask?'Title lettering mask unavailable':'';gamepad(ms)}
  status.draws++;status.firstDraw=true;sampleTitle(raw,performance.now()-began,ms);if(!audit.hidden&&inOptions&&status.draws%30===0)audit.textContent=report();
  }catch(e){status.renderErrors++;const msg='Title render: '+e.message;if(!errors.includes(msg))errors.push(msg);if(status.renderErrors>=3){fireGlow=null;boltGlows={};settings.grain=false;status.bloom='DISABLED AFTER RENDER ERROR';status.grain='OFF';if(status.renderErrors>=6){active=false;root.hidden=true;isolate(false);console.error(msg);return}}}raf=requestAnimationFrame(render)
 }
 function open(){active=true;root.hidden=false;isolate(true);introStarted=true;previewMode=true;gate.hidden=true;hooks.startIntro(settings.music);elapsed=32;fixedTime=null;transition=null;status.transition='IDLE';last=0;frameStats.frames=frameStats.ms=frameStats.cpu=0;inOptions=false;options.hidden=true;gamepadConfirm=gamepadBack=true;showMenu(true);select(0,false);cancelAnimationFrame(raf);resize();raf=requestAnimationFrame(render)}
 isolate(true);refreshOptions();resize();window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(queueCursor).observe(nav);document.fonts?.ready.then(queueCursor);hooks.settings(settings);raf=requestAnimationFrame(render);
 (async()=>{
  await Promise.all(Object.entries(ASSETS).filter(([k])=>k!=='fire').map(async([k,a])=>{try{const im=await loadImage(a.url);if(im.naturalWidth!==a.width||im.naturalHeight!==a.height)errors.push(a.name+': unexpected dimensions');images[k]=im;status.loaded++}catch(e){errors.push(a.name+': load failed')}}));
  // Depth-specific resampling is confined to atmospheric layers.
  for(const [k,q] of [['bg',.48],['mid',.82]])if(images[k]){const im=images[k],c=makeCanvas(Math.round(im.width*q),Math.round(im.height*q)),a=c.getContext('2d');a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';a.drawImage(im,0,0,c.width,c.height);images[k]=c;}
  try{initGrain();for(const k of ['boltA','boltB'])if(images[k]){const im=images[k],g=makeGlow(Math.min(820,im.width),Math.min(410,im.height),'bolt');updateGlow(g,im);boltGlows[k]=g}status.bloom='THRESHOLD / LOCAL'}catch(e){errors.push('Optional bloom preparation: '+e.message);boltGlows={};status.bloom='PARTIAL FALLBACK'}
  if(images.mask){
   const sourceCanvas=makeCanvas(BASE_MASK_W,MASK_H),sm=sourceCanvas.getContext('2d',{willReadFrequently:true});
   sm.drawImage(images.mask,64,68,1920,375,0,0,BASE_MASK_W,MASK_H);
   maskCanvas=makeCanvas(MASK_W,MASK_H);const m=maskCanvas.getContext('2d',{willReadFrequently:true});
   logoCanvas=makeCanvas(MASK_W,MASK_H);logoCtx=logoCanvas.getContext('2d');
   try{fireGlow=makeGlow(MASK_W,MASK_H,'fire')}catch(e){errors.push('Fire glow: '+e.message)}
   try{const source=sm.getImageData(0,0,BASE_MASK_W,MASK_H),expanded=m.createImageData(MASK_W,MASK_H),spacing=expandWordGap(source.data,expanded.data,BASE_MASK_W,MASK_H);
    if(spacing){m.putImageData(expanded,0,0);status.spacing=spacing.before+' → '+spacing.after+' px · restored central gap · no glyph scaling'}
    else{m.drawImage(sourceCanvas,WORD_GAP_EXTRA/2,0);status.spacing='Original gap retained · no glyph scaling'}
    const p=m.getImageData(0,0,MASK_W,MASK_H).data;let clear=0,opaque=0;for(let i=3;i<p.length;i+=4){if(p[i]===0)clear++;if(p[i]>=250)opaque++}
    logoBounds=alphaBounds(p,MASK_W,MASK_H,0)||logoBounds;status.maskCheck=clear&&opaque?'PASS · '+Math.round(clear/(p.length/4)*100)+'% transparent':'FAIL · missing alpha range';
   }catch(e){m.drawImage(sourceCanvas,WORD_GAP_EXTRA/2,0);logoBounds={x:WORD_GAP_EXTRA/2,y:0,w:BASE_MASK_W,h:MASK_H};status.maskCheck='READBACK UNAVAILABLE'}
  }
  try{initEmblem()}catch(e){status.emblem='FAIL · '+e.message;errors.push('Emblem preparation: '+e.message)}
  if(images.cursor){try{cursorCanvas=makeCanvas(128,128);const c=cursorCanvas.getContext('2d');c.drawImage(images.cursor,330,449,578,381,6,25,116,77);root.style.setProperty('--ff-cursor','url("'+cursorCanvas.toDataURL()+'")')}catch(e){errors.push('Cursor preprocessing: '+e.message)}}
  if(images.light){try{const c=makeCanvas(images.light.width,images.light.height),m=c.getContext('2d',{willReadFrequently:true});m.drawImage(images.light,0,0);const a=m.getImageData(0,0,c.width,c.height);for(let i=0;i<a.data.length;i+=4){const lum=(.2126*a.data[i]+.7152*a.data[i+1]+.0722*a.data[i+2])/255;a.data[i]=211;a.data[i+1]=169;a.data[i+2]=240;a.data[i+3]=Math.round(a.data[i+3]*lum)}m.putImageData(a,0,0);images.light=c}catch(e){errors.push('Light mask preprocessing: '+e.message)}}
  try{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),18000);let bytes;try{const res=await fetch(ASSETS.fire.url,{mode:'cors',signal:controller.signal});if(!res.ok)throw Error('GIF HTTP '+res.status);bytes=await res.arrayBuffer()}finally{clearTimeout(timeout)}
   gif=decodeGif(bytes);status.frames=gif.frames.length;status.period=gif.total;status.fire='DECODED GIF';if(gif.frames.length!==25||gif.total!==1000||gif.w!==480||gif.h!==360)errors.push('GIF differs from Commons metadata: inspect source');initFireMaterial(gif.w,gif.h);let changed=false;for(let j=1;j<gif.frames.length&&!changed;j++){const a=gif.frames[0].pixels,b=gif.frames[j].pixels;for(let i=0;i<a.length;i++){if(a[i]!==b[i]){changed=true;break}}}status.fireChange=changed?'PASS · distinct decoded frames':'FAIL · all frames identical';
   let maxEdge=0,cacheBytes=0;for(const f of gif.frames){prepareFireTile(f.pixels,gif.w,gif.h,firePixels.data,fireTile);f.tile=firePixels.data.slice();cacheBytes+=f.tile.byteLength;for(let y=0;y<fireTile.h;y++)for(let c=0;c<3;c++)maxEdge=Math.max(maxEdge,Math.abs(firePixels.data[(y*fireTile.period)*4+c]-firePixels.data[(y*fireTile.period+fireTile.period-1)*4+c]));}for(const f of gif.frames)delete f.pixels;status.fireCacheMiB=cacheBytes/1048576;status.fireSeams='ALL '+gif.frames.length+' FRAMES · 4px crop · overlap '+fireTile.overlap+'px · max adjacent boundary delta '+maxEdge;frameNo=-1;
  }catch(e){
   errors.push('GIF decoder: '+e.message);
   try{await loadImage(ASSETS.fire.url);if(!images.mask)throw Error('Missing title mask');if(!(CSS.supports('mask-image','url("x")')||CSS.supports('-webkit-mask-image','url("x")')))throw Error('No CSS mask support');const n=$('.ff-native-mask'),ln=$('.ff-native-line');nativePanel(n,maskCanvas.toDataURL(),logoLayout);nativePanel(ln,null,lineLayout(),true);status.fire='NATIVE GIF';gif=null;fireGlow=null;status.bloom='LIGHTNING ONLY / NATIVE FIRE';status.fireSeams='CSS cropped fallback · not pixel audited'}catch(e2){status.fire='STILL FALLBACK';gif=null;errors.push('Native GIF: '+e2.message);if(images.still){try{const im=images.still,c=makeCanvas(im.width,im.height),m=c.getContext('2d',{willReadFrequently:true});m.drawImage(im,0,0);initFireMaterial(im.width,im.height);updateFireMaterial(m.getImageData(0,0,im.width,im.height).data,im.width,im.height);status.fireSeams='Still fallback cropped and blended'}catch(e3){errors.push('Still preprocessing: '+e3.message)}}}
  }
  if(!images.mask)errors.push('Letter mask unavailable — no substituted logo');
  if(errors.length)console.warn('Title asset diagnostics',errors);
  assetsReady=true;last=0;status.firstDraw=false;
  const params=new URLSearchParams(location.search);previewMode=params.get('title')==='menu'||params.has('titleframe')||params.get('titleaudit')==='1';if(previewMode){introStarted=true;gate.hidden=true}if(params.get('title')==='menu')elapsed=32;if(params.has('titleframe')){const t=Number(params.get('titleframe'));if(Number.isFinite(t)&&t>=0){fixedTime=cl(t,0,120);elapsed=fixedTime}}if(params.get('titleaudit')==='1'){fixedTime=null;elapsed=32;showOptions(true);audit.hidden=false;audit.textContent=report();}
 })().catch(e=>{errors.push('Title startup: '+e.message);assetsReady=true;elapsed=32;info.textContent='Title assets incomplete'});
 return {open,get active(){return active},setReady(){sceneReady=true;sceneError=''},setError(e){sceneError=String(e)},status:()=>({...status,errors:[...errors]})};
}
window.NarsheTitle={mount,decodeGif,frameIndex,fireSpec,prepareFireTile,alphaBounds,logoLayout,stormProfiles,stormEvent,stormPose,emblemColor,emblemLayout,nextEnabled,menuCursorPosition,emissionMask,blurEmission,adaptiveStep,transitionAt,mythicPhase,emblemReveal,expandWordGap,assets:ASSETS};
})();
