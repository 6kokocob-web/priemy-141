(()=>{
 const data=document.getElementById('quote-data'),button=document.getElementById('next-quote');if(!data||!button)return;
 const quotes=JSON.parse(data.textContent);let current=0,bag=[],spin=null;
 const refill=()=>{bag=quotes.map((_,i)=>i).filter(i=>i!==current);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}};
 refill();button.addEventListener('click',()=>{
  if(!bag.length)refill();current=bag.pop();const q=quotes[current];
  document.getElementById('quote-line-1').textContent=q.lines[0];document.getElementById('quote-line-2').textContent=q.lines[1];
  const source=document.getElementById('quote-source');source.href=q.href;source.textContent=`${q.author} для ${q.recipient}`;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.getElementById('random-quote').animate([{opacity:.25,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'ease-out'});const crown=button.querySelector('.quote-crown');if(crown){spin?.cancel();spin=crown.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:650,easing:'ease-in-out'});}}
 });
})();
