/* Robin · Keoko Code | Story-first reading experience, scene-specific visuals.
   All visuals are instructional illustrations; no chapter text is hosted here. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const reader=$('readerScreen'),body=$('chapterBody'),loader=$('privateReaderLoader');
if(!reader||!body)return;
const css = [
'.reading-layout{grid-template-columns:168px minmax(0,1fr) 236px;gap:16px;align-items:start}',
'.reader-nav{position:sticky;top:84px;padding:16px 13px}',
'.reader-card{min-width:0;position:relative;border:2px solid #f3e3ed;box-shadow:0 20px 62px #a7569d22;padding:clamp(22px,3vw,44px);background:linear-gradient(180deg,#fffefd,#fffdf9)}',
'.reader-card:before{content:"";position:absolute;inset:9px;border:1px solid #fce4ef;border-radius:17px;pointer-events:none}',
'.reader-card-head{position:relative;z-index:1}',
'.reader-card h3{font-size:clamp(30px,4vw,43px);color:#6f295a;letter-spacing:-.035em;margin:14px 0 12px}',
'.novel-text{font-size:var(--reading);line-height:1.91;letter-spacing:.005em;max-width:740px;margin:auto}',
'.novel-text p{line-height:1.94;max-width:70ch;margin-bottom:1.14em}',
'.novel-text[data-loaded="yes"]>p:first-of-type::first-letter{font-size:2.65em;line-height:.72;float:left;padding:11px 7px 3px 0;color:#bc4088;font-family:Georgia,serif}',
'.vocab-mark{border-bottom:2px dotted #db3696;background:linear-gradient(transparent 70%,#ffe0f1 70%);font-weight:700;color:#96286c;border-radius:3px;padding:0 2px;transition:background .16s,color .16s,box-shadow .16s}',
'.vocab-mark:hover,.vocab-mark:focus-visible{background:#ffb9e3;color:#711550;box-shadow:0 0 0 4px #ffd6ee;outline:0}',
'.reader-ready-strip{display:flex;gap:11px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:linear-gradient(105deg,#fff5fb,#f8f0ff);border:1px solid #f2d1e7;border-radius:16px;padding:10px 16px;font-size:11px;color:#8b4f7e;font-weight:850;letter-spacing:.02em;margin:9px 0 19px}',
'.reader-ready-strip b{color:#a62485}.reader-ready-strip strong{font-size:12px;color:#ac337f}',
'.reader-ready-strip[data-ready="true"]{border-color:#bde1d2;background:linear-gradient(105deg,#f2fff9,#fff3fc)}',
'.teacher-setup{margin-top:19px;border:1px solid #eed6ec;border-radius:15px;background:#fff8fd;box-shadow:0 5px 12px #8b389111;overflow:hidden}',
'.teacher-setup summary{list-style:none;padding:13px 10px;color:#9b3e7e;font-weight:900;font-size:11px;cursor:pointer;line-height:1.45}',
'.teacher-setup summary::-webkit-details-marker{display:none}',
'.teacher-setup summary:before{content:"🔐 ";font-size:16px}',
'.teacher-setup summary:after{content:" ▾";color:#d74ca6}',
'.teacher-setup[open] summary{border-bottom:1px solid #edd4e5}',
'.teacher-setup #privateReaderLoader{margin:0!important;padding:12px!important;background:#fff!important;border:0!important;border-radius:0!important;box-shadow:none!important}',
'.teacher-setup .pdf-loader{padding:12px;border:1px dashed #e9add9;margin:8px 0}',
'.teacher-setup .pdf-loader .pdf-heading{gap:4px}.teacher-setup .pdf-heading span{font-size:22px}',
'.teacher-setup .pdf-heading strong{font-size:10px;letter-spacing:0}.teacher-setup .pdf-heading small{font-size:9px}',
'.teacher-setup .pdf-loader p{font-size:11px;line-height:1.5}',
'.teacher-setup .pdf-status{font-size:10px}',
'.teacher-setup #chapterPdfFile{font-size:10px;padding:8px}',
'.teacher-setup .pdf-page-tools label{font-size:11px}',
'.teacher-setup .pdf-actions .btn{font-size:10px;line-height:1.4;padding:7px}',
'.teacher-setup #chapterPdfViewer{max-width:100%}.teacher-setup #chapterPdfFrame{height:290px}',
'.teacher-setup .pdf-view-title{font-size:9px}',
'.teacher-setup .txt-secondary{font-size:10px}',
'.teacher-setup #chapterTextFile{font-size:10px;width:100%}',
'.teacher-setup #chapterLoadStatus{font-size:10px;line-height:1.4;overflow-wrap:anywhere}',
'.reader-visual-guide{max-width:740px;position:relative;margin:2px auto 28px;border:1px solid #efc9e6;border-radius:22px;overflow:hidden;background:#fff9fd;box-shadow:0 17px 42px #a8428520}',
'.reader-visual-top{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:13px 16px;background:linear-gradient(95deg,#ffeff8,#f1eaff);color:#9c2f83;font-size:10px;letter-spacing:.12em;font-weight:950}',
'.reader-visual-art{position:relative;overflow:hidden;min-height:170px;background:linear-gradient(135deg,#574367,#9c7494);display:grid;place-items:center}',
'.reader-visual-art svg{display:block;width:100%;max-height:225px;min-height:170px;filter:drop-shadow(0 5px 20px #0002)}',
'.reader-visual-art img{height:210px;width:100%;object-fit:contain;position:relative;z-index:2;filter:drop-shadow(0 12px 15px #36142c80)}',
'.reader-visual-art.scene-0{background:linear-gradient(130deg,#37385c,#766582 67%,#c29cba)}',
'.reader-visual-art.scene-1{background:linear-gradient(130deg,#465673,#968aa8 70%,#cfa9ba)}',
'.reader-visual-art.scene-2{background:radial-gradient(circle at 48% 40%,#f0cfa4,#936c55 72%,#624a50)}',
'.reader-visual-art.scene-3{background:linear-gradient(140deg,#2e756a,#79ae9b 70%,#bdd4bf)}',
'.reader-visual-art.scene-4{background:linear-gradient(140deg,#52668c,#b0c2d4 70%,#dee1d8)}',
'.reader-visual-art.scene-5{background:linear-gradient(140deg,#667eaa,#a4b5d4 70%,#d3d6e9)}',
'.scene-moon{animation:sceneGlow 5.3s ease-in-out infinite;transform-origin:center}',
'.scene-shine{animation:sceneShine 5s ease-in-out infinite}',
'.reader-visual-content{padding:17px 19px}',
'.reader-visual-content strong{display:block;color:#812c70;font-size:15px;letter-spacing:-.015em}',
'.reader-visual-content p{font:normal 13px/1.6 system-ui,sans-serif;color:#765972;margin:7px 0 11px}',
'.visual-question{display:flex;align-items:flex-start;gap:9px;background:#fff3fa;color:#89406f;padding:11px 12px;border-radius:11px;font:700 12px/1.5 system-ui,sans-serif}',
'.visual-explore{display:inline-flex;padding:9px 13px;border-radius:12px;background:linear-gradient(90deg,#f0c0e6,#d8b5ec);color:#6e2069!important;font:bold 11px system-ui,sans-serif;text-decoration:none;margin-top:9px}',
'.visual-explore:hover{background:#fabbdc}',
'.novel-visual-checkpoint{max-width:740px;margin:26px auto 30px;padding:16px 17px;border-radius:18px;border:1px solid #ead7e6;background:linear-gradient(115deg,#fff8fd,#fbf7ff);box-shadow:0 10px 28px #9b599118}',
'.novel-visual-checkpoint .check-title{font:900 10px/1.5 system-ui,sans-serif;color:#b73a87;letter-spacing:.13em}',
'.novel-visual-checkpoint .check-content{font:700 13px/1.55 system-ui,sans-serif;color:#724263;margin-top:6px}',
'.novel-visual-checkpoint button{font:900 11px system-ui,sans-serif;color:#a5317d;background:#fff;border:1px solid #eac9df;border-radius:11px;padding:8px 11px;margin-top:10px;cursor:pointer}',
'.novel-visual-checkpoint .check-hint{font:normal 12px/1.6 system-ui,sans-serif;color:#6c5c6c;display:none;margin-top:11px}',
'.novel-visual-checkpoint.open .check-hint{display:block}',
'.novel-visual-checkpoint.open button{background:#ffe9f6}',
'@keyframes sceneGlow{50%{opacity:.67;transform:scale(1.05)}}@keyframes sceneShine{50%{opacity:.5}}',
'@media(max-width:1180px){.reading-layout{grid-template-columns:170px minmax(0,1fr)}.reader-support{grid-column:2;position:static;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}}',
'@media(max-width:760px){.reading-layout{grid-template-columns:minmax(0,1fr)}.reader-nav,.reader-support{grid-column:1;position:static}.reader-nav{order:1}.reader-card{order:2}.reader-support{order:3;grid-template-columns:1fr}.teacher-setup{max-width:100%}.reader-visual-art svg{min-height:160px}.reader-visual-art img{height:185px}.reader-ready-strip{font-size:10px}.reader-card{padding:20px 16px}.reader-visual-content{padding:14px}.reader-visual-guide{margin-bottom:25px}}',
'.gourd3d-launch{position:absolute;inset:0;width:100%;border:0;background:linear-gradient(180deg,transparent 25%,#2b162c88);cursor:pointer;color:#fff;text-align:center;font:900 13px/1.4 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:20px;gap:8px;z-index:4}',
'.gourd3d-launch strong{font-size:15px;background:linear-gradient(90deg,#f750a8,#ad6be5);padding:9px 16px;border-radius:99px;box-shadow:0 9px 22px #54164690}',
'.gourd3d-launch:hover strong{transform:scale(1.04)}',
'.reader-visual-art .gourd3d-frame{width:100%;height:330px;border:0;display:block;position:relative;z-index:4}',
'.reader-visual-art.has-gourd3d{min-height:330px}',
'.gourd-photo-tray{display:flex;gap:7px;margin-top:12px;align-items:stretch}',
'.gourd-photo-tray img{width:calc(33.3% - 5px);max-height:95px;object-fit:cover;border-radius:9px;border:1px solid #ecc1dc;cursor:zoom-in}',
'.scene-photo-strip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:13px}',
'.scene-photo-card{display:flex;gap:9px;align-items:center;min-width:0;border-radius:12px;background:#fff8fd;border:1px solid #ecc9de;text-decoration:none;color:#783966;padding:7px}',
'.scene-photo-card img{width:65px;height:60px;flex-shrink:0;object-fit:contain;background:#f3e6ed;border-radius:7px}',
'.scene-photo-card span{font:800 11px/1.4 system-ui,sans-serif}',
'.scene-photo-note{font:normal 10px/1.5 system-ui,sans-serif;color:#96768e;margin-top:7px}',
'@media(max-width:650px){.scene-photo-strip{grid-template-columns:1fr}}',
'@media(prefers-reduced-motion:reduce){.scene-moon,.scene-shine{animation:none!important}}'
].join('\n');
const st=document.createElement('style');st.id='robin-storyfirst-styles';st.textContent=css;document.head.appendChild(st);

// Teacher controls live inside the collapsible chapter path, never in front of the book.
const nav=reader.querySelector('.reader-nav'),readerCard=$('readerCard');
if(!nav||!readerCard)return;
// All six original-text scenes are now embedded in the page; no PDF or text upload UI.
const existingBadge=reader.querySelector('.chapter-ready-badge');
if(existingBadge){existingBadge.style.display='none';}
const state=document.createElement('div');state.id='storyReady';state.className='reader-ready-strip';state.dataset.ready='false';
state.innerHTML='<span>📖 <b id="storyReadyText">Chapter 16 · full text included</b></span><strong>🎀 Read • Discover • Decode</strong>';
readerCard.insertBefore(state,$('readerPageCount')?.closest('.reader-card-head')?.nextSibling||readerCard.firstChild);
const artifactCallout=$('readerArtifactLink');if(artifactCallout)artifactCallout.style.display='none';
const guide=document.createElement('figure');guide.id='chapterSceneGuide';guide.className='reader-visual-guide';guide.setAttribute('aria-label','Chapter 16 visual reading companion');guide.style.marginTop='16px';
const heading=$('readerHeading');heading?.after(guide);

// Abstract original scene illustrations; never mistaken for primary historical documents.
const scenes=[
 {label:'THE NIGHT OF THE RAID',title:'The search at the family house',description:'The soldiers raid Uncle’s shop and question Abuji. The illustration helps picture the setting; it is not a historical photograph.',question:'As the search unfolds, notice what Abuji can honestly tell the authorities.',hint:'Uncle intentionally shared very little about the underground newspaper. Why might that matter?',anchor:/raided uncle|house.to.house search|wanted for treason|military police/i},
 {label:'LIFE AFTER UNCLE',title:'The space someone leaves behind',description:'Daily routines continue, but the family’s home feels different. Notice the empty place in the picture.',question:'Which details show that ordinary life can feel completely changed?',hint:'Look for the cold room, the missing jokes, and the way Tae-yul imagines Uncle’s empty space.',anchor:/empty space|room feels so cold|normal . . . but not normal|guard.*our house/i},
 {label:'ARTIFACT DETECTIVE',title:'The message under the gourd bowl',description:'A fictional 3D reconstruction based on the story: Tae-yul carves a small secret mark under a handmade bowl.',question:'Why is the design carved on the underside instead of where everyone will see it?',hint:'The subtle circle and wavy line matter to Sun-hee and Tae-yul. Open the artifact lab and inspect the underside.',anchor:/faint circle|wavy line|underside of each bowl|carved something/i},
 {label:'PINE ROOTS & WAR',title:'The hillside work detail',description:'Tae-yul collects pine roots for military use. The forest becomes a place of wartime labor, not recreation.',question:'Why does a smell Tae-yul once enjoyed become something he hates?',hint:'Search for splinters, scratches, sticky pine sap, and the exhausting work required of students.',anchor:/splinters and scratches|pine sap|pine roots|hillside forests/i},
 {label:'SCHOOL OR AIRSTRIP',title:'Two paths, one difficult choice',description:'Tae-yul would rather work at an airstrip than attend lessons praising the Japanese Empire.',question:'What does Tae-yul gain by leaving school, and what does he give up?',hint:'Compare Abuji’s feelings about education with the particular lessons Tae-yul describes.',anchor:/volunteered to help build|lessons were worthwhile|the emperor|airstrip/i},
 {label:'THE AIR CORPS BADGE',title:'The excitement—and the uncertainty',description:'Tae-yul dreams of seeing planes up close, even as the forced work around him is harsh.',question:'How does the badge reveal Tae-yul’s excitement without removing the danger?',hint:'Compare his enthusiasm about aircraft with the punishment and exhaustion at the airstrip.',anchor:/badge on my collar|japanese youth air corps|pilot.s seat|planes land/i}
];
const svgHead='<svg viewBox="0 0 600 220" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">';
const sky='<circle class="scene-moon" cx="473" cy="47" r="26" fill="#fff5d8" opacity=".86"/><circle cx="98" cy="44" r="2" fill="#fff"/><circle cx="173" cy="73" r="2.5" fill="#fff"/><circle cx="402" cy="84" r="2" fill="#fff"/>';
const art=[
 svgHead+sky+'<path d="M0 195Q150 165 300 195T600 185V220H0" fill="#292c49"/><rect x="165" y="108" width="265" height="93" fill="#47415a"/><path d="M130 114L294 44 465 114Z" fill="#24223c"/><path d="M161 108L294 52 434 108" fill="none" stroke="#e9bcc2" stroke-width="5"/><rect x="247" y="133" width="64" height="68" fill="#2b283b"/><rect x="342" y="134" width="45" height="37" rx="2" fill="#e3b19b" opacity=".5"/><path d="M95 193V150L103 136 111 150V193M495 198V154L503 142 512 154V198" stroke="#b8acc7" stroke-width="10" fill="none"/><path d="M70 185L194 139M531 187L401 138" stroke="#f9e6c0" stroke-width="18" opacity=".13"/><path d="M0 200H600" stroke="#b3a3ba" stroke-width="2"/></svg>',
 svgHead+sky+'<path d="M0 192Q300 160 600 188V220H0" fill="#47506a"/><rect x="165" y="64" width="260" height="147" rx="9" fill="#c9b1c5"/><rect x="181" y="78" width="229" height="123" rx="3" fill="#897d9b"/><rect x="196" y="91" width="199" height="81" fill="#525d78"/><circle cx="318" cy="119" r="25" fill="#fff5da" opacity=".75"/><path d="M290 91V173M195 133H396" stroke="#bdaabc" stroke-width="7"/><rect x="220" y="184" width="146" height="12" rx="3" fill="#48334b"/><path d="M253 184V139H290V184M330 184V139H360V184" fill="none" stroke="#3b324d" stroke-width="9"/><path d="M233 190H367" stroke="#d9bcc7" stroke-width="3"/><path d="M110 204L124 149M480 204L465 141" stroke="#b9a0b3" stroke-width="7"/></svg>',
 '',
 svgHead+'<path d="M0 180L130 110 245 177 371 98 600 179V220H0" fill="#3c6a60" opacity=".55"/><path d="M0 204L155 149 298 198 443 141 600 201V220H0" fill="#27574f"/><g fill="#244e42"><path d="M75 166L118 66 156 166Z"/><path d="M152 174L204 55 260 174Z"/><path d="M354 166L398 56 446 166Z"/><path d="M432 179L489 75 533 179Z"/></g><g stroke="#937554" stroke-width="5" stroke-linecap="round"><path d="M119 164V196m0 0-16 18m16-18 17 19m-17-19-22 3m22-3 22-5"/><path d="M205 176V198m0 0-27 18m27-18 35 18m-35-18-7 22"/></g><g fill="#d7c9a5"><path d="M0 218q115-37 230-8t370 0v10z"/></g><path d="M282 196l17-55 14-3-9 59" stroke="#b9a5a5" stroke-width="6" fill="none"/></svg>',
 svgHead+'<rect x="93" y="38" width="414" height="155" rx="12" fill="#e9dccc"/><rect x="110" y="54" width="188" height="110" rx="6" fill="#3c5f60"/><path d="M138 80H272M138 97H258M138 116H275M138 137H220" stroke="#c4dfd2" stroke-width="4" opacity=".66"/><path d="M323 95L474 95M334 115L455 115M370 141L427 141" stroke="#9eb4ad" stroke-width="3"/><path d="M324 146L380 125 412 146 465 138" fill="none" stroke="#5c779e" stroke-width="7" opacity=".85"/><path d="M304 193L304 211" stroke="#c3a99f" stroke-width="8"/><path d="M73 205h451" stroke="#ddd2c5" stroke-width="7"/><path d="M310 54L310 193" stroke="#fff" stroke-width="5"/></svg>',
 svgHead+sky+'<path d="M0 188Q190 160 310 182T600 178V220H0" fill="#687fa5"/><path d="M0 209H600" stroke="#dde4f5" stroke-width="7"/><path d="M65 187H570" stroke="#fff8e9" stroke-width="3" stroke-dasharray="26 18"/><path d="M306 127L356 146 489 150 499 160 356 164 306 186 290 183 327 159 223 158 192 174 181 172 195 149 134 145 134 139 284 141 252 91 268 88Z" fill="#e3e7ed" stroke="#536588" stroke-width="5"/><circle cx="310" cy="143" r="7" fill="#6d81a5"/><path d="M487 150L512 124" stroke="#455a7f" stroke-width="5"/><g fill="#e9d1ee" stroke="#876aa5" stroke-width="4"><circle cx="112" cy="78" r="30"/><path d="M102 65h20v26h-20z"/></g><path d="M112 62V96" stroke="#876aa5" stroke-width="4"/></svg>'
];
const board=document.createElement('div');board.className='chapter-visual-wrap';guide.appendChild(board);
let current=-1;
function activateScene(i){
 if(i===current)return; current=i;const d=scenes[i]||scenes[0];
 const visual=art[i] || '<div class="gourd-scene"><img id="guideGourdImage" alt="Fictional reconstructed carved gourd bowl on a warm background"></div>';
 board.replaceChildren();
 const top=document.createElement('div');top.className='reader-visual-top';top.innerHTML='<span>✦ VISUAL STORY GUIDE</span><span>SCENE '+(i+1)+' / 6 · '+d.label+'</span>';board.appendChild(top);
 const scene=document.createElement('div');scene.className='reader-visual-art scene-'+i;scene.innerHTML=visual;board.appendChild(scene);
 if(i===2){
   const obj=scene.querySelector('img'),imgs=window.ROBIN_GOURD_VIEWS||{};
   if(obj)obj.src=imgs.upright||'';
   const activate=document.createElement('button');activate.type='button';activate.className='gourd3d-launch';
   activate.innerHTML='<strong>↻ TAP TO ROTATE IN 3D</strong><span>Drag to turn · find the underside carving ✦</span>';
   activate.addEventListener('click',()=>{
      if(scene.querySelector('iframe'))return;
      scene.classList.add('has-gourd3d');scene.replaceChildren();
      const frame=document.createElement('iframe');frame.className='gourd3d-frame';frame.src='./gourd-3d.html?embed=1';
      frame.title="Interactive 3D reconstruction of Tae-yul's gourd bowl; drag or swipe to rotate";frame.loading='eager';
      scene.appendChild(frame);
   });
   scene.appendChild(activate);
 }
 const content=document.createElement('figcaption');content.className='reader-visual-content';
 const title=document.createElement('strong');title.textContent=d.title;
 const desc=document.createElement('p');desc.textContent=d.description;
 const q=document.createElement('div');q.className='visual-question';q.textContent='🔎 NOTICE & WONDER: '+d.question;
 content.append(title,desc,q);
 if(i===2){
 const link=document.createElement('a');link.className='visual-explore';link.href='./artifact-lab.html';link.textContent='🔍 Open full-size interactive Artifact Lab →';content.appendChild(link);
 const imgs=window.ROBIN_GOURD_VIEWS||{};
 if(imgs.upright&&imgs.underside&&imgs.detail){
    const tray=document.createElement('div');tray.className='gourd-photo-tray';
    for(const [src,label] of [[imgs.upright,'Upright'],[imgs.underside,'Underside'],[imgs.detail,'Engraving detail']]){
      const im=document.createElement('img');im.src=src;im.alt='Fictional 3D reconstruction: '+label;
      im.title=label+' · open Artifact Lab for 3D';im.addEventListener('click',()=>window.open('./artifact-lab.html','_blank','noopener'));
      tray.appendChild(im);
    }content.appendChild(tray);
 }
}
 if(i!==2){
  const links=['#ref-12','#ref-13','#ref-03','#ref-14','#ref-08','#ref-10'];
  const link=document.createElement('a');link.className='visual-explore';
  link.href='./visual-archive.html'+(links[i]||'');
  link.textContent='🖼️ Explore historical visual references →';
  content.appendChild(link);
 }
 const photoSets=[
  [['12','Early Korean newspaper (1896; not Uncle’s paper)']],
  [],
  [['03','Collected household metalware'],['06','Traditional gourd bowls']],
  [['01','Student wartime mobilization'],['14','Pine resin scars']],
  [['08','School album (source unverified)'],['07','School flag (source unverified)']],
  [['10','Later airfield aerial (different location)'],['11','Present-day hangar photograph']]
 ];
 const thumbs=window.ROBIN_HISTORICAL_THUMBNAILS||{};
 const selected=photoSets[i]||[];
 if(selected.length){
   const cards=document.createElement('div');cards.className='scene-photo-strip';
   for(const [num,caption] of selected){
     if(!thumbs[num])continue;
     const a=document.createElement('a');a.className='scene-photo-card';a.href='./visual-archive.html#ref-'+num;
     const img=document.createElement('img');img.src=thumbs[num];img.loading='lazy';img.alt='Context image: '+caption;
     const span=document.createElement('span');span.textContent=caption+' ↗';
     a.append(img,span);cards.appendChild(a);
   }
   content.appendChild(cards);
   const note=document.createElement('div');note.className='scene-photo-note';
   note.textContent='Photographic context, not necessarily the exact place or event in the story. Source and usage details in Visual Archive.';
   content.appendChild(note);
 }
 board.appendChild(content);
}
let queued=false;
function decorateReader(){
 if(queued)return;queued=true;
 requestAnimationFrame(()=>{
  queued=false;
  const idx=Math.min(5,Math.max(0,Array.from($('readerIndex')?.querySelectorAll('.reader-step')||[]).findIndex(x=>x.classList.contains('current'))));
  activateScene(idx);
  const ps=Array.from(body.querySelectorAll(':scope > p'));
  const isReady=ps.length>1&&!body.textContent.includes('Private chapter text not loaded yet');
  body.dataset.loaded=isReady?'yes':'no';
  state.dataset.ready=String(isReady);
  $('storyReadyText').textContent=isReady?'✓ COMPLETE CHAPTER 16 · READ THE STORY BELOW':'Preparing your chapter reading experience…';
  if(!isReady)return;
  if(body.querySelector('.novel-visual-checkpoint'))return;
  const d=scenes[idx];let target=ps.find(p=>d.anchor.test(p.textContent));
  if(!target&&ps.length>2)target=ps[Math.min(ps.length-1,Math.floor(ps.length*.55))];
  if(!target)return;
  const box=document.createElement('aside');box.className='novel-visual-checkpoint';box.setAttribute('aria-label','Visual comprehension checkpoint');
  const tag=document.createElement('div');tag.className='check-title';tag.textContent='✦ STORY MOMENT · LOOK CLOSER';
  const title=document.createElement('div');title.className='check-content';title.textContent=d.question;
  const toggle=document.createElement('button');toggle.type='button';toggle.textContent='✧ Reveal a reading clue';toggle.setAttribute('aria-expanded','false');
  const hint=document.createElement('div');hint.className='check-hint';hint.textContent=d.hint;
  toggle.addEventListener('click',()=>{
    const now=box.classList.toggle('open');
    toggle.textContent=now?'Hide clue':'✧ Reveal a reading clue';toggle.setAttribute('aria-expanded',String(now));
  });
  box.append(tag,title,toggle,hint);
  target.after(box);
 });
}
const ro=new MutationObserver(decorateReader);
ro.observe(body,{childList:true,subtree:false});
const ri=$('readerIndex');if(ri)ro.observe(ri,{childList:true,subtree:false});
const status=$('chapterLoadStatus');if(status)ro.observe(status,{childList:true,characterData:true,subtree:true});
const pdfStatus=$('chapterPdfStatus');if(pdfStatus)ro.observe(pdfStatus,{childList:true,characterData:true,subtree:true});
const head=$('readerHeading');if(head)ro.observe(head,{childList:true,characterData:true,subtree:true});
// The complete story is embedded and available immediately.
const modifyHome=()=>{
 const p=document.querySelector('.hero-copy>p');
 if(p)p.innerHTML='A secret to uncover. A family to understand. <strong>Read the real story</strong> in a beautifully guided chapter, explore the village, decode evidence, and earn Robin’s sparkling sticker collection.';
};
modifyHome();decorateReader();
})();
