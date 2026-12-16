// Makes the website file index.html from the readable source src/index.html.
// Only spaces, line breaks and comments inside <script> and <style> are removed (CSS level 0: nothing else is changed;
// level 1 was tried and changed some colours, so it is not used):
// no code is renamed or rewritten, so the page works exactly the same, just downloads faster.
//   cd tools && npm install   (first time only)
//   node tools/build-index.js
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{minify}=require('terser'),CleanCSS=require('clean-css');
const root=path.join(__dirname,'..'),src=path.join(root,'src','index.html'),out=path.join(root,'index.html');
const s=fs.readFileSync(src,'utf8');
const NOTE='<!-- This file is made by tools/build-index.js from src/index.html. Edit src/index.html, then run: node tools/build-index.js -->\n';
(async()=>{let o='',i=0,ns=0,nc=0;const re=/<!--[\s\S]*?-->|<(script|style)\b([^>]*)>/gi;let m;
while((m=re.exec(s))){if(m[0].startsWith('<!--'))continue;
  const tag=m[1].toLowerCase(),attrs=m[2],st=m.index+m[0].length,endRe=new RegExp('</'+tag+'\\s*>','ig');endRe.lastIndex=st;const e=endRe.exec(s);
  if(!e)throw new Error('No closing </'+tag+'> for the tag on line '+s.slice(0,m.index).split('\n').length);
  const body=s.slice(st,e.index);let nb=body;const line=s.slice(0,m.index).split('\n').length;
  if(tag==='script'){const t=(attrs.match(/type\s*=\s*["']?([^"'\s>]+)/i)||[])[1];
    if(!/\bsrc\s*=/.test(attrs)&&(!t||/javascript|module/i.test(t))&&body.trim()){
      const r=await minify(body,{compress:false,mangle:false,module:/module/i.test(t||''),format:{comments:false,inline_script:true}}).catch(err=>{throw new Error('Script on line '+line+': '+err.message)});
      nb=r.code;ns++;}}
  else if(body.trim()){const r=new CleanCSS({level:0,inline:false,rebase:false}).minify(body);if(r.errors.length)throw new Error('Style on line '+line+': '+r.errors[0]);nb=r.styles;nc++;}
  o+=s.slice(i,st)+nb;i=e.index;re.lastIndex=e.index+e[0].length;}
o+=s.slice(i);
o=o.replace(/^(<!DOCTYPE[^>]*>\r?\n?)/i,'$1'+NOTE);if(o.indexOf(NOTE)<0)o=NOTE+o;
fs.writeFileSync(out,o);
const kb=n=>Math.round(n/1024)+' KB';
console.log('index.html made: '+ns+' scripts and '+nc+' styles made smaller. Size '+kb(s.length)+' -> '+kb(o.length)+', download (gzip) '+kb(zlib.gzipSync(s).length)+' -> '+kb(zlib.gzipSync(o).length));
})().catch(e=>{console.error('Build stopped, index.html NOT changed: '+e.message);process.exit(1);});
