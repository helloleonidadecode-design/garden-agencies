import {end, fps, frameTime} from './viewport.mjs';

// Native decoding during play. While scrolling, let the current seek finish
// and coalesce all intervening requests into a single seek to the newest frame.
export function createHeroFilm(video,{show,paint,ended,blocked,unavailable}) {
  let target=0, playing=false, req=0, broken=false, token=0;
  function sync() {
    if(broken || playing || video.readyState<1 || video.seeking) return;
    const stamp=frameTime(target);
    if(Math.abs(video.currentTime-stamp)>.48/fps) video.currentTime=stamp;
    else if(video.readyState>=2) show();
  }
  function tick(){
    req=0;
    if(!playing || broken)return;
    if(!video.seeking && video.readyState>=2){
      target=Math.min(end,video.currentTime*fps);
      paint(target);
      show();
    }
    req=requestAnimationFrame(tick);
  }
  function pause(){
    playing=false;
    token++;
    video.pause();
    cancelAnimationFrame(req);
    req=0;
  }
  function seek(frame){
    if(playing)pause();
    target=frame;
    sync();
  }
  function play(frame){
    if(playing || broken)return;
    target=frame;
    // A play request may arrive before a fast reverse scrub has settled.
    if(video.readyState>=1 && (video.seeking || Math.abs(video.currentTime*fps-frame)>.52))
      video.currentTime=frameTime(frame);
    playing=true;
    const at=++token;
    video.play().catch(()=>{
      if(at!==token||broken)return;
      pause();
      blocked();
    });
    if(!req)req=requestAnimationFrame(tick);
  }
  video.addEventListener('loadedmetadata',()=>{
    if(playing && target>1)video.currentTime=frameTime(target);
    sync();
  });
  video.addEventListener('loadeddata',sync);
  video.addEventListener('seeked',sync);
  video.addEventListener('ended',()=>{
    if(!playing)return;
    pause();target=end;show();ended();
  });
  video.addEventListener('error',()=>{
    if(broken)return;
    broken=true;pause();unavailable();
  });
  return {play,pause,seek};
}
