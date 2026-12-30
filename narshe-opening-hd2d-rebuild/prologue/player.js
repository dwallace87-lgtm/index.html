/* Complete narrated prologue and mountain dialogue. Start on the menu gesture. */
(()=>{'use strict';
const src=new URL('media/prologue.mp4?v=canonical-magitek-1',document.currentScript.src).href;
let active=false;
function play({muted=false,onEnd=()=>{}}={}){
 if(active)return false;
 active=true;
 const root=document.createElement('section');
 root.setAttribute('aria-label','Final Fantasy VI narrated prologue');
 root.style.cssText='position:fixed;inset:0;z-index:200;background:#000;display:grid;place-items:center;color:#fff;font:14px system-ui';
 const video=document.createElement('video');
 video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
 video.muted=muted;video.preload='auto';video.style.cssText='width:100%;height:100%;object-fit:contain';
 const note=document.createElement('div');note.setAttribute('role','status');
 note.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:85vw;text-align:center;background:#101622dd;padding:12px 18px;border-radius:6px;pointer-events:none';
 const buttons=document.createElement('div');buttons.style.cssText='position:absolute;bottom:max(16px,env(safe-area-inset-bottom));right:max(16px,env(safe-area-inset-right));display:flex;gap:10px';
 function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:44px;padding:12px 16px;border:1px solid #aab2bd;border-radius:6px;background:#171c26dd;color:white;font:inherit;cursor:pointer';b.onclick=fn;buttons.append(b);return b}
 let finished=false,attempt=0;
 function status(message){note.textContent=message;note.hidden=!message}
 function done(){if(finished)return;finished=true;attempt++;video.pause();video.removeAttribute('src');video.load();root.remove();active=false;onEnd()}
 function failure(){if(finished)return;status('The narrated prologue could not load. Retry to play it, or skip to Northern March.');start.textContent='Retry prologue';start.hidden=false}
 function request(reload=false){
  if(finished)return;const id=++attempt;
  start.hidden=true;status('Loading narrated prologue…');
  if(reload||!video.getAttribute('src')){video.src=src}
  try{const pending=video.play();if(pending&&pending.catch)pending.catch(e=>{if(finished||id!==attempt)return;if(video.error){failure();return}status(e?.name==='NotAllowedError'?'Tap Play prologue to enable video and narration.':'Playback interrupted. Tap Play prologue to try again.');start.textContent='Play prologue';start.hidden=false})}catch(e){failure()}
 }
 const start=button('Play prologue',()=>request(!!video.error));
 button('Skip to Northern March ›',done);
 root.append(video,note,buttons);document.body.append(root);
 video.addEventListener('playing',()=>{if(!finished){status('');start.hidden=true}});
 video.addEventListener('waiting',()=>{if(!finished)status('Buffering prologue…')});
 video.addEventListener('stalled',()=>{if(!finished){status('Loading prologue… Tap Play if buffering persists.');start.hidden=false}});
 video.addEventListener('ended',done);video.addEventListener('error',failure);
 request();return true;
}
// Availability describes the installed player, not the timing or MIME of a HEAD request.
// A missing or failed video is reported in the player; it is never silently skipped.
window.FFVIPrologue={available:()=>true,play,src};
})();
