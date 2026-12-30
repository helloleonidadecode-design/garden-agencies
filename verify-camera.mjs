// Both sizes must contain every frame including the cut and the logo reveal.
// Validate the actual H.264 sample tables using only Node, including in CI.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {end,fps} from './viewport.mjs';
for(const [file,width,budget] of [['process.mp4',1152,7400000],['process-small.mp4',768,3200000]]){
  const data=readFileSync('./'+file);
  assert.ok(data.length<budget);
  function box(key){
    const index=data.indexOf(key,'ascii');
    assert.ok(index>0,file+' missing '+key);
    return index+4;
  }
  assert.ok(box('moov')<box('mdat'));
  assert.equal(data.indexOf('soun'),-1);
  const tkhd=box('tkhd');
  assert.equal(data.readUInt32BE(tkhd+76)/65536,width);
  assert.equal(data.readUInt32BE(tkhd+80)/65536,width*3/4);
  assert.equal(data.readUInt32BE(box('stsz')+8),end+1);
  const mdhd=box('mdhd');
  assert.equal(data.readUInt32BE(mdhd+16)*fps/data.readUInt32BE(mdhd+12),end+1);
  const sync=box('stss'), count=data.readUInt32BE(sync+4);
  let last=1;
  for(let i=0;i<count;i++){
    const index=data.readUInt32BE(sync+8+i*4);
    assert.ok(index-last<=12);last=index;
  }
  assert.ok(end+1-last<12);
  console.log(file,width+' x '+(width*3/4),end+1,'frames at',fps,'fps,',count,'keyframes.');
}
