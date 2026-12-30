import {createHeroFilm} from './hero-film.mjs';
import {fps,frames,end,atScroll,scrollOf,stageAt,railProgress,mix,ease,clamp} from './viewport.mjs';

const hero=document.querySelector('.hero');
const stage=hero.querySelector('.stage');
const video=hero.querySelector('#formation');
const poster=hero.querySelector('.poster');
const processUI=hero.querySelector('.process');
const rail=hero.querySelector('.rail');
const steps=Array.from(rail.querySelectorAll('button'));
const insight=hero.querySelector('#insight');
const control=document.querySelector('#playback');
const label=control.querySelector('span');
const explore=document.querySelector('#explore');
const modal=document.querySelector('#wafer-modal');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const captions=[
  'Silica sand is a source of silicon.',
  'Purified silicon grows into a single crystal.',
  'A thin slice is polished and patterned with circuits.',
  'The wafer is cut into individual pieces called dies.',
  'Gold wires connect the die to its package.'
];
const descriptions=[
  'Silica sand and a single magnified grain',
  'A cylinder of single-crystal silicon',
  'A silicon wafer patterned with a grid of circuits',
  'An individual die cut from the wafer',
  'A semiconductor package with the Garden Agencies mark etched into its lid'
];
const smooth=(a,b,v)=>ease((v-a)/(b-a));
function makeBrandSequence() {
  const plate=hero.querySelector('.nameplate');
  const motto=hero.querySelector('.motto');
  const full=motto.querySelector('.motto-full');
  const cues=Array.from(full.children, item=>{
    const cue=item.cloneNode(true);
    cue.className='motto-cue';
    cue.setAttribute('aria-hidden','true');
    motto.append(cue);
    return cue;
  });
  const show=(element,alpha,offset)=>{
    const opacity=alpha.toFixed(3);
    if (element.style.opacity===opacity) return;
    element.style.opacity=opacity;
    element.style.transform='translateY('+offset.toFixed(3)+'em)';
  };
  const breaks=[0,3.46,7.65,12.12];
  return t=>{
    if (reduced.matches || failed) {
      hero.classList.remove('sequenced');
      plate.style.removeProperty('--gleam');
      return;
    }
    hero.classList.add('sequenced');
    const glint=smooth(.12,2.58,t)+smooth(10.24,13.31,t);
    const shine=(-25+150*(glint%1)).toFixed(2)+'%';
    if(plate.style.getPropertyValue('--gleam')!==shine)plate.style.setProperty('--gleam',shine);
    cues.forEach((cue,i)=>{
      const enter=i?smooth(breaks[i]-.12,breaks[i]+.46,t):1;
      const exit=smooth(breaks[i+1]-.4,breaks[i+1]+.04,t);
      show(cue,enter*(1-exit),.48*(1-enter-exit));
    });
    const resolve=smooth(12.04,12.84,t);
    show(full,resolve,.36*(1-resolve));
  };
}

