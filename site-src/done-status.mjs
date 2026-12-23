const CSS=`
.done-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.05rem .6rem;border-radius:999px;background:#15803d;color:#fff;font-weight:600;font-size:.85rem;line-height:1.5}
.done-chip i{font-style:normal}
#library #grid .card>.info small.done-line{display:flex;align-items:center;gap:.3rem;white-space:nowrap;overflow:hidden;min-width:0}
#grid .info small .done-chip{flex:0 0 auto;gap:.15rem;padding:0 .35rem;font-size:.62rem;line-height:1.5}
#library #grid .card>.info small.done-line.compact .done-chip{width:16px;height:16px;padding:0;justify-content:center;border-radius:999px;font-size:.7rem}
#library #grid .card>.info small.done-line.compact .done-chip b{display:none}
`;
function chipify(root,scope,compact){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const hits=[];
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    const parent=n.parentElement;
    if(!parent||parent.closest('.done-chip'))continue;
    if(parent.closest(scope)&&n.nodeValue.includes('Concluído'))hits.push(n);
  }
  for(const n of hits){
    const i=n.nodeValue.indexOf('Concluído');
    const mid=n.splitText(i);
    mid.splitText('Concluído'.length);
    const chip=document.createElement('span');
    chip.className='done-chip';
    if(compact){
      n.nodeValue=n.nodeValue.replace(/\s*·\s*$/,'');
      chip.setAttribute('role','img');
      chip.setAttribute('aria-label','Concluído');
      chip.innerHTML='<i aria-hidden="true">✓</i><b aria-hidden="true">Concluído</b>';
      mid.parentElement.classList.add('done-line');
    }else{
      chip.textContent='✓ Concluído';
    }
    mid.replaceWith(chip);
  }
}
function fit(grid){
  grid.querySelectorAll('small.done-line').forEach(s=>{
    s.classList.remove('compact');
    if(s.scrollWidth>s.clientWidth+1)s.classList.add('compact');
  });
}
function init(){
  const style=document.createElement('style');
  style.id='doneStatusStyle';
  style.textContent=CSS;
  document.head.append(style);
  const grid=document.getElementById('grid');
  const modal=document.getElementById('modal');
  if(modal){
    new MutationObserver(()=>chipify(modal,'.top p',false)).observe(modal,{childList:true,subtree:true});
    chipify(modal,'.top p',false);
  }
  if(!grid)return;
  let queued=false;
  function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;chipify(grid,'.info small',true);fit(grid);});}
  new MutationObserver(schedule).observe(grid,{childList:true,subtree:true});
  for(const name of ['movook:local','movook:remote','movook:library','movook:account'])window.addEventListener(name,schedule);
  let frame=0;
  const refit=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>fit(grid));};
  window.addEventListener('resize',refit);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(refit).observe(grid);
  document.fonts?.ready.then(refit);
  chipify(grid,'.info small',true);
  fit(grid);
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();}
