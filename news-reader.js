const make=(tag,value='',cls='')=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e};
const safe=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')?u.href:null}catch(_){return null}};
const vkHosts=new Set(['vk.com','www.vk.com','m.vk.com','vk.ru','www.vk.ru','m.vk.ru','vkvideo.ru','www.vkvideo.ru','m.vkvideo.ru']);
function vkVideo(value){const href=safe(value);if(!href)return null;const u=new URL(href);if(!vkHosts.has(u.hostname))return null;let oid,id;if(u.pathname.replace(/\/$/,'').endsWith('video_ext.php')){oid=u.searchParams.get('oid')||'';id=u.searchParams.get('id')||''}else{const m=/video(-?\d{1,20})_(\d{1,20})/.exec(u.pathname+u.search);if(!m)return null;oid=m[1];id=m[2]}const hash=u.searchParams.get('hash')||'';if(!/^-?\d{1,20}$/.test(oid)||!/^\d{1,20}$/.test(id)||!/^[A-Za-z0-9]{0,64}$/.test(hash))return null;const e=new URL('https://vk.ru/video_ext.php');e.searchParams.set('oid',oid);e.searchParams.set('id',id);if(hash)e.searchParams.set('hash',hash);e.searchParams.set('hd','2');return{embed:e.href,watch:'https://vk.ru/video'+oid+'_'+id}}
function collageSpans(n){if(n===1)return[6];if(n===2)return[3,3];if(n===3)return[6,3,3];if(n===4)return[3,3,3,3];if(n===5)return[3,3,2,2,2];const full=n-n%3,rest=n%3;return Array.from({length:n},(_,i)=>i<full?2:rest===1?6:3)}
let dialog,body,media,content,title,footer,date,source,opener,overflow,closing=false,ready;
let lightbox,lbImage,lbError,lbCount,lbPrev,lbNext,lbList=[],lbIndex=0,lbOpener=null;
function lbDraw(){lbImage.hidden=false;lbError.hidden=true;lbImage.alt='Фотография '+(lbIndex+1)+' к новости';lbImage.src=lbList[lbIndex];lbCount.textContent=(lbIndex+1)+' из '+lbList.length;lbPrev.disabled=lbNext.disabled=lbList.length<2}
function lbStep(delta){if(lbList.length>1){lbIndex=(lbIndex+delta+lbList.length)%lbList.length;lbDraw()}}
function openLightbox(list,index,trigger){
if(!lightbox){
lightbox=make('dialog','','photo-viewer news-lightbox');lightbox.setAttribute('aria-labelledby','news-lightbox-title');
const heading=make('h2','Просмотр фотографий новости','sr-only');heading.id='news-lightbox-title';
const top=make('div','','photo-viewer__top'),close=make('button','×','photo-viewer__close');lbCount=make('p','','photo-viewer__count');lbCount.setAttribute('aria-live','polite');lbCount.setAttribute('aria-atomic','true');close.type='button';close.autofocus=true;close.setAttribute('aria-label','Закрыть просмотр');top.append(lbCount,close);
const stage=make('div','','photo-viewer__stage');lbPrev=make('button','←','photo-viewer__prev');lbNext=make('button','→','photo-viewer__next');lbImage=make('img');lbError=make('p','Фотография временно недоступна.','photo-viewer__error');lbError.hidden=true;lbError.setAttribute('role','status');lbImage.decoding='async';lbImage.referrerPolicy='no-referrer';
for(const [button,label] of [[lbPrev,'Предыдущая фотография'],[lbNext,'Следующая фотография']]){button.type='button';button.setAttribute('aria-label',label)}
stage.append(lbPrev,lbImage,lbError,lbNext);lightbox.append(heading,top,stage);document.body.append(lightbox);
lbImage.addEventListener('error',()=>{lbImage.hidden=true;lbError.hidden=false});close.addEventListener('click',()=>lightbox.close());lbPrev.addEventListener('click',()=>lbStep(-1));lbNext.addEventListener('click',()=>lbStep(1));
lightbox.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();lbStep(event.key==='ArrowLeft'?-1:1)}});
lightbox.addEventListener('click',event=>{if(event.target!==lightbox)return;const r=lightbox.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)lightbox.close()});
lightbox.addEventListener('close',()=>{lbImage.removeAttribute('src');if(lbOpener?.isConnected)lbOpener.focus({preventScroll:true})});
}
if(lightbox.open)return;lbList=list;lbIndex=index;lbOpener=trigger;lbDraw();lightbox.showModal();
}
async function loadGalleryStyle(){
const href=new URL('./gallery-ui.css?v=20261106-1',import.meta.url).href;
let link=[...document.querySelectorAll('link[rel=stylesheet]')].find(e=>e.href===href);if(link?.sheet)return;
await new Promise((resolve,reject)=>{const fresh=!link;if(fresh){link=document.createElement('link');link.rel='stylesheet';link.href=href}let timer;const finish=error=>{clearTimeout(timer);link.removeEventListener('load',loaded);link.removeEventListener('error',failed);if(error){if(fresh)link.remove();reject(Error('Не удалось загрузить оформление окна. Обновите страницу.'))}else resolve()};const loaded=()=>finish(false),failed=()=>finish(true);link.addEventListener('load',loaded,{once:true});link.addEventListener('error',failed,{once:true});timer=setTimeout(failed,10000);if(fresh)document.head.append(link);else if(link.sheet)loaded()});
}
async function createReader(){
await loadGalleryStyle();
const style=make('style');style.textContent=`
body dialog.photo-viewer.news-reader{box-sizing:border-box;width:min(1080px,calc(100vw - 28px));max-height:calc(100dvh - 32px)}
.photo-viewer.news-reader .news-reader-content{min-width:0;overflow-wrap:anywhere;display:grid;grid-template-columns:minmax(0,1fr);gap:28px;align-items:start}
.photo-viewer.news-reader .news-reader-content.has-media{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
.photo-viewer.news-reader .news-reader-content:not(.has-media){max-width:720px;margin:0 auto;width:100%}
.photo-viewer.news-reader .news-reader-media{min-width:0}
.photo-viewer.news-reader .news-reader-media[hidden]{display:none}
.photo-viewer.news-reader .news-reader-text{min-width:0}
.photo-viewer.news-reader .news-reader-date{display:block;margin:0 0 10px;font-size:13px;line-height:1.6;opacity:.75}
.photo-viewer.news-reader .news-reader-title{color:inherit;margin:0 0 20px;line-height:1.4}
.photo-viewer.news-reader .news-reader-body>p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.85;margin:0 0 20px}
.photo-viewer.news-reader .news-reader-collage{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:130px;gap:6px;margin:0 0 20px;border-radius:6px;overflow:hidden}
.photo-viewer.news-reader .news-reader-collage[data-count="1"]{grid-auto-rows:auto}
.photo-viewer.news-reader .news-reader-photo{display:block;min-width:0;min-height:0;overflow:hidden;background:#0000001a;cursor:zoom-in}
.photo-viewer.news-reader .news-reader-photo img{display:block;width:100%;height:100%;max-width:none;max-height:none;margin:0;object-fit:cover}
.photo-viewer.news-reader .news-reader-collage[data-count="1"] .news-reader-photo img{height:auto;max-height:420px;object-fit:contain}
.photo-viewer.news-reader .news-reader-collage p{margin:0;padding:12px;font-size:13px}
.photo-viewer.news-reader .news-reader-video{position:relative;aspect-ratio:16/9;margin:0 0 6px;background:#000;border-radius:6px;overflow:hidden}
.photo-viewer.news-reader .news-reader-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
.photo-viewer.news-reader .news-reader-media a.news-reader-link{display:block;width:fit-content;max-width:100%;margin:0 0 20px;color:inherit;font-size:14px;text-decoration:underline;text-underline-offset:4px}
@media(max-width:760px){.photo-viewer.news-reader .news-reader-content.has-media{grid-template-columns:minmax(0,1fr)}.photo-viewer.news-reader .news-reader-collage{grid-auto-rows:110px}}
@media(max-width:600px){body dialog.photo-viewer.news-reader{width:calc(100vw - 16px);max-height:calc(100dvh - 16px)}}
`;document.head.append(style);
dialog=make('dialog','','photo-viewer news-reader');dialog.dataset.tacticalReady='1';title=make('h2','','news-reader-title');title.id='site-news-reader-title';dialog.setAttribute('aria-labelledby',title.id);
const top=make('div','','photo-viewer__top'),label=make('p','Новость','photo-viewer__count'),close=make('button','×','photo-viewer__close');close.type='button';close.autofocus=true;close.setAttribute('aria-label','Закрыть новость');close.onclick=()=>dialog.close();top.append(label,close);
body=make('div','','news-reader-body');media=make('div','','news-reader-media');media.hidden=true;content=make('div','','news-reader-content');const text=make('div','','news-reader-text');date=make('time','','news-reader-date');text.append(date,title,body);content.append(media,text);footer=make('div','','photo-viewer__bottom');source=make('a','Источник публикации');source.target='_blank';source.rel='noopener noreferrer';source.hidden=true;footer.hidden=true;footer.append(source);dialog.append(top,content,footer);
const motion=matchMedia('(prefers-reduced-motion: reduce)'),nativeClose=dialog.close.bind(dialog);let timer=null,pendingValue;
const finish=()=>{clearTimeout(timer);timer=null;closing=false;dialog.classList.remove('is-closing')};
dialog.close=function(value){if(!dialog.open||closing)return;if(motion.matches){nativeClose(value);return}closing=true;pendingValue=value;dialog.classList.add('is-closing');timer=setTimeout(()=>{const value=pendingValue;finish();nativeClose(value)},210)};
dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close()});
motion.addEventListener('change',()=>{if(motion.matches&&closing){const value=pendingValue;finish();nativeClose(value)}});
dialog.addEventListener('close',()=>{finish();if(lightbox?.open)lightbox.close();document.documentElement.style.overflow=overflow;body.replaceChildren();media.replaceChildren();media.hidden=true;content.classList.remove('has-media');source.removeAttribute('href');source.hidden=true;footer.hidden=true;if(opener?.isConnected)opener.focus({preventScroll:true})});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});document.body.append(dialog);
}
export async function openNews(item,trigger){
if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)throw Error('Просмотр не поддерживается браузером');
if(!ready)ready=createReader().catch(error=>{ready=null;throw error});await ready;if(dialog.open||closing)return;title.textContent=item.title;date.textContent=item.date;date.dateTime=item.date;const stamp=new Date(item.date+'T00:00:00Z');if(!Number.isNaN(stamp.getTime()))date.textContent=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(stamp);body.replaceChildren(make('p',typeof item.full_text==='string'?item.full_text:item.text||''));media.replaceChildren();
const photos=(Array.isArray(item.images)?item.images:[]).slice(0,20).map(photo=>safe(typeof photo==='string'?photo:photo?.src)).filter(Boolean);
if(photos.length){const grid=make('div','','news-reader-collage'),spans=collageSpans(photos.length);grid.dataset.count=String(photos.length);photos.forEach((src,i)=>{const a=make('a','','news-reader-photo');a.href=src;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Рассмотреть фотографию '+(i+1)+' из '+photos.length);a.style.gridColumn='span '+spans[i];if(spans[i]===6&&photos.length>1)a.style.gridRow='span 2';a.addEventListener('click',event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();openLightbox(photos,i,a)});const img=make('img');img.src=src;img.alt='Фотография '+(i+1)+' к новости';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{a.replaceWith(make('p','Фотография временно недоступна.'))},{once:true});a.append(img);grid.append(a)});media.append(grid)}
for(const value of (Array.isArray(item.videos)?item.videos:[]).slice(0,10)){const href=safe(value);if(!href)continue;const vk=vkVideo(href);if(vk){const wrap=make('div','','news-reader-video'),frame=make('iframe');frame.src=vk.embed;frame.title='Видео к новости: '+item.title;frame.loading='lazy';frame.allow='encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';wrap.append(frame);const a=make('a','Открыть во ВКонтакте ↗','news-reader-link');a.href=vk.watch;a.target='_blank';a.rel='noopener noreferrer';media.append(wrap,a)}else{const a=make('a','Открыть видео','news-reader-link');a.href=href;a.target='_blank';a.rel='noopener noreferrer';media.append(a)}}
media.hidden=!media.childElementCount;content.classList.toggle('has-media',!media.hidden);
const original=safe(item.url);source.hidden=footer.hidden=!original;if(original)source.href=original;else source.removeAttribute('href');opener=trigger;overflow=document.documentElement.style.overflow;dialog.showModal();document.documentElement.style.overflow='hidden';dialog.scrollTop=0;
}
