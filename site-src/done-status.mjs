const CSS=`
.done-chip{display:inline-flex;align-items:center;gap:.2rem;padding:.05rem .6rem;border-radius:999px;background:#15803d;color:#fff;font-weight:600;font-size:.85rem;line-height:1.5}
#grid .info small .done-chip{padding:0 .45rem;font-size:.72rem;line-height:1.45}
`;
function chipify(root,scope){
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
    new MutationObserver(()=>chipify(modal,'.top p')).observe(modal,{childList:true,subtree:true});
    chipify(modal,'.top p');
  }
  if(!grid)return;
  let queued=false;
  function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;chipify(grid,'.info small');});}
  new MutationObserver(schedule).observe(grid,{childList:true,subtree:true});
  for(const name of ['movook:local','movook:remote','movook:library','movook:account'])window.addEventListener(name,schedule);
  chipify(grid,'.info small');
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();}
