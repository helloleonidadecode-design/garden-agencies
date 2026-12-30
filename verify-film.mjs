import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHeroFilm} from './hero-film.mjs';
import {frames,end,atScroll,scrollOf,frameTime,railProgress,stageAt,fps} from './viewport.mjs';

const html=readFileSync('./index.html','utf8');
const hero=html.match(/<video id="formation"[^>]+>/)[0];
for(const attr of ['muted','playsinline','data-src="process.mp4?v=','data-small="process-small.mp4?v='])assert.ok(hero.includes(attr));
assert.equal(frames.length,5);
assert.equal(end,336);
for(const [i,f] of frames.entries()){
  assert.equal(stageAt(f),i);
  assert.equal(railProgress(f),i/4);
}
assert.equal(atScroll(-1),0);
assert.equal(atScroll(1),end);
assert.equal(atScroll(1.1),end);
assert.ok(frameTime(end)<(end+1)/fps);
let now=0,current=0,ready=0;
const events={},pending=new Map();
globalThis.requestAnimationFrame=f=>{pending.set(++now,f);return now;};
globalThis.cancelAnimationFrame=k=>pending.delete(k);
const tick=()=>{for(const [k,fn] of [...pending]){pending.delete(k);fn();}};
const video={
  readyState:0,seeking:false,paused:true,
  addEventListener(type,cb){events[type]=cb;},
  get currentTime(){return current;},
  set currentTime(v){current=v;this.seeking=true;},
  pause(){this.paused=true;},
  play(){this.paused=false;return Promise.resolve();}
};
let completed=false,failed=false,blocked=false,last;
const api=createHeroFilm(video,{
  show(){ready++;},paint(f){last=f;},ended(){completed=true;},
  blocked(){blocked=true;},unavailable(){failed=true;}
});
const settle=()=>{video.seeking=false;events.seeked();};
api.seek(159);assert.equal(current,0);
video.readyState=1;events.loadedmetadata();
assert.equal(current,frameTime(159));
video.readyState=2;api.seek(end);api.seek(0);api.seek(208);
assert.equal(current,frameTime(159));
settle();assert.equal(current,frameTime(208));settle();assert.ok(ready>0);
for(let i=0;i<=2*end;i++){
  const f=i<=end?i:2*end-i;
  const sample=atScroll(scrollOf(f));
  assert.ok(Math.abs(sample-f)<.00001);
  api.seek(sample);settle();
  assert.equal(Math.floor(current*fps),f);
}
api.play(0);current=4;tick();assert.equal(last,4*fps);
api.seek(208);assert.equal(video.paused,true);assert.equal(pending.size,0);
api.play(159);assert.equal(current,frameTime(159));settle();
current=14;tick();events.ended();assert.ok(completed);assert.equal(last,end);assert.equal(pending.size,0);
video.play=()=>Promise.reject(new Error('Playback must be initiated by user'));
api.play(0);await Promise.resolve();assert.ok(blocked);assert.equal(pending.size,0);
events.error();assert.ok(failed);
console.log('Verified 337 frames in both directions, autoplay, pause, interrupted seeking, the last frame and playback failure.');
