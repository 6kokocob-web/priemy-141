(()=>{
 document.querySelectorAll('[data-poem-slider]').forEach(slider=>{
  const slides=Array.from(slider.querySelectorAll('.royal-poem-slide'));
  const controls=slider.querySelector('.royal-poem-controls'),status=slider.querySelector('.royal-poem-status');
  if(slides.length<2||!controls||!status)return;
  let current=0,gesture=null;
  const show=next=>{
   const previous=slides[current],restoreFocus=previous.contains(document.activeElement);
   current=(next+slides.length)%slides.length;
   slides.forEach((slide,i)=>{slide.hidden=i!==current;});
   const text=slides[current].querySelector('.royal-poem-text');text.scrollTop=0;
   status.textContent=`${current+1} из ${slides.length}`;
   status.setAttribute('aria-label',`Стихотворение ${current+1} из ${slides.length}. Автор: ${slides[current].dataset.author}`);
   if(restoreFocus)text.focus({preventScroll:true});
  };
  controls.hidden=false;
  slider.querySelectorAll('[data-poem-direction]').forEach(button=>button.addEventListener('click',()=>show(current+Number(button.dataset.poemDirection))));
  slider.addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey)return;
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();show(current+(event.key==='ArrowRight'?1:-1));
   }
  });
  slider.addEventListener('pointerdown',event=>{
   if(event.pointerType==='mouse'||event.target.closest('button,a'))return;
   gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  slider.addEventListener('pointerup',event=>{
   if(!gesture||event.pointerId!==gesture.id)return;
   const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;gesture=null;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)show(current+(dx<0?1:-1));
  });
  slider.addEventListener('pointercancel',()=>{gesture=null;});
 });
})();
