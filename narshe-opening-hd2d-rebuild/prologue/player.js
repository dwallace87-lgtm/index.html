/* Approved Scene 01–03 film. Inactive until media/prologue.mp4 is deployed. */
(()=>{'use strict';
const src=new URL('media/prologue.mp4',document.currentScript.src).href;
let ready=false,active=false;
fetch(src,{method:'HEAD',cache:'no-store'}).then(r=>{ready=r.ok&&(/video\/mp4|application\/octet-stream/i.test(r.headers.get('content-type')||''))}).catch(()=>{});
function play({muted=false,onEnd=()=>{}}={}){
 if(!ready||active)return false;active=true;
 const root=document.createElement('section');root.setAttribute('aria-label','Final Fantasy VI prologue');root.style.cssText='position:fixed;inset:0;z-index:200;background:#000;display:grid;place-items:center;color:#fff;font:14px system-ui';
 const video=document.createElement('video');video.src=src;video.playsInline=true;video.muted=muted;video.preload='auto';video.style.cssText='width:100%;height:100%;object-fit:contain';
 const buttons=document.createElement('div');buttons.style.cssText='position:absolute;bottom:max(16px,env(safe-area-inset-bottom));right:16px;display:flex;gap:10px';
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:12px 16px;border:1px solid #aab2bd;border-radius:6px;background:#171c26dd;color:white;font:inherit';b.onclick=fn;buttons.append(b);return b};
 let finished=false;const done=()=>{if(finished)return;finished=true;video.pause();root.remove();active=false;onEnd()};
 const start=button('Play prologue',()=>{video.play().then(()=>start.hidden=true).catch(()=>{start.hidden=false})});
 button('Skip ›',done);root.append(video,buttons);document.body.append(root);
 video.onended=done;video.onerror=done;video.play().then(()=>start.hidden=true).catch(()=>{start.hidden=false});return true;
}
window.FFVIPrologue={available:()=>ready,play,src};
})();