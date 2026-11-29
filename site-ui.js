(()=>{
const header=document.querySelector('[data-site-navigation]');if(!header||header.dataset.ready==='v2')return;header.dataset.ready='v2';
const menus=[...header.querySelectorAll('details.nav-dropdown')];
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const states=new Map();
const cancel=menu=>{const state=states.get(menu);if(state?.animation){state.animation.onfinish=null;state.animation.cancel();}states.delete(menu);};
const finishClose=menu=>{const panel=menu.querySelector('.nav-submenu');cancel(menu);menu.open=false;if(panel)panel.inert=false;};
const closeMenu=menu=>{
if(!menu.open||states.get(menu)?.closing)return;
const panel=menu.querySelector('.nav-submenu');
if(panel?.contains(document.activeElement))menu.querySelector('summary')?.focus({preventScroll:true});
if(!panel||motion.matches||typeof panel.animate!=='function'){finishClose(menu);return;}
const current=getComputedStyle(panel);const opacity=current.opacity,translate=current.translate==='none'?'0 0':current.translate;
cancel(menu);panel.inert=true;
try{const animation=panel.animate([{opacity,translate},{opacity:0,translate:'0 -5px'}],{duration:150,easing:'ease-in',fill:'both'});states.set(menu,{animation,closing:true});animation.onfinish=()=>{if(states.get(menu)?.animation===animation)finishClose(menu);};}catch{finishClose(menu);}
};
const openMenu=menu=>{
menus.forEach(other=>{if(other!==menu)closeMenu(other);});
const panel=menu.querySelector('.nav-submenu');
const wasOpen=menu.open;const current=wasOpen&&panel?getComputedStyle(panel):null;
const opacity=current?.opacity||'0',translate=current&&current.translate!=='none'?current.translate:'0 -5px';
cancel(menu);menu.open=true;if(panel)panel.inert=false;states.set(menu,{animation:null,closing:false});
if(!panel||motion.matches||typeof panel.animate!=='function')return;
try{const animation=panel.animate([{opacity,translate},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out',fill:'backwards'});states.set(menu,{animation,closing:false});animation.onfinish=()=>{if(states.get(menu)?.animation===animation){states.set(menu,{animation:null,closing:false});animation.cancel();}};}catch{states.set(menu,{animation:null,closing:false});}
};
menus.forEach(menu=>{
const summary=menu.querySelector('summary');
summary?.addEventListener('click',event=>{event.preventDefault();if(menu.open&&!states.get(menu)?.closing)closeMenu(menu);else openMenu(menu);});
menu.addEventListener('toggle',()=>{if(!menu.open){cancel(menu);const panel=menu.querySelector('.nav-submenu');if(panel)panel.inert=false;}else if(!states.has(menu))openMenu(menu);});
if(menu.open)openMenu(menu);
});
document.addEventListener('pointerdown',event=>{menus.forEach(menu=>{if(menu.open&&!menu.contains(event.target))closeMenu(menu);});},{passive:true});
document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const menu=menus.find(item=>item.open&&item.contains(document.activeElement))||menus.find(item=>item.open);if(menu){event.preventDefault();closeMenu(menu);menu.querySelector('summary')?.focus({preventScroll:true});}});
header.addEventListener('click',event=>{if(event.target.closest('a'))menus.forEach(closeMenu);});
motion.addEventListener('change',event=>{if(!event.matches)return;menus.forEach(menu=>{if(states.get(menu)?.closing)finishClose(menu);else{cancel(menu);if(menu.open)states.set(menu,{animation:null,closing:false});}});});
window.addEventListener('pagehide',()=>menus.forEach(finishClose));
const resize=()=>document.documentElement.style.setProperty('--site-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');resize();if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(header);window.addEventListener('resize',resize);window.addEventListener('pageshow',resize);if(document.fonts)document.fonts.ready.then(resize).catch(()=>{});
const current=document.body.dataset.page||'index.html';header.querySelectorAll('.header__list a').forEach(link=>{if(new URL(link.getAttribute('href'),document.baseURI).pathname.split('/').pop()===current){link.setAttribute('aria-current','page');const menu=link.closest('details');if(menu)menu.querySelector('summary').classList.add('is-current')}});
const search=document.getElementById('doc-search'),result=document.getElementById('doc-result');if(search&&result&&!document.getElementById('hero-video')){const rows=[...document.querySelectorAll('[data-title]')];search.addEventListener('input',()=>{const normalizeDoc=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е');const query=normalizeDoc(search.value.trim());let count=0;rows.forEach(row=>{const show=query.split(/\s+/).every(word=>normalizeDoc(row.dataset.title).includes(word));row.hidden=!show;if(show)count++});result.textContent=count?'Показано позиций: '+count:'Ничего не найдено. Измените запрос.'})}
})();

(()=>{
if(document.getElementById('site-back-to-top'))return;
const style=document.createElement('style');
style.textContent=`
.site-back-to-top{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));z-index:45;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:48px;min-height:48px;padding:12px 16px;border:1px solid #df454a;border-radius:12px;background:#8e2023;color:#fff;font:inherit;font-size:14px;line-height:1.2;cursor:pointer;box-shadow:0 4px 18px #0004;transition:background-color .18s ease,box-shadow .18s ease,transform .18s ease}
.site-back-to-top[hidden]{display:none!important}
.site-back-to-top:focus-visible{outline:3px solid #ef9092;outline-offset:4px}
.site-back-to-top__arrow{font-size:24px;line-height:1}
@media(max-width:720px){.site-back-to-top{right:max(12px,env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));padding:10px 12px}}
@media(prefers-reduced-motion:reduce){.site-back-to-top{transition:none}}
`;
document.head.append(style);
const button=document.createElement('button');
button.id='site-back-to-top';button.className='site-back-to-top';button.type='button';button.hidden=true;
button.setAttribute('aria-label','Прокрутить страницу на самый верх');
button.innerHTML='<span class="site-back-to-top__arrow" aria-hidden="true">↑</span><span>Наверх</span>';
document.body.append(button);
const topTarget=document.querySelector('.brand')||document.querySelector('main');
const focusTop=()=>{if(!topTarget)return;const temporary=!topTarget.hasAttribute('tabindex')&&topTarget.tabIndex<0;if(temporary){topTarget.setAttribute('tabindex','-1');topTarget.addEventListener('blur',()=>topTarget.removeAttribute('tabindex'),{once:true});}topTarget.focus({preventScroll:true});};
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let entrance=null;
const cancelEntrance=()=>{if(entrance){entrance.cancel();entrance=null;}};
let targetVisible=false;
const sync=()=>{
const show=window.scrollY>400;
if(show===targetVisible)return;targetVisible=show;
const current=getComputedStyle(button),opacity=button.hidden?'0':current.opacity,transform=button.hidden?'translateY(14px) scale(.96)':current.transform;
cancelEntrance();
if(!show&&document.activeElement===button)focusTop();
button.inert=!show;
if(motion.matches||typeof button.animate!=='function'){button.hidden=!show;return;}
button.hidden=false;
try{const animation=button.animate([{opacity,transform},{opacity:show?1:0,transform:show?'translateY(0) scale(1)':'translateY(14px) scale(.96)'}],{duration:show?240:200,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});entrance=animation;animation.onfinish=()=>{if(entrance!==animation)return;button.hidden=!targetVisible;entrance=null;animation.cancel();};}catch{cancelEntrance();button.hidden=!show;}
};
let scheduled=false;
window.addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync();});},{passive:true});
window.addEventListener('pageshow',sync);
window.addEventListener('resize',sync);
motion.addEventListener('change',event=>{if(event.matches){cancelEntrance();button.hidden=!targetVisible;button.inert=!targetVisible;}});
button.addEventListener('click',()=>{focusTop();window.scrollTo({top:0,left:window.scrollX,behavior:motion.matches?'instant':'smooth'});});
document.querySelectorAll('footer a[href="#home"],footer a[href="#main"]').forEach(link=>{if(/^Наверх\s*[↑↟]?$/u.test(link.textContent.trim()))link.remove();});
sync();
})();

