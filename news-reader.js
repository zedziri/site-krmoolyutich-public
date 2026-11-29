const make=(tag,value='',cls='')=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e};
const safe=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')?u.href:null}catch(_){return null}};
let dialog,body,title,footer,date,source,opener,overflow,closing=false,ready;
async function loadGalleryStyle(){
const href=new URL('./gallery-ui.css?v=20261106-1',import.meta.url).href;
let link=[...document.querySelectorAll('link[rel=stylesheet]')].find(e=>e.href===href);if(link?.sheet)return;
await new Promise((resolve,reject)=>{const fresh=!link;if(fresh){link=document.createElement('link');link.rel='stylesheet';link.href=href}let timer;const finish=error=>{clearTimeout(timer);link.removeEventListener('load',loaded);link.removeEventListener('error',failed);if(error){if(fresh)link.remove();reject(Error('Не удалось загрузить оформление окна. Обновите страницу.'))}else resolve()};const loaded=()=>finish(false),failed=()=>finish(true);link.addEventListener('load',loaded,{once:true});link.addEventListener('error',failed,{once:true});timer=setTimeout(failed,10000);if(fresh)document.head.append(link);else if(link.sheet)loaded()});
}
async function createReader(){
await loadGalleryStyle();
const style=make('style');style.textContent=`
body dialog.photo-viewer.news-reader{box-sizing:border-box;width:min(820px,calc(100vw - 28px));max-height:calc(100dvh - 32px)}
.photo-viewer.news-reader .news-reader-content{min-width:0;overflow-wrap:anywhere}
.photo-viewer.news-reader .news-reader-date{display:block;margin:0 0 10px;font-size:13px;line-height:1.6;opacity:.75}
.photo-viewer.news-reader .news-reader-title{color:inherit;margin:0 0 20px;line-height:1.4}
.photo-viewer.news-reader .news-reader-body>p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.85;margin:20px 0}
.photo-viewer.news-reader .news-reader-body img{display:block;width:auto;max-width:min(100%,520px);height:auto;max-height:320px;object-fit:contain;margin:20px auto}
.photo-viewer.news-reader .news-reader-body a{display:block;width:fit-content;max-width:100%;margin:12px 0;color:inherit;font-size:14px;text-decoration:underline;text-underline-offset:4px}
@media(max-width:600px){body dialog.photo-viewer.news-reader{width:calc(100vw - 16px);max-height:calc(100dvh - 16px)}}
`;document.head.append(style);
dialog=make('dialog','','photo-viewer news-reader');dialog.dataset.tacticalReady='1';title=make('h2','','news-reader-title');title.id='site-news-reader-title';dialog.setAttribute('aria-labelledby',title.id);
const top=make('div','','photo-viewer__top'),label=make('p','Новость','photo-viewer__count'),close=make('button','×','photo-viewer__close');close.type='button';close.autofocus=true;close.setAttribute('aria-label','Закрыть новость');close.onclick=()=>dialog.close();top.append(label,close);
body=make('div','','news-reader-body');const content=make('div','','news-reader-content');date=make('time','','news-reader-date');content.append(date,title,body);footer=make('div','','photo-viewer__bottom');source=make('a','Источник публикации');source.target='_blank';source.rel='noopener noreferrer';source.hidden=true;footer.hidden=true;footer.append(source);dialog.append(top,content,footer);
const motion=matchMedia('(prefers-reduced-motion: reduce)'),nativeClose=dialog.close.bind(dialog);let timer=null,pendingValue;
const finish=()=>{clearTimeout(timer);timer=null;closing=false;dialog.classList.remove('is-closing')};
dialog.close=function(value){if(!dialog.open||closing)return;if(motion.matches){nativeClose(value);return}closing=true;pendingValue=value;dialog.classList.add('is-closing');timer=setTimeout(()=>{const value=pendingValue;finish();nativeClose(value)},210)};
dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close()});
motion.addEventListener('change',()=>{if(motion.matches&&closing){const value=pendingValue;finish();nativeClose(value)}});
dialog.addEventListener('close',()=>{finish();document.documentElement.style.overflow=overflow;body.replaceChildren();source.removeAttribute('href');source.hidden=true;footer.hidden=true;if(opener?.isConnected)opener.focus({preventScroll:true})});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});document.body.append(dialog);
}
export async function openNews(item,trigger){
if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)throw Error('Просмотр не поддерживается браузером');
if(!ready)ready=createReader().catch(error=>{ready=null;throw error});await ready;if(dialog.open||closing)return;title.textContent=item.title;date.textContent=item.date;date.dateTime=item.date;const stamp=new Date(item.date+'T00:00:00Z');if(!Number.isNaN(stamp.getTime()))date.textContent=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(stamp);body.replaceChildren(make('p',typeof item.full_text==='string'?item.full_text:item.text||''));
for(const photo of (Array.isArray(item.images)?item.images:[]).slice(0,20)){const src=safe(typeof photo==='string'?photo:photo?.src);if(!src)continue;const img=make('img');img.src=src;img.alt='Фотография к новости';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{img.replaceWith(make('p','Фотография временно недоступна.'))},{once:true});body.append(img)}
for(const value of (Array.isArray(item.videos)?item.videos:[]).slice(0,10)){const href=safe(value);if(!href)continue;const a=make('a','Открыть видео');a.href=href;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}
const original=safe(item.url);source.hidden=footer.hidden=!original;if(original)source.href=original;else source.removeAttribute('href');opener=trigger;overflow=document.documentElement.style.overflow;dialog.showModal();document.documentElement.style.overflow='hidden';dialog.scrollTop=0;
}
