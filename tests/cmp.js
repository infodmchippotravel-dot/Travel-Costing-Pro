const fs=require('fs'),{PNG}=require('pngjs'),pm=require('pixelmatch');
const A='shots_new',B='shots_old';const files=fs.readdirSync(A).filter(f=>f.endsWith('.png')).sort();let same=0;const diffs=[];
fs.mkdirSync('diffs',{recursive:true});
for(const f of files){if(!fs.existsSync(B+'/'+f)){diffs.push(f+' MISSING in old');continue;}
 const a=PNG.sync.read(fs.readFileSync(A+'/'+f)),b=PNG.sync.read(fs.readFileSync(B+'/'+f));
 if(a.width!==b.width||a.height!==b.height){diffs.push(`${f} SIZE new ${a.width}x${a.height} old ${b.width}x${b.height}`);continue;}
 const out=new PNG({width:a.width,height:a.height});const n=pm(a.data,b.data,out.data,a.width,a.height,{threshold:0.1});
 if(n===0){same++;continue;}
 let x0=1e9,y0=1e9,x1=0,y1=0;for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){const i=(y*a.width+x)*4;if(out.data[i]===255&&out.data[i+1]===0&&out.data[i+2]===0){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
 diffs.push(`${f} ${n}px in box x${x0}-${x1} y${y0}-${y1}`);fs.writeFileSync('diffs/'+f,PNG.sync.write(out));}
console.log('identical',same,'of',files.length);console.log(diffs.join('\n'));
