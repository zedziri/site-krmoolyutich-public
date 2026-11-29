const make=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const hosts=[...document.querySelectorAll('#video-feed,[data-video-feed]')];
const style=make('style');style.textContent=`
.video-feed{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:28px}
.video-card{min-width:0;border:1px solid var(--line);border-radius:6px;background:#fff;overflow:hidden}
.video-card__frame{position:relative;aspect-ratio:16/9;background:#111}
.video-card__cover{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.video-card__play{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:100%;border:0;background:linear-gradient(145deg,#1b1d17,#0c0c0c);color:#fff;cursor:pointer;font:inherit}
.video-card__play::before{content:"";width:0;height:0;border-style:solid;border-width:15px 0 15px 26px;border-color:transparent transparent transparent #fff}
.video-card__label{padding:6px 14px;border-radius:999px;background:#000000b8;color:#fff;font-size:14px;line-height:1.4}
.video-card--cover .video-card__play{background:linear-gradient(180deg,#0000001f,#00000066)}
.video-card--cover .video-card__play::before{filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 8px #000c)}
.video-card__body{padding:16px}
.video-card__body time{display:block;font:11px "Fira Code",monospace;color:var(--accent);margin-bottom:8px}
.video-card__body h3{font-size:18px;margin:0 0 8px;overflow-wrap:anywhere}
.video-card__body p{font-size:14px;color:var(--muted);overflow-wrap:anywhere}
.video-card__body a{display:inline-block;margin-top:10px;font-size:13px}
.video-viewer__title{display:block;margin:0 0 6px;font-size:19px;font-weight:700;line-height:1.4;color:#fff}
.video-viewer__desc{display:block;font-size:14px;font-weight:400;line-height:1.7;color:#c9c9c9}
.photo-viewer.video-viewer .photo-viewer__stage>iframe{grid-column:2;grid-row:1;justify-self:center;display:block;width:min(100%,calc(min(62dvh,650px)*16/9));aspect-ratio:16/9;border:0;background:#000}
@media(max-width:720px){.video-feed{grid-template-columns:1fr}.photo-viewer.video-viewer .photo-viewer__stage>iframe{grid-column:1/-1;width:100%}}
`;document.head.append(style);
const date=v=>{const d=new Date(v+'T00:00:00Z');return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(d)};
const digits=v=>/^-?\d{1,20}$/.test(String(v))?String(v):'';
const token=v=>/^[A-Za-z0-9]{1,64}$/.test(String(v||''))?String(v):'';
const coverUrl=v=>{try{const u=new URL(String(v||''));return u.protocol==='https:'?u.href:''}catch(_){return ''}};
const embedUrl=v=>{const oid=digits(v.oid),id=digits(v.id);if(!oid||!id)return '';const u=new URL('https://vk.ru/video_ext.php');u.searchParams.set('oid',oid);u.searchParams.set('id',id);const hash=token(v.hash);if(hash)u.searchParams.set('hash',hash);u.searchParams.set('hd','2');return u.href};
const watchUrl=v=>{const oid=digits(v.oid),id=digits(v.id);return oid&&id?'https://vk.ru/video'+oid+'_'+id:''};
const loadStyle=()=>new Promise(resolve=>{const href=new URL('./gallery-ui.css?v=20261106-1',import.meta.url).href;let link=[...document.querySelectorAll('link[rel=stylesheet]')].find(l=>l.href===href);if(link?.sheet){resolve(true);return}const fresh=!link;if(fresh){link=document.createElement('link');link.rel='stylesheet';link.href=href}const timer=setTimeout(()=>resolve(false),10000);link.addEventListener('load',()=>{clearTimeout(timer);resolve(true)},{once:true});link.addEventListener('error',()=>{clearTimeout(timer);resolve(false)},{once:true});if(fresh)document.head.append(link)});
let dialog,stage,count,caption,source,prev,next,opener,overflow,entries=[],index=0,ready=null;
async function create(){
if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function'||!await loadStyle())throw Error('unsupported');
dialog=make('dialog','','photo-viewer video-viewer');dialog.setAttribute('aria-labelledby','video-viewer-title');
const title=make('h2','Просмотр видео','sr-only');title.id='video-viewer-title';
const top=make('div','','photo-viewer__top');count=make('p','','photo-viewer__count');const close=make('button','×','photo-viewer__close');count.setAttribute('aria-live','polite');count.setAttribute('aria-atomic','true');close.type='button';close.autofocus=true;close.setAttribute('aria-label','Закрыть просмотр');top.append(count,close);
stage=make('div','','photo-viewer__stage');prev=make('button','←','photo-viewer__prev');next=make('button','→','photo-viewer__next');for(const [button,label] of [[prev,'Предыдущее видео'],[next,'Следующее видео']]){button.type='button';button.setAttribute('aria-label',label)}stage.append(prev,next);
const bottom=make('div','','photo-viewer__bottom');caption=make('div','','photo-viewer__caption');source=make('a','Открыть во ВКонтакте ↗');source.target='_blank';source.rel='noopener noreferrer';bottom.append(caption,source);
dialog.append(title,top,stage,bottom);document.body.append(dialog);
const step=delta=>{if(entries.length>1){index=(index+delta+entries.length)%entries.length;draw()}};
close.addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1)}});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
dialog.addEventListener('close',()=>{stage.querySelector('iframe')?.remove();document.documentElement.style.overflow=overflow;if(opener?.isConnected)opener.focus({preventScroll:true})});
}
function draw(){
const entry=entries[index];stage.querySelector('iframe')?.remove();
const frame=make('iframe');const src=new URL(entry.src);src.searchParams.set('autoplay','1');frame.src=src.href;frame.title=entry.title;frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';prev.after(frame);
caption.replaceChildren(make('strong',entry.title,'video-viewer__title'),...(entry.description?[make('span',entry.description,'video-viewer__desc')]:[]));count.textContent=(index+1)+' из '+entries.length;source.href=entry.watch||'https://vk.ru/krmoolyutich';prev.disabled=next.disabled=entries.length<2;
}
async function openViewer(list,position,trigger){
if(!ready)ready=create().catch(error=>{ready=null;throw error});await ready;if(dialog.open)return;
entries=list;index=position;opener=trigger;draw();overflow=document.documentElement.style.overflow;dialog.showModal();document.documentElement.style.overflow='hidden';
}
const card=(entry,position,list)=>{
const item=make('article','','video-card'),frame=make('div','','video-card__frame'),button=make('button','','video-card__play');button.append(make('span','Смотреть видео','video-card__label'));button.type='button';button.setAttribute('aria-label','Смотреть видео: '+entry.title);
button.addEventListener('click',async()=>{try{await openViewer(list,position,button)}catch(_){if(entry.watch)window.open(entry.watch,'_blank','noopener,noreferrer')}});
if(entry.cover){const img=make('img','','video-card__cover');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{img.remove();item.classList.remove('video-card--cover')});img.src=entry.cover;frame.append(img);item.classList.add('video-card--cover')}
frame.append(button);const body=make('div','','video-card__body');const when=date(entry.date);if(when){const t=make('time',when);t.dateTime=entry.date;body.append(t)}
body.append(make('h3',entry.title));if(entry.description)body.append(make('p',entry.description));
if(entry.watch){const a=make('a','Открыть во ВКонтакте','text-link');a.href=entry.watch;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}
item.append(frame,body);return item};
async function load(){
if(!hosts.length)return;
try{const r=await fetch('video-content.json',{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();if(data?.schema!=='lyutich-videos/v1'||!Array.isArray(data.videos))throw Error('schema');
let covers={};try{const c=await fetch('video-covers.json',{cache:'no-cache'});if(c.ok){const j=await c.json();if(j&&j.covers&&typeof j.covers==='object')covers=j.covers}}catch(_){}
const list=data.videos.filter(v=>v&&v.published!==false&&typeof v.title==='string'&&v.title.trim()).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,100).map(v=>({src:embedUrl(v),watch:watchUrl(v),cover:coverUrl(covers[digits(v.oid)+'_'+digits(v.id)]),title:v.title.trim(),description:typeof v.description==='string'?v.description.trim():'',date:typeof v.date==='string'?v.date:''})).filter(e=>e.src);
for(const host of hosts){const limit=Math.min(100,Math.max(1,Number(host.dataset.limit)||100));const nodes=list.slice(0,limit).map((entry,position)=>card(entry,position,list));if(list.length>limit&&/^[a-z-]+\.html$/.test(host.dataset.more||'')){const more=make('a','','strip-more');more.href=host.dataset.more;const arrow=make('span','→','strip-more__arrow');arrow.setAttribute('aria-hidden','true');more.append(arrow,make('span',host.dataset.moreLabel||'Все видео'));nodes.push(more)}host.replaceChildren(...(nodes.length?nodes:[make('p','Видео скоро появятся.','feed-empty')]))}}
catch(_){hosts.forEach(host=>host.replaceChildren(make('p','Не удалось загрузить список видео. Обновите страницу.','feed-empty')))}}
load();
