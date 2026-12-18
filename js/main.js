'use strict';
(()=>{
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 $('.ridge img').src=$('#snowpic').src;
 const quiet=matchMedia('(prefers-reduced-motion:reduce)'), small=matchMedia('(max-width:900px)');
 let usd=false;
 const metrics=all(".money");
 const amount=x=>usd?x.dataset.usd:x.dataset.cny;
 const unit=()=>usd?'USD':'元';
 function change(){
  const next=usd?'人民币':'美元';
  metrics.forEach(x=>{
   x.querySelector('.num').textContent=amount(x);x.querySelector('small').textContent=unit();
   if(!quiet.matches&&x.getBoundingClientRect().top<innerHeight)x.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300});
  });
  all('[data-swap]').forEach(b=>{b.title='切换为'+next;b.setAttribute('aria-pressed',String(usd))});
  all('.swap span').forEach((x,i)=>x.textContent=(i?'切换为':'点击金额切换')+next);
 }
 all('[data-swap]').forEach(x=>x.onclick=()=>{usd=!usd;change()});change();
 const mast=$('#mast'),menu=$('.mobileMenu'),sections=all('main>section'),links=all('nav a'),hero=$('#home'),ridge=$('.ridge'),progress=$('.progress');
 function toggle(open){mast.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'收起目录':'展开目录')}
 menu.onclick=()=>toggle(!mast.classList.contains('open'));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
 let frame=false,current=-1;
 function paint(){
  frame=false;
  const y=Math.max(0,scrollY),h=hero.offsetHeight,v=innerHeight,len=Math.max(1,document.documentElement.scrollHeight-v),drift=quiet.matches?0:Math.min(y,h);
  hero.style.setProperty('--drift',drift*(small.matches ? .24 : .43)+'px');
  hero.style.setProperty('--scale',1+drift/h*.075);
  ridge.style.setProperty('--mount',quiet.matches?'0px':Math.max(-12,Math.min(12,(ridge.getBoundingClientRect().top-v/2)*.054))+'px');
  mast.classList.toggle('stuck',y>22);progress.style.transform='scaleX('+Math.min(1,y/len)+')';
  let selected=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=Math.min(136,v*.2))selected=i});
  if(y>=len-4||sections[sections.length-1].getBoundingClientRect().top<=v*.29)selected=links.length-1;
  if(current!==selected){links.forEach((a,i)=>{if(i===selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});current=selected}
 }
 const refresh=()=>{if(!frame){frame=true;requestAnimationFrame(paint)}};
 addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);addEventListener('pageshow',refresh);quiet.addEventListener('change',refresh);paint();
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
 const wall=$('#wall'), tiles=all('.tile'), n=tiles.length;
 let pos=0,cols,r,angle,gap,step,h,drag,raf;
 const limit=v=>Math.max(0,Math.min(1,v));
 function layout(){
  const w=wall.clientWidth;
  cols=Math.min(Math.ceil(n/2),w>=732?5:w>=557?4:w>=425?3:2);
  r=w*.64;angle=1.5/cols;gap=Math.max(7,w*.009);step=2*r*Math.sin(angle/2);
  wall.style.setProperty('--card',(step-gap)+'px');wall.style.perspective=w*1.5+'px';
  h=tiles[0].offsetHeight;wall.style.height=Math.ceil((h*2+gap)*1.15+4)+'px';
  render();
 }
 function render(){
  tiles.forEach((tile,i)=>{
   const u=((i-pos+.5)%n+n)%n-.5, slot=Math.round(u), col=slot%cols+u-slot;
   if(slot>=cols*2){tile.style.visibility='hidden';return}
   tile.style.visibility='visible';
   const side=col<0?1:-1, fold=limit(Math.max(-col,col-cols+1)*2);
   const a=(col-(cols-1)/2+side*.39*fold)*angle;
   const x=r*Math.sin(a),y=(slot<cols?-1:1)*(h+gap)/2,z=r*(1-Math.cos(a))-r*.16*fold;
   const turn=-a*180/Math.PI*(1-fold)+side*87*fold;
   tile.style.opacity=1-fold*fold;
   tile.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+turn+'deg)';
  });
 }
 function snap(target){
  cancelAnimationFrame(raf);
  const begin=pos,start=performance.now();
  function settle(t){
   const f=quiet.matches?1:limit((t-start)/360);
   pos=target+(begin-target)*(1-f)**3;render();
   if(f<1)raf=requestAnimationFrame(settle);
  }
  raf=requestAnimationFrame(settle);
 }
 wall.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelAnimationFrame(raf);drag={x:e.clientX,pos,id:e.pointerId};
  wall.setPointerCapture(e.pointerId);wall.classList.add('dragging');
 };
 wall.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  pos=drag.pos+(drag.x-e.clientX)/step;render();
 };
 wall.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=pos-drag.pos;
  drag=null;wall.classList.remove('dragging');
  snap(Math.round(pos+Math.sign(delta)*Math.min(.23,Math.abs(delta))));
 };
 wall.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();snap(Math.round(pos)+(e.key==='ArrowRight'?1:-1))}
 };
 let wheelEnd;
 wall.addEventListener('wheel',e=>{
  if(e.ctrlKey||drag)return;
  const dx=e.shiftKey&&e.deltaY?e.deltaY:Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:0;
  if(!dx)return;
  e.preventDefault();cancelAnimationFrame(raf);pos+=dx*(e.deltaMode===1?16:1)/step;render();
  clearTimeout(wheelEnd);wheelEnd=setTimeout(()=>{if(!drag)snap(Math.round(pos))},140);
 },{passive:false});
 addEventListener('resize',layout);layout();
})();