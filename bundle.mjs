// Use npm ci and npm run build. Both repository layouts share the lockfile.
import {createRequire} from 'node:module';
import {existsSync,readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
const req=createRequire(import.meta.url);
const {build}=req('esbuild');
const license=readFileSync(join(dirname(req.resolve('three')),'..','LICENSE'),'utf8');
await build({
 entryPoints:['formation.mjs'],bundle:true,minify:true,target:'es2020',format:'iife',
 outfile:existsSync('dist/index.html')?'dist/formation.js':'formation.js',legalComments:'eof',
 banner:{js:'/*! Three.js\n'+license+'*/'},
 nodePaths:process.env.NODE_PATH?.split(':')||[]
});

