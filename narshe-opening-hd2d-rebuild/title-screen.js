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
const logoScale=.85,logoLayout={x:640-480*logoScale,y:279-94*logoScale,w:960*logoScale,h:188*logoScale};
// Pass 3: proportions measured relative to the wordmark, not to the old 4:3 screen.
// The emblem's visual (alpha) bounds, not its padded source canvas, drive placement.
function emblemLayout(bounds,aspect){
 const left=logoLayout.x+bounds.x*logoScale,w=logoLayout.w*bounds.w/960;
 const bottom=logoLayout.y+(bounds.y+bounds.h)*logoScale+1.0;
 const ew=w*.43,eh=ew/aspect;
 return{x:left+w*.455-ew/2,y:bottom-eh,w:ew,h:eh};
}
function emblemColor(lum,x,y,kind){
 const v=cl(lum/255),detail=.20+.80*Math.pow(v,.86);
 // Reference: subdued burgundy at crown and base, concentrated scarlet across
 // the upper armor, with a slight diagonal bias. Preserve ink density.
 const band=Math.exp(-Math.pow((y-(.49+.055*(x-.5)))/.175,2));
 const edge=ease(.02,.24,y)*(1-ease(.80,.99,y));
 if(kind===0){const silver=39+216*Math.pow(v,.86);return [silver,silver*.985,silver*.98]}
 const warm=kind===2?1:0;
 const r=(53+151*band+15*edge+warm*(13+30*band))*detail;
 const g=(8+22*band+3*edge+warm*(3+14*band))*detail;
 const b=(28-9*band+warm*1)*detail;
 return [r,g,b];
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
function getSettings(){let p={};try{p=JSON.parse(localStorage.getItem('ff6TitleSettingsV1')||'{}')}catch(e){}return{music:p.music!==false,reduced:typeof p.reduced==='boolean'?p.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,quality:p.quality==='auto'?'auto':'high'}}
function mount(hooks){
 const settings=getSettings(), root=document.createElement('section');root.id='ff6-title';root.setAttribute('aria-label','Final Fantasy VI title screen');
 root.innerHTML='<div class="ff-stage"><canvas class="ff-art" aria-hidden="true"></canvas><div class="ff-native" hidden><div class="ff-native-mask"></div><div class="ff-native-line"></div></div><nav class="ff-menu" aria-label="Main menu" hidden><button data-act="new">NEW GAME</button><button data-act="continue" disabled title="No save system connected">CONTINUE</button><button data-act="options">OPTIONS</button><button data-act="watch">WATCH OPENING</button></nav><div class="ff-options" hidden><h2>OPTIONS</h2><button data-opt="music"></button><button data-opt="reduced"></button><button data-opt="quality"></button><button data-opt="audit">ASSET / RENDER STATUS</button><button data-opt="back">BACK</button><pre class="ff-audit" hidden></pre></div><div class="ff-info" role="status">Preparing the storm…</div><button class="ff-skip">SKIP REVEAL ›</button><div class="ff-credit">UNOFFICIAL FAN PROJECT · <a href="https://commons.wikimedia.org/wiki/File:Animated_fire_by_nevit.gif" target="_blank" rel="noopener">Fire: Nevit</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a> (masked / cropped)</div></div>';
 const style=document.createElement('style');style.textContent='#ff6-title{position:fixed;inset:0;background:#05070f;z-index:70;display:grid;place-items:center;font-family:Georgia,serif;color:#f2dfc2}#ff6-title[hidden],#ff6-title [hidden]{display:none!important}#ff6-title .ff-stage{position:relative;width:min(100vw,177.778vh);height:min(56.25vw,100vh);overflow:hidden;isolation:isolate;background:#05070f}#ff6-title .ff-art{position:absolute;inset:0;width:100%;height:100%}#ff6-title .ff-native{position:absolute;inset:0;pointer-events:none;z-index:1}#ff6-title .ff-native-mask{position:absolute;left:10%;top:20.96%;width:80%;height:35.63%;background-repeat:repeat-x;background-size:auto 100%;mask-size:100% 100%;-webkit-mask-size:100% 100%;mask-repeat:no-repeat;-webkit-mask-repeat:no-repeat}#ff6-title .ff-native-line{position:absolute;left:14.8%;top:51.9%;width:70.4%;height:.65%;background-size:auto 1800%;background-position:center 78%;transform-origin:center}#ff6-title .ff-menu{position:absolute;z-index:2;left:50%;top:57%;transform:translateX(-50%);width:48%;display:flex;flex-direction:column;align-items:center;gap:0;max-height:38%;}#ff6-title button{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:0;padding:0;box-shadow:none;border-radius:0}#ff6-title .ff-menu button{position:relative;letter-spacing:.19em;font-size:clamp(11px,2.05vmin,23px);line-height:1.65;width:100%;white-space:nowrap;text-align:center;text-shadow:0 2px 5px #000}#ff6-title .ff-menu button:disabled{opacity:.36;cursor:default}#ff6-title .ff-menu button.selected{color:#fff1d5}#ff6-title .ff-menu button.selected:before{content:"";position:absolute;left:9%;top:50%;width:clamp(12px,2.2vmin,27px);height:clamp(12px,2.2vmin,27px);background:var(--ff-cursor) center/contain no-repeat;transform:translateY(-50%);animation:ffpulse 1.8s ease-in-out infinite}#ff6-title button:focus-visible,#ff6-title a:focus-visible{outline:1px solid #e4cba4;outline-offset:3px}@keyframes ffpulse{50%{opacity:.6;transform:translate(3px,-50%)}}#ff6-title .ff-options{z-index:3;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88%,520px);max-height:90%;overflow:auto;background:#090e1aef;padding:clamp(8px,2vmin,24px);border:1px solid #68546a;text-align:center;font-size:clamp(10px,2vmin,20px)}#ff6-title .ff-options h2{font-size:1em;letter-spacing:.2em;margin:0 0 .5em}#ff6-title .ff-options button{display:block;width:100%;padding:.3em;letter-spacing:.08em}#ff6-title .ff-audit{font:10px/1.4 system-ui;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}#ff6-title .ff-skip,#ff6-title .ff-info,#ff6-title .ff-credit{position:absolute;z-index:4;font:clamp(7px,1.2vmin,12px) system-ui;letter-spacing:.06em;text-shadow:0 1px 4px #000}#ff6-title .ff-skip{right:3%;bottom:5%;padding:8px}#ff6-title .ff-info{left:3%;bottom:5%;max-width:48%;color:#c6c9d7}#ff6-title .ff-credit{bottom:1.4%;left:50%;transform:translateX(-50%);white-space:nowrap;color:#9095a6}#ff6-title a{color:inherit;text-decoration:none;border:0;background:none;padding:0;min-height:0}#ff6-title .ff-credit a{text-decoration:underline}';
 document.head.appendChild(style);document.body.appendChild(root);root.style.setProperty('--ff-cursor','url("'+ASSETS.cursor.url+'")');
 const $=s=>root.querySelector(s),art=$('.ff-art'),ctx=art.getContext('2d',{alpha:false}),nav=$('.ff-menu'),options=$('.ff-options'),info=$('.ff-info'),skip=$('.ff-skip'),audit=$('.ff-audit'),native=$('.ff-native');
 const buttons=[...nav.querySelectorAll('button')],images={},errors=[],status={loaded:0,fire:'LOADING',frames:0,period:0,draws:0,firstDraw:false,maskCheck:'PENDING',fireChange:'PENDING',fireSeams:'PENDING',emblem:'PENDING'};let gif=null,fireCanvas=null,fireCtx=null,fireTile=null,firePixels=null,fireStrip=null,fireStripCtx=null,frameNo=-1,maskCanvas=null,logoBounds={x:0,y:0,w:960,h:188},logoCanvas=null,logoCtx=null,emblemCanvas=null,emblemCtx=null,emblemMaterial=null,cursorCanvas=null,selected=0,active=true,transition=null,elapsed=0,last=0,raf=0,assetsReady=false,sceneReady=false,sceneError='',inOptions=false,gamepadLast=0,gamepadConfirm=false,shown=false;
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
 const resize=()=>{const q=settings.quality==='auto'?Math.min(1,Math.max(.6,root.clientWidth/1280)):1;const w=Math.round(W*q),h=Math.round(H*q);if(art.width!==w||art.height!==h){art.width=w;art.height=h;ctx.setTransform(w/W,0,0,h/H,0,0)}};
 function img(k,x,y,w,h,a=1,mode='source-over'){let im=images[k];if(!im||a<=0)return;ctx.save();ctx.globalAlpha=cl(a);ctx.globalCompositeOperation=mode;ctx.drawImage(im,x,y,w,h);ctx.restore()}
 function drift(k,t,amp,speed,zoom,y,alpha){let im=images[k];if(!im)return;const ww=W*zoom,hh=ww*im.height/im.width,dx=Math.sin(t*speed)*amp,dy=Math.sin(t*speed*.77+1)*amp*.09;img(k,(W-ww)/2+dx,(H-hh)/2+y+dy,ww,hh,alpha)}
 // Bounded movement: no wrap/reset boundaries. Lightning events share the same deterministic clock.
 function flash(t){return stormEvent(t,settings.reduced)}
 function lightning(l){if(!l||l.energy<=0||settings.reduced||l.type===2)return;
  const k=l.type===0?'boltA':'boltB',w=l.type===0?820:245,h=l.type===0?410:367;
  ctx.save();ctx.translate(l.x,l.y);ctx.rotate((l.seed-.5)*.25);
  img(k,-w/2,-h*.38,w,h,l.energy*.54,'lighter');ctx.restore()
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
 function fireFrame(t){if(!gif)return false;const i=frameIndex(gif,t*1000);if(i!==frameNo){updateFireMaterial(gif.frames[i].pixels,gif.w,gif.h);frameNo=i}return true}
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
  const palettes=[0,1,2].map(()=>{const canvas=makeCanvas(w,h),cx=canvas.getContext('2d');return {canvas,cx,pixels:cx.createImageData(w,h)}});
  let transparent=0,solid=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,j=((y+b.y)*src.width+x+b.x)*4,a=data.data[j+3],lum=.2126*data.data[j]+.7152*data.data[j+1]+.0722*data.data[j+2];
   // Suppress isolated low-alpha matte specks; retain soft antialiased linework.
   const ma=Math.round(a*ease(4,14,a));mask.data[i]=mask.data[i+1]=mask.data[i+2]=255;mask.data[i+3]=ma;
   if(ma===0)transparent++;if(ma>=250)solid++;
   for(let k=0;k<3;k++){const p=palettes[k].pixels.data,rgb=emblemColor(lum,x/Math.max(1,w-1),y/Math.max(1,h-1),k);p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2];p[i+3]=255}
  }
  if(!transparent||!solid)throw Error('Emblem alpha is not usable');
  ac.putImageData(mask,0,0);for(const p of palettes)p.cx.putImageData(p.pixels,0,0);
  emblemCanvas=makeCanvas(w,h);emblemCtx=emblemCanvas.getContext('2d');
  emblemMaterial={alpha,palettes:palettes.map(p=>p.canvas),layout:emblemLayout(logoBounds,w/h)};
  status.emblem='PASS · '+w+'×'+h+' alpha-cropped · luminance palettes · 43% wordmark width';
 }
 function emblemFire(t){
  // Sample the actual graded GIF material, not a random flicker or new fire.
  if(!gif||!firePixels)return .36;
  fireFrame(t);const {period,h}=fireTile,p=firePixels.data;let sum=0;
  for(const u of [.18,.36,.54,.72,.89]){const i=(Math.floor(h*.57)*period+Math.floor((period-1)*u))*4;sum+=p[i+1]/255}
  return cl(sum/5);
 }
 function drawEmblem(t,op,useNative){
  if(!emblemMaterial||t<=23){if(emblemCanvas?.parentNode===native)emblemCanvas.hidden=true;return}
  const M=emblemMaterial,L=M.layout,w=emblemCanvas.width,h=emblemCanvas.height,c=emblemCtx;
  const a=ease(23,26,t)*op,p=ease(25.7,29,t),fire=emblemFire(t),l=flash(t);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(M.palettes[1],0,0);
  // Fire raises the scarlet center gently while crown and base remain burgundy.
  c.globalAlpha=p*(.17+.28*fire);c.drawImage(M.palettes[2],0,0);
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
  c.globalCompositeOperation='destination-in';c.drawImage(M.alpha,0,0);c.globalCompositeOperation='source-over';
  if(useNative){
   if(emblemCanvas.parentNode!==native){native.appendChild(emblemCanvas);Object.assign(emblemCanvas.style,{position:'absolute',left:L.x/W*100+'%',top:L.y/H*100+'%',width:L.w/W*100+'%',height:L.h/H*100+'%',pointerEvents:'none'})}
   emblemCanvas.hidden=false;emblemCanvas.style.opacity=a;
  }else{
   ctx.save();ctx.globalAlpha=a;
   if(p<.45){ctx.shadowColor='rgba(237,214,222,.45)';ctx.shadowBlur=4*(1-p)*ease(23,25,t)}
   ctx.drawImage(emblemCanvas,L.x,L.y,L.w,L.h);ctx.restore();
  }
 }
 function drawLogo(t,fade){
  const reveal=ease(18,23,t),line=ease(15,18,t),op=1-fade;if(!maskCanvas||op<=0){native.hidden=true;return}
  const L=logoLayout,U=lineLayout(),useNative=status.fire==='NATIVE GIF';
  if(useNative){native.hidden=false;const n=$('.ff-native-mask'),ln=$('.ff-native-line');n.style.opacity=op;n.style.clipPath='inset('+((1-reveal)*100)+'% 0 0 0)';ln.style.transform='scaleX('+line+')';ln.style.opacity=op}
  else{
   if(line>0){ctx.save();ctx.globalAlpha=op;const ww=U.w*line;ctx.beginPath();ctx.rect(U.x+(U.w-ww)/2,U.y,ww,U.h);ctx.clip();paintFire(ctx,U.x,U.y,U.w,U.h,t,true);ctx.restore()}
   if(reveal>0&&fireStrip){fireFrame(t);logoCtx.clearRect(0,0,960,188);paintFire(logoCtx,0,0,960,188,t);logoCtx.globalCompositeOperation='destination-in';logoCtx.drawImage(maskCanvas,0,0,960,188);logoCtx.globalCompositeOperation='source-over';
    ctx.save();ctx.globalAlpha=op;ctx.beginPath();ctx.rect(L.x,L.y+L.h*(1-reveal),L.w,L.h*reveal);ctx.clip();ctx.drawImage(logoCanvas,L.x,L.y,L.w,L.h);ctx.restore()}
  }
  drawEmblem(t,op,useNative);
 }
 function showMenu(on){if(nav.hidden===!on)return;nav.hidden=!on;if(on)select(selected,false)}
 function select(index,focus){selected=index;buttons.forEach((b,i)=>b.classList.toggle('selected',i===index));if(focus&&!buttons[index].disabled)buttons[index].focus({preventScroll:true})}
 function step(dir){let i=selected;do{i=mod(i+dir,buttons.length)}while(buttons[i].disabled);select(i,true)}
 function refreshOptions(){for(const [key,v] of [['music',settings.music?'ON':'OFF'],['reduced',settings.reduced?'ON':'OFF'],['quality',settings.quality.toUpperCase()]])$('[data-opt="'+key+'"]').textContent=({'music':'MUSIC','reduced':'REDUCED FLASHES','quality':'QUALITY'})[key]+': '+v}
 function showOptions(on){inOptions=on;options.hidden=!on;showMenu(!on&&elapsed>=29);if(on){refreshOptions();$('[data-opt="music"]').focus({preventScroll:true})}else select(2,true)}
 function report(){return ['TITLE V2 P3 — CRIMSON EMBLEM','Assets '+status.loaded+'/13 image assets (includes still/stencil)','Fire: '+status.fire+(status.frames?' · '+status.frames+' frames · '+status.period+' ms loop':''),'Mask alpha: '+status.maskCheck,'Decoded fire variation: '+status.fireChange,'Fire seam audit: '+status.fireSeams,'Storm: layer attenuation 47 / 46 / 56% · localized density mask','Emblem: '+status.emblem,'Canvas '+art.width+'×'+art.height+' · '+status.draws+' frames submitted','Narshe: '+(sceneReady?'READY':sceneError||'LOADING'),'Continue: no connected save system',...errors].join('\n')}
 function begin(mode){if(transition||!sceneReady||!assetsReady)return;hooks.settings(settings);hooks.unlock();inOptions=false;options.hidden=true;nav.hidden=true;skip.hidden=true;transition={time:0,mode};info.textContent='';}
 function activate(act){if(act==='options'){showOptions(true);return}if(act==='new'||act==='watch')begin(act)}
 nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)activate(b.dataset.act)});
 buttons.forEach((b,i)=>{b.addEventListener('pointerenter',()=>{if(!b.disabled)select(i,false)});b.addEventListener('focus',()=>{if(!b.disabled)select(i,false)})});
 options.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.opt;if(k==='back'){showOptions(false);return}if(k==='audit'){audit.hidden=!audit.hidden;audit.textContent=report();return}if(k==='music')settings.music=!settings.music;if(k==='reduced')settings.reduced=!settings.reduced;if(k==='quality'){settings.quality=settings.quality==='high'?'auto':'high';resize()}saveSettings(settings);hooks.settings(settings);refreshOptions()});
 skip.onclick=()=>{elapsed=Math.max(elapsed,32);skip.hidden=true;showMenu(true)};
 document.addEventListener('keydown',e=>{if(!active||transition||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='Escape'){if(inOptions)showOptions(false);else skip.click();e.preventDefault();return}if(inOptions||elapsed<29){if(!inOptions&&e.key==='Enter'){skip.click();e.preventDefault()}return}if(e.key==='ArrowDown'||e.key==='ArrowUp'){step(e.key==='ArrowDown'?1:-1);e.preventDefault()}else if(e.key==='Enter'&&!e.target.closest('button,a')){activate(buttons[selected].dataset.act);e.preventDefault()}});
 function gamepad(ms){if(inOptions||elapsed<29||transition)return;const p=navigator.getGamepads?.()[0];if(!p)return;const dir=p.buttons[13]?.pressed||p.axes[1]>.6?1:p.buttons[12]?.pressed||p.axes[1]<-.6?-1:0;if(dir&&ms-gamepadLast>200){step(dir);gamepadLast=ms}const a=!!p.buttons[0]?.pressed;if(a&&!gamepadConfirm)activate(buttons[selected].dataset.act);gamepadConfirm=a}
 function render(ms){
  if(!active)return;const dt=last?Math.min(.1,(ms-last)/1000):0;last=ms;if(document.hidden){last=0;raf=requestAnimationFrame(render);return}
  if(assetsReady)elapsed+=dt;
  if(transition)transition.time+=dt;
  const t=elapsed,fade=transition?ease(0,1.6,transition.time):0,black=transition?ease(2.9,4.2,transition.time):0;
  ctx.setTransform(art.width/W,0,0,art.height/H,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#05070f';ctx.fillRect(0,0,W,H);
  const l=flash(t);stormLayer('bg',t,l);stormLayer('mid',t,l);lightning(l);stormLayer('fore',t,l);
  if(transition)img('mountain',0,0,W,H,ease(1.0,2.8,transition.time));
  // Vignette confines atmospheric light, preserving title contrast.
  const vg=ctx.createRadialGradient(W/2,H*.46,100,W/2,H*.5,735);vg.addColorStop(0,'rgba(0,0,0,.16)');vg.addColorStop(1,'rgba(0,0,0,.58)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(assetsReady){fireFrame(t);drawLogo(t,fade);drift('fog',t,105,.095,1.4,65,transition?.15+.28*fade:.055)}
  if(t<3){ctx.fillStyle='rgba(0,0,0,'+(1-ease(0,3,t))+')';ctx.fillRect(0,0,W,H)}
  if(black){ctx.fillStyle='rgba(0,0,0,'+black+')';ctx.fillRect(0,0,W,H)}
  if(transition&&transition.time>=4.2){const mode=transition.mode;active=false;root.hidden=true;native.hidden=true;cancelAnimationFrame(raf);hooks.enter(mode);return}
  if(!transition){showMenu(assetsReady&&t>=29&&!inOptions);skip.hidden=t>=29||!assetsReady;info.textContent=!assetsReady?'Preparing title assets…':sceneError?'Narshe unavailable — '+sceneError:!sceneReady?'Preparing Narshe…':status.fire==='STILL FALLBACK'?'Fire animation unavailable — still preview':!images.mask?'Title lettering mask unavailable':'';buttons[0].disabled=buttons[3].disabled=!sceneReady||!assetsReady;gamepad(ms)}
  status.draws++;status.firstDraw=true;if(!audit.hidden&&inOptions&&status.draws%30===0)audit.textContent=report();raf=requestAnimationFrame(render)
 }
 function open(){active=true;root.hidden=false;elapsed=32;transition=null;last=0;inOptions=false;options.hidden=true;showMenu(true);cancelAnimationFrame(raf);resize();raf=requestAnimationFrame(render)}
 resize();window.addEventListener('resize',resize);hooks.settings(settings);raf=requestAnimationFrame(render);
 (async()=>{
  await Promise.all(Object.entries(ASSETS).filter(([k])=>k!=='fire').map(async([k,a])=>{try{const im=await loadImage(a.url);if(im.naturalWidth!==a.width||im.naturalHeight!==a.height)errors.push(a.name+': unexpected dimensions');images[k]=im;status.loaded++}catch(e){errors.push(a.name+': load failed')}}));
  if(images.bg){const im=images.bg,c=makeCanvas(Math.round(im.width*.65),Math.round(im.height*.65)),a=c.getContext('2d');a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';a.drawImage(im,0,0,c.width,c.height);images.bg=c;}
  if(images.mask){maskCanvas=makeCanvas(960,188);const m=maskCanvas.getContext('2d',{willReadFrequently:true});m.drawImage(images.mask,64,68,1920,375,0,0,960,188);logoCanvas=makeCanvas(960,188);logoCtx=logoCanvas.getContext('2d');try{const p=m.getImageData(0,0,960,188).data;let clear=0,opaque=0;for(let i=3;i<p.length;i+=4){if(p[i]===0)clear++;if(p[i]>=250)opaque++}logoBounds=alphaBounds(p,960,188,0)||logoBounds;status.maskCheck=clear&&opaque?'PASS · '+Math.round(clear/(p.length/4)*100)+'% transparent':'FAIL · missing alpha range'}catch(e){status.maskCheck='READBACK UNAVAILABLE'}}
  try{initEmblem()}catch(e){status.emblem='FAIL · '+e.message;errors.push('Emblem preparation: '+e.message)}
  if(images.cursor){try{cursorCanvas=makeCanvas(128,128);const c=cursorCanvas.getContext('2d');c.drawImage(images.cursor,330,449,578,381,6,25,116,77);root.style.setProperty('--ff-cursor','url("'+cursorCanvas.toDataURL()+'")')}catch(e){errors.push('Cursor preprocessing: '+e.message)}}
  if(images.light){try{const c=makeCanvas(images.light.width,images.light.height),m=c.getContext('2d',{willReadFrequently:true});m.drawImage(images.light,0,0);const a=m.getImageData(0,0,c.width,c.height);for(let i=0;i<a.data.length;i+=4){const lum=(.2126*a.data[i]+.7152*a.data[i+1]+.0722*a.data[i+2])/255;a.data[i]=211;a.data[i+1]=169;a.data[i+2]=240;a.data[i+3]=Math.round(a.data[i+3]*lum)}m.putImageData(a,0,0);images.light=c}catch(e){errors.push('Light mask preprocessing: '+e.message)}}
  try{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),18000);let bytes;try{const res=await fetch(ASSETS.fire.url,{mode:'cors',signal:controller.signal});if(!res.ok)throw Error('GIF HTTP '+res.status);bytes=await res.arrayBuffer()}finally{clearTimeout(timeout)}
   gif=decodeGif(bytes);status.frames=gif.frames.length;status.period=gif.total;status.fire='DECODED GIF';if(gif.frames.length!==25||gif.total!==1000||gif.w!==480||gif.h!==360)errors.push('GIF differs from Commons metadata: inspect source');initFireMaterial(gif.w,gif.h);let changed=false;for(let j=1;j<gif.frames.length&&!changed;j++){const a=gif.frames[0].pixels,b=gif.frames[j].pixels;for(let i=0;i<a.length;i++){if(a[i]!==b[i]){changed=true;break}}}status.fireChange=changed?'PASS · distinct decoded frames':'FAIL · all frames identical';
   let maxEdge=0;for(const f of gif.frames){prepareFireTile(f.pixels,gif.w,gif.h,firePixels.data,fireTile);for(let y=0;y<fireTile.h;y++)for(let c=0;c<3;c++)maxEdge=Math.max(maxEdge,Math.abs(firePixels.data[(y*fireTile.period)*4+c]-firePixels.data[(y*fireTile.period+fireTile.period-1)*4+c]));}status.fireSeams='ALL '+gif.frames.length+' FRAMES · 4px crop · overlap '+fireTile.overlap+'px · max adjacent boundary delta '+maxEdge;frameNo=-1;
  }catch(e){
   errors.push('GIF decoder: '+e.message);
   try{await loadImage(ASSETS.fire.url);if(!images.mask)throw Error('Missing title mask');if(!(CSS.supports('mask-image','url("x")')||CSS.supports('-webkit-mask-image','url("x")')))throw Error('No CSS mask support');const n=$('.ff-native-mask'),ln=$('.ff-native-line');nativePanel(n,maskCanvas.toDataURL(),logoLayout);nativePanel(ln,null,lineLayout(),true);status.fire='NATIVE GIF';status.fireSeams='CSS cropped fallback · not pixel audited'}catch(e2){status.fire='STILL FALLBACK';errors.push('Native GIF: '+e2.message);if(images.still){try{const im=images.still,c=makeCanvas(im.width,im.height),m=c.getContext('2d',{willReadFrequently:true});m.drawImage(im,0,0);initFireMaterial(im.width,im.height);updateFireMaterial(m.getImageData(0,0,im.width,im.height).data,im.width,im.height);status.fireSeams='Still fallback cropped and blended'}catch(e3){errors.push('Still preprocessing: '+e3.message)}}}
  }
  if(!images.mask)errors.push('Letter mask unavailable — no substituted logo');
  if(errors.length)console.warn('Title asset diagnostics',errors);
  assetsReady=true;last=0;status.firstDraw=false;
  if(new URLSearchParams(location.search).get('title')==='menu')elapsed=32;if(new URLSearchParams(location.search).get('titleaudit')==='1'){elapsed=32;showOptions(true);audit.hidden=false;audit.textContent=report();}
 })().catch(e=>{errors.push('Title startup: '+e.message);assetsReady=true;elapsed=32;info.textContent='Title assets incomplete'});
 return {open,get active(){return active},setReady(){sceneReady=true;sceneError=''},setError(e){sceneError=String(e)},status:()=>({...status,errors:[...errors]})};
}
window.NarsheTitle={mount,decodeGif,frameIndex,fireSpec,prepareFireTile,alphaBounds,logoLayout,stormProfiles,stormEvent,stormPose,emblemColor,emblemLayout,assets:ASSETS};
})();
