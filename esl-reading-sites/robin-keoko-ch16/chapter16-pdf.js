
/* Robin Keoko Code · Local Chapter 16 PDF reader
   The chosen book never leaves the browser. PDF.js is loaded on-demand. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const fileInput=$('chapterPdfFile');
if(!fileInput)return;
const status=$('chapterPdfStatus'), tools=$('pdfFocusTools'), viewer=$('chapterPdfViewer'),
      pageStart=$('pdfStartPage'),pageEnd=$('pdfEndPage'),frame=$('chapterPdfFrame'),
      openLink=$('openOriginalPdf'),importBtn=$('pdfUseExtracted'),viewBtn=$('pdfShowOriginal');
const cache=new Map();
let doc=null, url='', sourceName='', found={start:0,end:0,kind:'manual'}, currentFile=null, busy=false;
const say=(message,type='info')=>{status.textContent=message;status.dataset.type=type;};
function pageLines(textContent) {
  const items=textContent.items.filter(x=>typeof x.str==='string' && x.str.trim());
  const lines=[];
  for(const it of items){
    const y=it.transform?.[5]??0,x=it.transform?.[4]??0,str=it.str.trim();
    let line=lines[lines.length-1];
    if(!line || Math.abs(line.y-y)>2.8 || it.hasEOL && line.locked){
      line={y,x,text:str,locked:!!it.hasEOL,indent:x,height:Number(it.height)||12};
      lines.push(line);
    }else{
      const gap=x-(line.x + (line.text.length*5));
      line.text+=(/[-–]$/.test(line.text)||gap<0.8?'':' ')+str;
      line.locked=!!it.hasEOL;
    }
  }
  return lines.filter(x=>x.text.trim());
}
async function loadEngine() {
  if(window.__ROBIN_PDF_ENGINE)return window.__ROBIN_PDF_ENGINE;
  const lib=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs';
  window.__ROBIN_PDF_ENGINE=lib; return lib;
}
async function getLines(n){
  if(cache.has(n))return cache.get(n);
  const page=await doc.getPage(n);
  const content=await page.getTextContent();
  const result=pageLines(content);
  cache.set(n,result);return result;
}
function startsChapter(lines,number,nameRequired=false){
 for(let i=0;i<lines.length;i++){
  const a=lines[i].text.trim(),b=(lines[i+1]?.text||'').trim(),c=(lines[i+2]?.text||'').trim();
  const chapterNum=new RegExp('^(?:Chapter\\s*)?'+number+'\\s*[.]?\\s*$','i');
  if(chapterNum.test(a)&&(!nameRequired||/tae[\s-]?yul/i.test(b)||/tae[\s-]?yul/i.test(c)))return i;
  if(new RegExp('^(?:Chapter\\s*)?'+number+'\\s*[.]\\s*(?:Tae[- ]yul|Sun[- ]hee)','i').test(a))return i;
 }
 return -1;
}
async function autoFind(){
 if(!doc)return;
 say('Scanning this PDF for the Chapter 16 heading…');
 let start=0,end=0,seen=0;
 // Limit scanning work on extraordinarily large books. A fallback is always available.
 const total=Math.min(doc.numPages,450);
 for(let p=1;p<=total;p++){
   const lines=await getLines(p);
   if(!start){
     const idx=startsChapter(lines,16,true);
     const joined=lines.map(x=>x.text).join(' ').toLowerCase();
     if(idx>=0 || /the next night,?\s+another neighborhood accounting/.test(joined)){
       start=p;seen++;say('Chapter 16 found on PDF page '+p+'. Locating its ending…');
     }
   }else if(startsChapter(lines,17,false)>=0){end=p;break;}
   if(p%25===0 && !start)say('Checked '+p+' of '+total+' PDF pages for Chapter 16…');
   if(start && p>=start+24){end=p;break;}
   if(p%12===0)await new Promise(r=>setTimeout(r,0));
 }
 if(!start){found={start:1,end:Math.min(doc.numPages,8),kind:'manual'};say('Chapter 16 was not detected automatically. Choose its PDF page range below; scanned PDFs can still be read in the original viewer.','warning');}
 else {found={start,end:end||Math.min(doc.numPages,start+12),kind:'detected'};say('✓ Chapter 16 starts on PDF page '+start+'. Confirm the ending or adjust the page range below.','good');}
 pageStart.value=found.start;pageEnd.value=found.end;
 pageStart.max=pageEnd.max=doc.numPages;
 tools.hidden=false;
 showOriginal();
}
function selectedRange(){
 if(!doc)return {start:0,end:0};
 let start=Math.floor(Number(pageStart.value)||1),end=Math.floor(Number(pageEnd.value)||start);
 start=Math.min(doc.numPages,Math.max(1,start));end=Math.max(start,Math.min(doc.numPages,end));
 pageStart.value=start;pageEnd.value=end;return {start,end};
}
function showOriginal(){
 if(!url)return;
 const {start,end}=selectedRange();
 frame.src=url+'#page='+start+'&view=FitH';
 openLink.href=url+'#page='+start;
 $('pdfRangeCaption').textContent='ORIGINAL PDF • pages '+start+'–'+end+' of '+doc.numPages+'. Exact page formatting preserved.';
 viewer.hidden=false;
 if(viewBtn)viewBtn.textContent='📖 Show original PDF';
}
function cropLines(lines,pageN,range){
 let arr=[...lines];
 if(pageN===range.start){
  let at=startsChapter(arr,16,true);
  if(at<0)at=arr.findIndex(x=>/the next night.*neighborhood accounting/i.test(x.text));
  if(at>=0)arr=arr.slice(at);
 }
 if(pageN===range.end){
  const next=startsChapter(arr,17,false);
  if(next>=0)arr=arr.slice(0,next);
 }
 return arr;
}
function linesToParagraphs(lines){
 if(!lines.length)return [];
 const xVals=lines.map(l=>l.indent).sort((a,b)=>a-b),baseX=xVals[Math.floor(xVals.length*.15)]||0;
 const paras=[];let acc='',prev=null;
 function flush(){if(acc.trim())paras.push(acc.trim());acc='';}
 for(const l of lines){
  const t=l.text.replace(/\s+/g,' ').trim();if(!t)continue;
  const indented=l.indent>baseX+8;
  const bigGap=prev && (prev.pdfPage!==l.pdfPage || prev.y-l.y>(prev.height||12)*1.42);
  const newPara=!prev||indented||bigGap;
  if(newPara)flush();
  if(!acc)acc=t;
  else if(/[-\u00ad]$/.test(acc)&&!/—$/.test(acc))acc=acc.slice(0,-1)+t;
  else acc+=' '+t;
  prev=l;
 }
 flush();
 return paras.filter(t=>!/^(?:16\.?|chapter\s*16|tae[- ]yul)\s*$/i.test(t)&&t.length>1);
}
function isChapterSource(text){
 // Short verification guards against loading the wrong part of a full book.
 const lower=text.toLowerCase();
 return lower.includes('abuji')&&lower.includes('tae-yul')&&
   (lower.includes('airstrip')||lower.includes('gourds')||lower.includes('treason'));
}
async function useExtracted(){
 if(!doc||busy)return;
 busy=true;importBtn.disabled=true;
 try{
   const range=selectedRange();const all=[];
   for(let p=range.start;p<=range.end;p++){
     say('Preparing English–Korean reading view • PDF page '+p+' of '+range.end+'…');
     const lines=cropLines(await getLines(p),p,range).map(l=>({...l,pdfPage:p}));
     all.push(...lines);
   }
   const paras=linesToParagraphs(all);
   const text=paras.join('\n\n');
   if(paras.length<15||text.length<850){
     say('This PDF has too little extractable text. Keep using the original PDF viewer, or use a text-based PDF / select a better page range.','warning');return;
   }
   if(!isChapterSource(text)){say('The selected pages may not be Chapter 16. Please verify the range before applying it.','warning');}
   const ch=window.ROBIN_CHAPTER;
   if(!ch?.sections?.length)throw Error('Reader not ready');
   const count=ch.sections.length;let cursor=0;
   const desired=[15,9,6,7,11,10],total=desired.reduce((a,b)=>a+b,0);
   ch.sections.forEach((sec,i)=>{
     const stop=i===count-1?paras.length:Math.round(desired.slice(0,i+1).reduce((a,b)=>a+b,0)/total*paras.length);
     sec.paragraphs=paras.slice(cursor,stop);cursor=stop;
   });
   say('✓ Loaded '+paras.length+' extracted passages from PDF pages '+range.start+'–'+range.end+'. Your original PDF remains available alongside them. Check against the PDF for extraction errors.','good');
   document.querySelector('[data-view="reader"]')?.click();
 }catch(err){console.error(err);say('Could not extract the text: '+err.message+'. You can still read the original PDF in the viewer.','warning');}
 finally{busy=false;importBtn.disabled=false;}
}
async function importFile(file){
 if(!file)return;
 currentFile=file;cache.clear();doc=null;tools.hidden=true;viewer.hidden=true;
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);
 openLink.href=url;sourceName=file.name;
 say('Opening '+file.name+' privately in your browser…');
 try{
   const lib=await loadEngine();
   doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),useSystemFonts:true}).promise;
   await autoFind();
 }catch(err){
   console.error(err);
   // Even an image-only PDF remains usable in the browser PDF viewer.
   doc={numPages:1};found={start:1,end:1,kind:'manual'};
   pageStart.value=1;pageEnd.value=1;
   tools.hidden=false;viewer.hidden=false;
   frame.src=url+'#page=1';openLink.href=url+'#page=1';
   importBtn.disabled=true;
   say('PDF text search is unavailable ('+err.message+'). Your PDF is still open below. Check the connection or use a text file for the supported reader.','warning');
 }
}
fileInput.addEventListener('change',e=>importFile(e.target.files?.[0]));
$('pdfRescan').addEventListener('click',()=>doc&&autoFind());
$('pdfApplyPages').addEventListener('click',showOriginal);
importBtn.addEventListener('click',useExtracted);
viewBtn.addEventListener('click',()=>{if(viewer.hidden)showOriginal();else viewer.hidden=true;});
window.addEventListener('beforeunload',()=>{if(url)URL.revokeObjectURL(url);});
})();
