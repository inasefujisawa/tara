// GSAP + ScrollTrigger + After Effects Lottie
const $ = s => document.querySelector(s);
const rest = $('#rest');
const next = $('#next');
const result = $('#result');
let unlocked = false;
rest.style.display='none';
let animation, ready = false, eating;
const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
if (hasGSAP) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.timeline({scrollTrigger:{trigger:'#top',start:'top top',end:'+=1200',pin:true,scrub:true,refreshPriority:10}})
    .fromTo('.hero',{x:'100vw',scale:.5},{x:0,scale:1,duration:2,ease:'none'})
    .to('.hero',{scale:2.5,x:()=>$('.hero').offsetWidth*.482,duration:2,ease:'none'})
    .to('#mark',{opacity:1,duration:.4});
}
document.querySelectorAll('[data-answer]').forEach(button=>button.addEventListener('click',()=>{
  if(button.dataset.answer==='B'){
    result.innerHTML='<strong>正解！ 餌を探すため！</strong><br>タラの口の下にあるひげは、餌を探すための感覚器官。味や刺激を感じ取ることができ、光が届きにくい海の底でも、小魚やエビ、カニなどの餌を見つけられるんだ！';
    next.hidden=false;button.style.background='#b8dfcf';
    document.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);
  }else{result.textContent='惜しい！もう一度考えてみよう！';}
}));
// 未完成の素材は読み込めた場合だけ表示する
const optional = [...document.querySelectorAll('img[hidden][src]')];
optional.forEach(img=>{const show=()=>{if(img.id!=='bone')img.hidden=false;};img.addEventListener('load',show);if(img.complete&&img.naturalWidth)show();});
next.addEventListener('click',()=>{
  if(!unlocked){unlocked=true;rest.hidden=false;rest.style.display='';initLottie();}
  if(ready && hasGSAP){ScrollTrigger.refresh(); $('#eating').scrollIntoView({behavior:'auto'});}
});
function initLottie(){
  if(typeof lottie==='undefined'){fail();return;}
  animation=lottie.loadAnimation({container:$('#tara-animation'),renderer:'svg',loop:false,autoplay:false,path:'tara.animation.json',rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});
  animation.addEventListener('DOMLoaded',()=>{
    // 元のコンポジション859×613内の絵はおよそ x96〜355, y343〜454。
    // SVGの表示範囲だけ切り詰め、AEの形状・キーフレームは変更しない。
    const svg=$('#tara-animation svg');
    svg.setAttribute('viewBox','90 338 275 125');
    $('#fallback').hidden=true;
    animation.goToAndStop(0,true);ready=true;initEating();initWordFood();if(hasGSAP){ScrollTrigger.sort();ScrollTrigger.refresh();} $('#eating').scrollIntoView({behavior:'auto'});
  });
  animation.addEventListener('data_failed',fail);
}
function fail(){ $('#load-error').textContent='アニメーションを読み込めません。Live ServerとJSONの名前を確認してね。';initEating();initWordFood();if(hasGSAP){ScrollTrigger.sort();ScrollTrigger.refresh();} $('#eating').scrollIntoView({behavior:'auto'}); }
function initEating(){
  if(!hasGSAP||eating)return;
  const frame={value:0};
  const render=()=>{if(ready)animation.goToAndStop(frame.value,true);else $('#fallback').src=frame.value>=119?'images/futotara.svg':frame.value>=59?'images/tara.svg':'images/hosotara.svg';};
  const fish=$('#tara-animation');
  // 座標は海のステージに対する割合。タラのひげを餌へ運ぶ。
  gsap.set('#smallfish',{left:'10%',top:'53%'});
  gsap.set('#crab',{left:'12%',top:'81%'});
  gsap.set('#shrimp',{left:'33%',top:'84%'});
  gsap.set(fish,{left:'39%',top:'18%'});
  eating=gsap.timeline({scrollTrigger:{trigger:'#eating',start:'top top',end:'+=4650',pin:true,scrub:true,refreshPriority:0},defaults:{ease:'none'}});
  function eat(id,left,top,duration=1.8){
    eating.to(fish,{left,top,duration})
      .to(id,{left:`${parseFloat(left)+5}%`,top:`${parseFloat(top)+30}%`,scale:.2,opacity:0,duration:.55});
  }
  eating.to({}, {duration:.6});
  eat('#smallfish','6%','20%',3.4);
  eating.to(frame,{value:60,duration:1,onUpdate:render}).to({}, {duration:.8});
  eat('#crab','8%','48%');
  eat('#shrimp','29%','51%');
  eating.to(frame,{value:120,duration:1.2,onUpdate:render})
    .to(fish,{left:'22%',top:'17.5%',duration:.85})
    .to({}, {duration:.8});
  // 太タラを中央に残したままpinを解除し、次の説明へ自然にスクロールする。
}
function initWordFood(){
  if(!hasGSAP)return;
  // 説明は通常の文書順で表示。後半のpinをなくして重複・空白を防ぐ。
  const food=gsap.timeline({scrollTrigger:{trigger:'#food',start:'top 65%',toggleActions:'play none none reverse'}});
  food.from('.foods figure',{opacity:0,y:15,stagger:.45,duration:.5});
  const bone=$('#bone');bone.hidden=false;
  gsap.set(bone,{display:'none'});
  food.to('#last-fish',{opacity:0,duration:.4})
    .set('#last-fish',{display:'none'}).set(bone,{display:'block'})
    .from(bone,{opacity:0,duration:.4}).from('.ending',{opacity:0,y:15,duration:.5});
}
