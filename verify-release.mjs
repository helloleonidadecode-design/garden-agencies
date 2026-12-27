// Test the public, flat Pages tree and the canonical source checkout identically.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { seedSand, moveSand } from './sand-flight.mjs';
import { rand } from './surfaces.mjs';
import { Object3D } from 'three';
const root = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);
const dir = existsSync(join(root,'dist/index.html')) ? join(root,'dist') : root;
const read = path => readFileSync(join(dir,path));
const text = path => read(path).toString('utf8');
const digest = (file,alg,format) => createHash(alg).update(read(file)).digest(format);
const get = (tag,name) => tag.match(new RegExp('\\s'+name+'="([^"]*)"','i'))?.[1];
const local = path => {
  assert.match(path,/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+(?:\?v=[a-f0-9]{12})?$/);
  const file=path.split('?')[0];
  assert.ok(statSync(join(dir,file)).isFile(), file);
  return file;
};
const headers=text('_headers');
const pages=readdirSync(dir).filter(x=>x.endsWith('.html'));
assert.equal(pages.length,7);
assert.ok(pages.includes('privacy.html') && text('sitemap.xml').includes('/privacy.html</loc>'));
for (const expected of ["frame-ancestors 'none'",'X-Frame-Options: DENY','X-Content-Type-Options: nosniff','Referrer-Policy: no-referrer','Permissions-Policy:']) assert.ok(headers.includes(expected),expected);
for (const name of pages) {
  const html=text(name);
  const meta=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/i);
  assert.ok(meta && meta.index<html.indexOf('<link'),name+' must set policy before resources');
  assert.ok(headers.includes('Content-Security-Policy: '+meta[1]+"; frame-ancestors 'none'"));
  const rules=meta[1].split('; ');
  for(const rule of ["default-src 'none'","script-src 'self'","base-uri 'none'","object-src 'none'","connect-src 'none'","style-src 'self'","form-action mailto:","frame-src 'none'"]) assert.ok(rules.includes(rule),rule);
  assert.ok(!/unsafe-|frame-ancestors/.test(meta[1]));
  assert.ok(html.includes('<meta name="referrer" content="no-referrer">'));
  assert.ok(!/\son\w+="|\sstyle="|<(?:iframe|embed|object)\b/i.test(html));
  const resources=new Set();
  for(const [tag] of html.matchAll(/<(?:img|script|link)\b[^>]*>/gi)){
    const rel=get(tag,'rel');
    if (rel==='canonical')continue;
    if (get(tag,'type')==='application/ld+json' && !get(tag,'src'))continue;
    const url=get(tag,'src')??get(tag,'href');
    const file=local(url);
    resources.add(file);
    if(rel==='stylesheet'||tag.startsWith('<script')){
      assert.equal(get(tag,'integrity'),'sha384-'+digest(file,'sha384','base64'),file+' integrity');
      assert.equal(url,file+'?v='+digest(file,'sha256','hex').slice(0,12));
    }
  }
  assert.equal(resources.has('formation.js'),name==='index.html');
  assert.equal(resources.has('site.js'),name!=='privacy.html');
  assert.ok(resources.has('site.css'));
  assert.ok(html.includes('href="privacy.html"'));
  if(name!=='privacy.html'){
    const form=html.match(/<form\b[\s\S]+?<\/form>/)?.[0];
    assert.ok(form?.includes('action="mailto:semiconductor@garden-agencies.com"'));
    assert.ok(form.includes('href="privacy.html"')&&form.includes('aria-describedby="service-hint privacy"'));
  }else assert.ok(!html.includes('<form') && html.includes('Privacy%20request'));
  if(name==='index.html'){
    const choices=[...html.matchAll(/data-photo="([^"]+)"/g)].map(m=>local(m[1]));
    assert.equal(new Set(choices).size,5);
    assert.equal(choices.filter(file=>resources.has(file)).length,1);
    const bytes=[...resources].reduce((sum,file)=>sum+read(file).length,read(name).length);
    assert.ok(bytes<=1536*1024,'Homepage exceeds the 1536 KiB source budget');
    console.log('Homepage incl. larger poster:',bytes,'bytes');
  }
}
// Run the same build in memory. Do not overwrite or bless the committed artefact.
const {outputFiles}=await build({
  absWorkingDir:root,entryPoints:['formation.mjs'],bundle:true,minify:true,target:'es2020',format:'iife',
  outfile:'formation.js',legalComments:'eof',write:false,
  banner:{js:'/*! Three.js\n'+readFileSync(join(dirname(req.resolve('three')),'..','LICENSE'),'utf8')+'*/'}
});
assert.ok(read('formation.js').equals(Buffer.from(outputFiles[0].contents)),'Animation differs from the locked build');
console.log('Verified all seven pages, integrity, privacy links, security policy and exact animation bundle.');

// Reproduce the opening power2.inOut rotation through the final sand frame.
for (const cpu of [false,true]) {
  const n=cpu?10400:23000, wafer=new Object3D();
  const samples=new Float32Array(n*9), positions=new Float32Array(n*3);
  seedSand(samples,new Float32Array(n*3),new Float32Array(n),rand,cpu);
  for (let frame=0;frame<=228;frame++) {
    const t=frame/60;
    const p=Math.max(0,Math.min(1,(t-1.25)/3.03));
    const ease=p<.5?4*p**3:1-4*(1-p)**3;
    wafer.rotation.set(-.89+.23*ease,0,-1.46+1.72*ease);
    wafer.position.y=-.25+.33*ease;
    wafer.updateMatrixWorld();
    const m=wafer.matrixWorld.elements;
    moveSand(positions,samples,m,t);
    let top=-Infinity, bottom=Infinity, side=0;
    for (let j=0;j<positions.length;j+=3) {
      side=Math.max(side,Math.abs(positions[j]));
      top=Math.max(top,positions[j+1]);
      bottom=Math.min(bottom,positions[j+1]);
    }
    // The visible width can be narrower than the 6.6-unit canvas on phones.
    assert.ok(side<3.1 && top<1.86 && bottom> -1.9, 'Sand outside the hero at '+t);
    if (t>=2.2 && t<=2.95) {
      let nearTop=0;
      for(let j=1;j<positions.length;j+=3) if(positions[j]>=top-.02)nearTop++;
      // A compressed band of grains at the maximum height looks like a cut edge.
      assert.ok(nearTop<n*.003,'Flat edge on rising sand at '+t);
    }
  }
  const m=wafer.matrixWorld.elements;
  for (let k=0,j=0;k<samples.length;k+=9,j+=3) {
    const u=samples[k+5]*Math.cos(samples[k+4]), v=samples[k+5]*Math.sin(samples[k+4]);
    assert.ok(Math.abs(positions[j]-(m[0]*u+m[4]*v+m[12])) < 1e-5);
    assert.ok(Math.abs(positions[j+1]-(m[1]*u+m[5]*v+m[13])) < 1e-5);
    assert.ok(Math.abs(positions[j+2]-(m[2]*u+m[6]*v+m[14]+.012)) < 1e-5);
  }
}
console.log('Verified sand flight and wafer landing at 60 fps for both particle counts.');
