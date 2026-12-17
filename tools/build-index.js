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
// Styles that sit inside <body> are moved to the very top of <body>, in the same order.
// Why: the page is big, so the browser shows it while it is still reading it. With styles spread through <body>
// the first picture used only the early styles (old photos, old layout) and the rest of the design came later.
// At the top of <body> every style is read before any part of the page is shown. Their order does not change,
// and styles that scripts add to <head> still come before them, exactly as before, so the final look is the same.
const bodyAt=(()=>{const b=/<body\b[^>]*>/i.exec(s);return b?b.index+b[0].length:-1})();const moved=[];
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
  if(tag==='style'&&bodyAt>=0&&m.index>bodyAt){o+=s.slice(i,m.index);moved.push(m[0]+nb+e[0]);i=e.index+e[0].length;re.lastIndex=i;continue;}
  o+=s.slice(i,st)+nb;i=e.index;re.lastIndex=e.index+e[0].length;}
o+=s.slice(i);
if(moved.length){const b=/<body\b[^>]*>/i.exec(o);o=o.slice(0,b.index+b[0].length)+'\n'+moved.join('\n')+o.slice(b.index+b[0].length);}
o=o.replace(/^(<!DOCTYPE[^>]*>\r?\n?)/i,'$1'+NOTE);if(o.indexOf(NOTE)<0)o=NOTE+o;
fs.writeFileSync(out,o);
const kb=n=>Math.round(n/1024)+' KB';
console.log('index.html made: '+ns+' scripts and '+nc+' styles made smaller, '+moved.length+' styles moved to the top of <body>. Size '+kb(s.length)+' -> '+kb(o.length)+', download (gzip) '+kb(zlib.gzipSync(s).length)+' -> '+kb(zlib.gzipSync(o).length));
})().catch(e=>{console.error('Build stopped, index.html NOT changed: '+e.message);process.exit(1);});
