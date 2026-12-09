(()=>{
 const table=document.getElementById('solitaire-tableau');
 if(!table)return;
 const stacks=document.getElementById('solitaire-stacks');
 const allCards=[...stacks.querySelectorAll('.solitaire-card')];
 const input=document.getElementById('card-search');
 const spreadButton=document.getElementById('spread-cards');
 const shuffleButton=document.getElementById('shuffle-cards');
 const count=document.getElementById('card-count');
 const empty=document.getElementById('card-empty');
 const normalize=s=>s.normalize('NFC').toLocaleLowerCase('ru').replaceAll('ё','е').trim();
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let order=[...allCards],spread=false;
 const columnCount=()=>window.innerWidth<=560?3:window.innerWidth<=900?5:7;
 let lastColumns=columnCount();
 function render(animate=false){
  const query=normalize(input.value);
  const shown=order.filter(card=>normalize(card.dataset.cardSearch).includes(query));
  const before=animate&&!reduced.matches?new Map(allCards.map(c=>[c,c.getBoundingClientRect()])):null;
  table.classList.toggle('is-searching',Boolean(query));
  table.classList.toggle('is-spread',spread);
  stacks.replaceChildren();
  allCards.forEach(card=>card.hidden=!shown.includes(card));
  const columns=columnCount();
  const lengths=query||spread?[shown.length]:columns===7?[4,3,4,3,3,3,3]:Array.from({length:columns},(_,i)=>Math.floor(shown.length/columns)+(i<shown.length%columns?1:0));
  let offset=0;
  for(const length of lengths){
   const stack=document.createElement('div');stack.className='solitaire-stack';
   shown.slice(offset,offset+length).forEach(card=>stack.append(card));
   stacks.append(stack);offset+=length;
  }
  empty.hidden=shown.length>0;
  count.textContent=query?`Найдено карт: ${shown.length}`:`${allCards.length} карты · ${allCards.length} встречи`;
  shuffleButton.disabled=shown.length<2;
  if(before){
   shown.forEach(card=>{
    const old=before.get(card),now=card.getBoundingClientRect();
    if(!old||!old.width||!now.width)return;
    const dx=old.left-now.left,dy=old.top-now.top;
    if(Math.abs(dx)+Math.abs(dy)>2)card.animate([{translate:`${dx}px ${dy}px`},{translate:'0 0'}],{duration:430,easing:'cubic-bezier(.2,.7,.2,1)'});
   });
  }
 }
 input.addEventListener('input',()=>render());
 spreadButton.addEventListener('click',()=>{
  spread=!spread;spreadButton.setAttribute('aria-pressed',String(spread));
  spreadButton.textContent=spread?'Вернуть пасьянс':'Все карты';render(true);
 });
 shuffleButton.addEventListener('click',async()=>{
  if(shuffleButton.disabled)return;
  const visible=[...stacks.querySelectorAll('.solitaire-card')].filter(card=>!card.hidden);
  const rect=table.getBoundingClientRect(),centerX=rect.left+rect.width/2,centerY=rect.top+Math.min(rect.height/2,200);
  const gathered=[];
  shuffleButton.disabled=true;input.disabled=true;spreadButton.disabled=true;
  shuffleButton.classList.toggle('is-shuffling',true);table.classList.toggle('is-shuffling',true);shuffleButton.setAttribute('aria-busy','true');
  try{
   if(!reduced.matches){
    visible.forEach((card,i)=>{const r=card.getBoundingClientRect(),dx=centerX-r.left-r.width/2,dy=centerY-r.top-r.height/2,side=i%2?1:-1;
     gathered.push(card.animate([{translate:'0 0',rotate:'0deg',offset:0},{translate:`${dx}px ${dy}px`,rotate:`${side*7}deg`,offset:.6},{translate:`${dx+side*17}px ${dy-8}px`,rotate:`${side*12}deg`,offset:.82},{translate:`${dx}px ${dy}px`,rotate:`${side*3}deg`,offset:1}],{duration:360,delay:i*3,fill:'forwards',easing:'cubic-bezier(.2,.7,.2,1)'}));
    });
    await Promise.all(gathered.map(animation=>animation.finished.catch(()=>{})));
   }
   const old=order.map(c=>c.dataset.cardKey).join('|');
   for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
   if(order.map(c=>c.dataset.cardKey).join('|')===old)order.push(order.shift());
   gathered.forEach(animation=>animation.cancel());render(false);
   if(!reduced.matches){
    const dealt=[...stacks.querySelectorAll('.solitaire-card')].filter(card=>!card.hidden).map((card,i)=>{const r=card.getBoundingClientRect();return card.animate([{translate:`${centerX-r.left-r.width/2}px ${centerY-r.top-r.height/2}px`,rotate:`${i%2?4:-4}deg`,opacity:.85},{translate:'0 0',rotate:'0deg',opacity:1}],{duration:430,delay:i*7,easing:'cubic-bezier(.2,.7,.2,1)'});});
    await Promise.all(dealt.map(animation=>animation.finished.catch(()=>{})));
   }
   if(!input.value)count.textContent='Карты перемешаны · выбирайте приём';
  }finally{
   gathered.forEach(animation=>animation.cancel());input.disabled=false;spreadButton.disabled=false;shuffleButton.disabled=visible.length<2;
   shuffleButton.classList.toggle('is-shuffling',false);table.classList.toggle('is-shuffling',false);shuffleButton.setAttribute('aria-busy','false');
  }
 });
 stacks.addEventListener('keydown',event=>{
  if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
  const current=event.target.closest('.solitaire-card');if(!current)return;
  const visible=[...stacks.querySelectorAll('.solitaire-card')].filter(c=>!c.hidden);
  const i=visible.indexOf(current);let next=i;
  if(event.key==='Home')next=0;else if(event.key==='End')next=visible.length-1;
  else next=(i+(event.key==='ArrowRight'||event.key==='ArrowDown'?1:-1)+visible.length)%visible.length;
  event.preventDefault();visible[next]?.focus();
 });
 window.addEventListener('resize',()=>{const columns=columnCount();if(columns!==lastColumns){lastColumns=columns;render();}});
 render();
})();
