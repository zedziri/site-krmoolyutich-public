const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const make=(direction,label,glyph)=>{const button=document.createElement('button');button.type='button';button.className='strip-arrow strip-arrow--'+direction;button.setAttribute('aria-label',label);const mark=document.createElement('span');mark.className='strip-arrow__glyph';mark.setAttribute('aria-hidden','true');mark.textContent=glyph;button.append(mark);button.disabled=true;return button};
for(const strip of document.querySelectorAll('.media-strip')){
if(strip.parentElement?.classList.contains('strip-wrap'))continue;
const wrap=document.createElement('div');wrap.className='strip-wrap';strip.before(wrap);wrap.append(strip);
const prev=make('prev','Прокрутить назад','←'),next=make('next','Прокрутить вперёд','→');wrap.append(prev,next);
const update=()=>{const max=strip.scrollWidth-strip.clientWidth,can=max>4;prev.disabled=!can||strip.scrollLeft<=4;next.disabled=!can||strip.scrollLeft>=max-4;if(document.activeElement===prev&&prev.disabled&&!next.disabled)next.focus({preventScroll:true});else if(document.activeElement===next&&next.disabled&&!prev.disabled)prev.focus({preventScroll:true})};
const step=direction=>{const first=strip.firstElementChild,gap=parseFloat(getComputedStyle(strip).columnGap)||20,width=(first?first.getBoundingClientRect().width:300)+gap,count=Math.max(1,Math.floor(strip.clientWidth/width));strip.scrollBy({left:direction*width*count,behavior:reduce.matches?'auto':'smooth'})};
prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
strip.addEventListener('scroll',update,{passive:true});
if(typeof ResizeObserver==='function')new ResizeObserver(update).observe(strip);
new MutationObserver(update).observe(strip,{childList:true});
window.addEventListener('load',update,{once:true});
update();
}