(()=>{
const footer=document.querySelector('body > footer');
if(!footer||footer.dataset.navigation==='v3')return;
const groups=[
['Организация',[['Об организации','about.html'],['Направления','directions.html'],['Проекты','projects.html'],['Наш гимн','anthem.html']]],
['Информация',[['Документы и сведения','documents.html'],['Контакты','contacts.html']]],
['Медиа',[['Новости','news.html'],['Фотогалерея','gallery.html'],['Видеоматериалы','videos.html']]]
];
const current=document.body.dataset.page||location.pathname.split('/').pop()||'index.html';
const wrap=document.createElement('div');wrap.className='wrap';
const top=document.createElement('div');top.className='site-footer__top';
const identity=document.createElement('div');identity.className='site-footer__identity';
const brand=document.createElement('a');brand.href='index.html';brand.className='site-footer__brand';brand.textContent='КРМОО «ЛЮТИЧ»';brand.setAttribute('aria-label','КРМОО «ЛЮТИЧ» — главная страница');
if(current==='index.html')brand.setAttribute('aria-current','page');
const caption=document.createElement('p');caption.textContent='Ни шагу назад. Ни тени сомнений.';
identity.append(brand,caption);
const nav=document.createElement('nav');nav.className='site-footer__nav';nav.setAttribute('aria-label','Навигация в подвале');
groups.forEach(([title,links],i)=>{
const group=document.createElement('div');group.className='site-footer__group';
const heading=document.createElement('h2');heading.id='footer-navigation-'+i;heading.textContent=title;
const list=document.createElement('ul');list.setAttribute('aria-labelledby',heading.id);
links.forEach(([label,href])=>{const item=document.createElement('li');const link=document.createElement('a');link.href=href;link.textContent=label;if(href===current)link.setAttribute('aria-current','page');item.append(link);list.append(item);});
group.append(heading,list);nav.append(group);
});
top.append(identity,nav);
const bottom=document.createElement('div');bottom.className='site-footer__bottom';bottom.textContent='© '+new Date().getFullYear()+' КРМОО «ЛЮТИЧ». Все права защищены.';
wrap.append(top,bottom);
const style=document.createElement('style');
style.textContent=`
footer.site-footer{padding:48px 0 24px;border-top:2px solid #b52428;background:#111;color:#bbb;font-size:14px}
.site-footer__top{display:grid;grid-template-columns:minmax(190px,.9fr) minmax(0,2.1fr);gap:40px}
.site-footer__brand{display:inline-block;color:#fff;font-size:22px;font-weight:600;line-height:1.4}
.site-footer__identity p{max-width:28ch;margin-top:14px;color:#bbb;font-size:13px;line-height:1.8}
.site-footer__nav{display:grid;grid-template-columns:1.05fr 1.3fr 1fr;align-items:start;gap:28px}
.site-footer__group{min-width:0}
.site-footer__group h2{margin:0 0 14px;padding-bottom:10px;border-bottom:1px solid #b5242855;color:#fff;font-size:15px;font-weight:500;line-height:1.5}
.site-footer__group ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.site-footer__group a{display:block;padding:9px 10px;margin-left:-10px;border-radius:6px;color:#c6c6c6;font-size:13px;line-height:1.6;overflow-wrap:anywhere;text-underline-offset:4px;transition:color .18s ease,background-color .18s ease,transform .18s ease}
.site-footer__group a[aria-current='page']{color:#ff777b;background:#b524281c;box-shadow:inset 2px 0 #d9363c}
.site-footer a:focus-visible{outline:3px solid #ef555b;outline-offset:4px;border-radius:4px}
.site-footer__bottom{margin-top:32px;padding-top:20px;padding-right:130px;border-top:1px solid #333;color:#aaa;font-size:12px}
@media(max-width:1000px){.site-footer__top{grid-template-columns:1fr;gap:28px}.site-footer__identity p{max-width:none}}
@media(max-width:600px){footer.site-footer{padding-top:32px}.site-footer__nav{grid-template-columns:1fr;gap:24px}.site-footer__group ul{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px}.site-footer__brand{font-size:20px}.site-footer__bottom{padding-right:110px}}
@media(max-width:360px){.site-footer__group ul{grid-template-columns:1fr}}
`;
document.head.append(style);
footer.replaceChildren(wrap);footer.classList.add('site-footer');footer.dataset.navigation='v3';
})();

