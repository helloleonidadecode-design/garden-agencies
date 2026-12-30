import {build} from 'esbuild';
await build({
  entryPoints:['formation.mjs'],bundle:true,minify:true,target:'es2020',format:'iife',
  outfile:'formation.js',legalComments:'eof'
});
