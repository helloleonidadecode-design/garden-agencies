// Test the public, flat Pages tree and the canonical source checkout identically.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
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
