const CSS=`
#library #grid .card[data-done="1"]{border-color:#16a34a;box-shadow:0 0 0 1px #16a34a,0 0 14px rgba(34,197,94,.22)}
@media (prefers-color-scheme:dark){#library #grid .card[data-done="1"]{border-color:#34d399;box-shadow:0 0 0 1px #34d399,0 0 14px rgba(52,211,153,.25)}}
#library #grid .done-pill{position:absolute;left:6px;bottom:6px;z-index:2;display:inline-flex;align-items:center;gap:.25rem;padding:.1rem .45rem;border-radius:6px;background:#15803d;color:#fff;font-size:.72rem;font-weight:600;line-height:1.4;box-shadow:0 1px 3px rgba(0,0,0,.4)}
#library #grid .done-pill i{font-style:normal}
@media (max-width:700px){#library #grid .done-pill{width:22px;height:22px;padding:0;justify-content:center;border-radius:999px;left:5px;bottom:5px;font-size:.8rem}#library #grid .done-pill b{display:none}}
.done-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.05rem .6rem;border-radius:999px;background:#15803d;color:#fff;font-weight:600;font-size:.85rem;line-height:1.5}
`;
function pill(){
  const el=document.createElement('span');
  el.className='done-pill';
  el.setAttribute('role','img');
  el.setAttribute('aria-label','Concluído');
  el.innerHTML='<i aria-hidden="true">✓</i><b aria-hidden="true">Concluído</b>';
  return el;
}
function chips(modal){
  const walker=document.createTreeWalker(modal,NodeFilter.SHOW_TEXT);
  const hits=[];
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    const parent=n.parentElement;
    if(!parent||parent.closest('.done-chip'))continue;
    if(parent.closest('.top p')&&n.nodeValue.includes('Concluído'))hits.push(n);
  }
  for(const n of hits){
    const i=n.nodeValue.indexOf('Concluído');
    const mid=n.splitText(i);
    mid.splitText('Concluído'.length);
    const chip=document.createElement('span');
    chip.className='done-chip';
    chip.textContent='✓ Concluído';
    mid.replaceWith(chip);
  }
}
function init(){
  const style=document.createElement('style');
  style.id='doneStatusStyle';
  style.textContent=CSS;
  document.head.append(style);
  const grid=document.getElementById('grid');
  const modal=document.getElementById('modal');
  if(modal){
    new MutationObserver(()=>chips(modal)).observe(modal,{childList:true,subtree:true});
    chips(modal);
  }
  if(!grid)return;
  let queued=false;
  function update(){
    const items=window.__movookAccount?.items||[];
    for(const card of grid.querySelectorAll('.card[data-id]')){
      const item=items.find(x=>String(x.id)===card.dataset.id);
      const done=item?item.status==='done':/Concluído\s*$/.test(card.querySelector('.info small')?.textContent||'');
      if(done&&card.dataset.done!=='1')card.dataset.done='1';
      if(!done&&card.dataset.done)delete card.dataset.done;
      const cover=card.querySelector('.cover');
      if(!cover)continue;
      const existing=cover.querySelector('.done-pill');
      if(done&&!existing)cover.append(pill());
      else if(!done&&existing)existing.remove();
    }
  }
  function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;update();});}
  new MutationObserver(schedule).observe(grid,{childList:true,subtree:true});
  for(const name of ['movook:local','movook:remote','movook:library','movook:account'])window.addEventListener(name,schedule);
  update();
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();}
