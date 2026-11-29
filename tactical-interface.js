(()=>{
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const selector='#site-search-dialog,#charter-viewer,#registration-modal,dialog.photo-viewer';
function install(dialog){
if(dialog.dataset.tacticalReady)return;dialog.dataset.tacticalReady='1';
const nativeClose=dialog.close.bind(dialog);let timer=null;
const finish=()=>{clearTimeout(timer);timer=null;dialog.classList.remove('is-closing');};
dialog.close=function(value){if(!dialog.open||timer!==null)return;if(motion.matches){nativeClose(value);return}dialog.classList.add('is-closing');timer=setTimeout(()=>{timer=null;nativeClose(value);dialog.classList.remove('is-closing');},210);};
dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close();});
dialog.addEventListener('close',finish);
motion.addEventListener('change',()=>{if(motion.matches&&timer!==null){finish();nativeClose();}});
if(!dialog.matches('.photo-viewer'))return;
const image=dialog.querySelector('.photo-viewer__stage>img'),top=dialog.querySelector('.photo-viewer__top');if(!image||!top)return;
const viewport=document.createElement('div');viewport.className='photo-zoom-viewport';image.before(viewport);viewport.append(image);image.draggable=false;
const tools=document.createElement('div');tools.className='photo-zoom-tools';tools.setAttribute('role','group');tools.setAttribute('aria-label','Масштаб фотографии');
function control(text,label){const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);tools.append(b);return b;}
const minus=control('−','Уменьшить фотографию'),reset=control('100%','Сбросить масштаб'),plus=control('+','Увеличить фотографию');
const help=document.createElement('span');help.className='sr-only';help.textContent='Масштаб: кнопки плюс и минус или колесо мыши. Увеличенное фото можно перетаскивать.';tools.append(help);top.insertBefore(tools,top.lastElementChild);
let scale=1,x=0,y=0,drag=null;
const bound=()=>{const maxX=viewport.clientWidth*(scale-1)/2,maxY=viewport.clientHeight*(scale-1)/2;x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));};
const render=()=>{bound();image.style.transform=`translate(${x}px,${y}px) scale(${scale})`;reset.textContent=Math.round(scale*100)+'%';minus.disabled=scale<=1;plus.disabled=scale>=4;viewport.classList.toggle('is-zoomed',scale>1);};
const zoom=value=>{scale=Math.max(1,Math.min(4,Math.round(value*100)/100));if(scale===1)x=y=0;render();};
const clear=()=>{drag=null;scale=1;x=y=0;viewport.classList.remove('is-dragging');render();};
minus.addEventListener('click',()=>zoom(scale-.25));plus.addEventListener('click',()=>zoom(scale+.25));reset.addEventListener('click',clear);
viewport.addEventListener('wheel',event=>{if(event.ctrlKey||!event.deltaY)return;event.preventDefault();zoom(scale+(event.deltaY<0?.25:-.25));},{passive:false});
viewport.addEventListener('pointerdown',event=>{if(scale<=1||event.button!==0)return;drag={id:event.pointerId,cx:event.clientX,cy:event.clientY,x,y};viewport.setPointerCapture(event.pointerId);viewport.classList.add('is-dragging');event.preventDefault();});
viewport.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;x=drag.x+event.clientX-drag.cx;y=drag.y+event.clientY-drag.cy;render();});
const release=()=>{drag=null;viewport.classList.remove('is-dragging');};
viewport.addEventListener('pointerup',release);viewport.addEventListener('pointercancel',release);viewport.addEventListener('lostpointercapture',release);
dialog.addEventListener('keydown',event=>{if(event.ctrlKey||event.metaKey||event.target.matches('input,textarea,[contenteditable]'))return;if(['+','=','-','0'].includes(event.key)){event.preventDefault();if(event.key==='0')clear();else zoom(scale+(event.key==='-'?-.25:.25));}});
new MutationObserver(clear).observe(image,{attributes:true,attributeFilter:['src']});
dialog.addEventListener('close',clear);image.addEventListener('load',render);window.addEventListener('resize',render);clear();
}
const scan=()=>document.querySelectorAll(selector).forEach(install);scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();

(()=>{
const header=document.querySelector('[data-site-navigation]');
if(!header)return;
header.addEventListener('focusout',event=>{
const menu=event.target.closest?.('details.nav-dropdown');
const next=event.relatedTarget;
if(!menu||!menu.open||!next||menu.contains(next))return;
menu.open=false;
});
})();