let frame=reduced.matches?end:0;
let stills=reduced.matches, failed=false, loaded=false;
let playing=!stills, visible=true, previous=window.scrollY, span=0;
let request=0, tween=null, aim=null, selected=-1;
const brand=makeBrandSequence();
const names=['Silica sand','Silicon crystal','Silicon wafer','Silicon die','Chip assembly'];
function paint(f){
  frame=f;
  const i=stageAt(f);
  brand(f/fps);
  const caption=f>=276?'The GA mark is etched into the finished chip.':
    f>=59 && f<77?'Purified silicon is melted to grow a crystal.':captions[i];
  if(insight.textContent!==caption)insight.textContent=caption;
  if(i!==selected){
    selected=i;
    hero.classList.toggle('sand',i===0);
    poster.alt=descriptions[i];
    steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  rail.style.setProperty('--p',(100*railProgress(f)).toFixed(2)+'%');
  const text=f>=end?'Replay':f>=276?'Logo etching':f>=59&&f<77?'Molten silicon':names[i];
  const icon=f>=end?'again':playing?'pause':'play';
  if(label.textContent!==text||control.dataset.icon!==icon){
    control.dataset.icon=icon;
    label.textContent=text;
    control.setAttribute('aria-label',icon==='again'?'Replay the sand to chip animation':text+', '+(playing?'Pause animation':'Resume animation'));
  }
  if(stills){
    video.classList.remove('ready');
    const source=poster.parentElement.querySelector('source');
    if(source){
      poster.dataset.sandSmall=source.srcset;
      source.remove();
    }
    const mobile=matchMedia('(max-width: 800px)').matches;
    const src=(mobile && i===4 ? poster.dataset.small : mobile && i===0 ? poster.dataset.sandSmall : null) || steps[i].dataset.still;
    if(poster.getAttribute('src')!==src){
      poster.setAttribute('src',src);
    }
  }
}
const film=createHeroFilm(video,{
  show(){ if(!stills) video.classList.add('ready'); },
  paint,
  ended(){playing=false;paint(end);},
  blocked(){playing=false;paint(frame);film.seek(frame);},
  unavailable(){
    failed=stills=true;playing=false;control.hidden=true;
    cancelMotion();paint(frame);measure();
  }
});

function display(f){
  paint(f);
  if(!stills)film.seek(f);
}
function playback(){
  if(playing && visible && !document.hidden && !modal.open && !stills)film.play(frame);
  else film.pause();
}
function cancelMotion(){
  cancelAnimationFrame(request);request=0;tween=null;aim=null;
}
function step(now){
  request=0;
  if(tween){
    const u=clamp((now-tween.start)/tween.duration);
    display(mix(tween.from,aim,ease(u)));
    if(u<1){request=requestAnimationFrame(step);return;}
  }else if(aim!==null)display(aim);
  tween=null;aim=null;
}
function scrubTo(f,animated=false){
  const wasPlaying=playing;
  if(playing){playing=false;film.pause();}
  if(stills){display(f);return;}
  aim=f;
  // Blend from the autoplay position on first contact, then track the user's
  // position directly. A quick fling always lands on the latest requested frame.
  if(animated || ((wasPlaying || frame===end && !tween) && Math.abs(f-frame)>10)){
    tween={from:frame,start:performance.now(),duration:animated?Math.min(790,235+Math.abs(f-frame)*2):215};
  }else if(tween && !tween.tracking)tween=null;
  if(tween)tween.tracking=!animated;
  if(!request)request=requestAnimationFrame(step);
}
function measure(){
  const room=stage.offsetHeight+document.getElementById('header').offsetHeight;
  const fits=room<=innerHeight+3 && innerHeight>=500 && !reduced.matches;
  hero.classList.toggle('running',fits);
  span=fits?Math.max(0,hero.offsetHeight-stage.offsetHeight):0;
}
function scrub(){
  const y=Math.max(0,window.scrollY),before=previous;previous=y;
  if(!span||before===y||Math.min(y,before)>span||modal.open)return;
  scrubTo(atScroll(y/span));
}
function align(f){
  if(!span)return;
  previous=Math.round(span*scrollOf(f));
  window.scrollTo({top:previous,behavior:'instant'});
}
function start(){
  cancelMotion();
  film.pause();
  if(stills){
    // Explicit play is allowed with reduced motion. Passive viewing stays still.
    if(failed){align(0);display(0);return;}
    stills=false;
    load();
  }
  align(0);playing=true;paint(0);playback();
}
control.addEventListener('click',()=>{
  if(frame>=end){start();return;}
  if(stills){stills=false;load();}
  cancelMotion();
  playing=!playing;paint(frame);playback();
});
explore.addEventListener('click',start);
steps.forEach((b,i)=>{
  b.addEventListener('click',()=>{
    if(reduced.matches){stills=true;film.pause();}
    align(frames[i]);scrubTo(frames[i],true);
  });
  b.addEventListener('keydown',event=>{
    const j={ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4}[event.key];
    if(j===undefined)return;
    event.preventDefault();steps[j].focus({preventScroll:true});steps[j].click();
  });
});

// The separate wafer close-up remains available on demand.
const closeup=document.getElementById('wafer-film');
document.getElementById('wafer-open').addEventListener('click',()=>{
  modal.showModal();playback();
  if(!closeup.hasAttribute('src')){closeup.poster=closeup.dataset.poster;closeup.src='wafer.mp4';}
  closeup.currentTime=0;closeup.play().catch(()=>{closeup.controls=true;});
});
document.getElementById('wafer-close').addEventListener('click',()=>modal.close());
modal.addEventListener('close',()=>{closeup.pause();playback();});

function load(){
  if(loaded||stills)return;
  loaded=true;video.muted=true;
  video.src=matchMedia('(max-width: 800px)').matches || navigator.connection?.saveData ? video.dataset.small : video.dataset.src;
}
function restore(){
  measure();previous=window.scrollY;
  if(previous>0&&span){cancelMotion();playing=false;film.pause();display(atScroll(previous/span));}
}
processUI.hidden=false;
control.hidden=false;
paint(frame);
restore();
load();playback();
window.addEventListener('scroll',scrub,{passive:true});
window.addEventListener('pageshow',restore);
window.addEventListener('resize',measure,{passive:true});
if('ResizeObserver'in window)new ResizeObserver(measure).observe(stage);
document.addEventListener('visibilitychange',playback);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{
  visible=e.isIntersecting;playback();
}).observe(stage);
reduced.addEventListener('change',()=>{
  cancelMotion();film.pause();
  stills=failed||reduced.matches;playing=false;measure();
  load();display(end);
});
