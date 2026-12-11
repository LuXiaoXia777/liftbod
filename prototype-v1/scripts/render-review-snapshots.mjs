import {build} from 'esbuild';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const dest=process.argv[2];
if(!dest)throw new Error('Provide output JSON path');
const tmp=await mkdtemp(join(tmpdir(),'liftbod-snapshots-'));
try{
 await build({entryPoints:['app/main.jsx'],outfile:join(tmp,'snapshots.mjs'),bundle:true,loader:{'.jpg':'dataurl','.svg':'dataurl'},platform:'node',format:'esm',packages:'external',plugins:[{name:'snapshot-entry',setup(b){b.onLoad({filter:/app\/main\.jsx$/},async({path})=>({contents:(await readFile(path,'utf8')).split('const hash = decodeURIComponent(location.hash.slice(1));')[0]+'\nexport {App};',loader:'jsx'}));}}],nodePaths:[resolve('node_modules')]});
 // Resolve React from this project's install in the temporary bundle.
 let source=await readFile(join(tmp,'snapshots.mjs'),'utf8');
 source=source.replace(/from "(react(?:-dom(?:\/client)?)?)"/g,(_,name)=>`from ${JSON.stringify(import.meta.resolve(name))}`);
 await writeFile(join(tmp,'snapshots.mjs'),source);
 globalThis.document={documentElement:{lang:'zh-CN'}};
 globalThis.window={addEventListener(){}};globalThis.location={hash:''};
 const {App}=await import(pathToFileURL(join(tmp,'snapshots.mjs')));
 const inventory=JSON.parse(await readFile('app/inventory.json','utf8'));
 // Preserve custom clickable surfaces (SVG muscle paths, rulers, etc.) only in the review snapshots.
 const create=React.createElement;
 React.createElement=(type,props,...children)=>{
   if(typeof type==='string' && (props?.onClick||props?.onPointerDown||props?.onChange))
     props={...props,'data-review-control':''};
   return create(type,props,...children);
 };
 const pages=Object.fromEntries(inventory.map(row=>[row.ID,renderToStaticMarkup(React.createElement(App,{snapshot:row.ID}))]));
 React.createElement=create;
 await writeFile(dest,JSON.stringify(pages));
 console.log(JSON.stringify({rendered:Object.keys(pages).length}));
}finally{await rm(tmp,{recursive:true,force:true});}