(()=>{
const style=document.createElement('style');
style.textContent=`
.header__list-link,.nav-submenu a,.social-link,.hero__toggle,.home-actions .text-link,.section-heading .text-link{transition:color .18s ease,background-color .18s ease,border-color .18s ease,box-shadow .18s ease,transform .18s ease}
.header__list .header__list-link{border-radius:7px;padding:9px 12px}
.header__list{gap:12px}
.nav-dropdown>summary>span{display:inline-block;transition:transform .2s ease}
.nav-dropdown[open]>summary>span{transform:rotate(180deg)}
.nav-dropdown[open]>summary,.header__list-link[aria-current],.nav-dropdown>summary.is-current{color:#ff6269;background:#b5242826}
.nav-submenu{border-color:#b5242866;animation:none}
.nav-submenu a[aria-current]{background:#8e2023;color:#fff;box-shadow:inset 3px 0 #ff6269}
.home-actions .text-link,.section-heading .text-link{display:inline-flex;align-items:center;min-height:44px;padding:9px 14px;border:1px solid #b5242859;border-radius:7px;color:#9c2023;text-decoration:none;background:#b5242808}
.header__list-link:focus-visible,.nav-submenu a:focus-visible,.social-link:focus-visible,.hero__toggle:focus-visible,.text-link:focus-visible{outline:3px solid #d9363c;outline-offset:4px}
@media(max-width:720px){.header__list{gap:6px}.header__list .header__list-link{padding:8px}}
@media(hover:hover) and (pointer:fine){
.header__list-link:hover{color:#ff6269;background:#b5242826}
.nav-submenu a:hover{background:#b52428;color:#fff}
.social-link:hover{background:#b52428;transform:translateY(-2px);box-shadow:0 4px 12px #b5242840}
.hero__toggle:hover{background:#b52428;border-color:#df454a;transform:translateY(-2px);box-shadow:0 4px 14px #0004}
.home-actions .text-link:hover,.section-heading .text-link:hover{background:#b52428;border-color:#b52428;color:#fff;transform:translateY(-2px);box-shadow:0 5px 14px #b5242829}
.site-back-to-top:hover{background:#b52428;transform:translateY(-3px);box-shadow:0 7px 22px #b5242855}
.site-footer__group a:hover{color:#ff777b;background:#b5242826;transform:translateX(3px)}
.site-footer__brand:hover{color:#ff777b}
}
.hero__toggle:active,.site-back-to-top:active,.home-actions .text-link:active,.section-heading .text-link:active{transform:translateY(0) scale(.98)}
@media(prefers-reduced-motion:reduce){
.header__list-link,.nav-submenu a,.social-link,.hero__toggle,.home-actions .text-link,.section-heading .text-link,.site-footer__group a,.nav-dropdown>summary>span,.site-back-to-top{transition:none!important}
.nav-submenu a:hover,.social-link:hover,.hero__toggle:hover,.home-actions .text-link:hover,.section-heading .text-link:hover,.site-back-to-top:hover,.site-footer__group a:hover,.hero__toggle:active,.site-back-to-top:active,.home-actions .text-link:active,.section-heading .text-link:active{transform:none!important}
}
`;
document.head.append(style);
})();
