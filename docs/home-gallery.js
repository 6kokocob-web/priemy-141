(()=>{
 const track=document.getElementById('home-photo-slides');
 const prev=document.getElementById('home-photo-prev'),next=document.getElementById('home-photo-next');
 if(!track||!prev||!next)return;
 const behavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
 const last=()=>Math.max(0,track.scrollWidth-track.clientWidth);
 const update=()=>{prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft>=last()-2;};
 const move=direction=>{
  const slides=Array.from(track.children);
  const current=slides.reduce((best,el,i)=>Math.abs(el.offsetLeft-track.offsetLeft-track.scrollLeft)<Math.abs(slides[best].offsetLeft-track.offsetLeft-track.scrollLeft)?i:best,0);
  const target=Math.max(0,Math.min(slides.length-1,current+direction));
  const left=slides[target].offsetLeft-track.offsetLeft;
  track.scrollTo({left:Math.min(last(),left),behavior:behavior()});
 };
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 track.addEventListener('scroll',update,{passive:true});
 track.addEventListener('keydown',event=>{
  // The lightbox owns arrow keys while it is open.
  if(document.getElementById('lightbox')?.open)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();move(event.key==='ArrowLeft'?-1:1);
  }else if(event.key==='Home'||event.key==='End'){
   event.preventDefault();track.scrollTo({left:event.key==='Home'?0:last(),behavior:behavior()});
  }
 });
 window.addEventListener('resize',update);update();
})();
