// Membuat 3 tingkat detail lalu mengemas tiap tokoh menjadi satu berkas .js (bisa dibuka lewat file:// maupun web).
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {pathToFileURL} from 'url';
const [,,dir,out,npm,...nama]=process.argv;const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(npm,'node_modules/meshoptimizer/index.js')).href).catch(()=>createRequire(path.join(npm,'x.js'))('meshoptimizer'));await S.ready;
fs.mkdirSync(out,{recursive:true});
for(const n of nama){const r=e=>fs.readFileSync(path.join(dir,n+'.'+e)),b=e=>{const x=r(e);return x.buffer.slice(x.byteOffset,x.byteOffset+x.length)};
  const m=JSON.parse(r('json')),P=new Float32Array(b('Pf')),fo=new Uint32Array(b('Fo')),fa=new Uint32Array(b('Fa')),L=[],bag=[];let off=0;
  for(const [a,c,e] of[[1,1,0],[.26,.4,.02],[.07,.16,.06]]){const s=(f,k)=>k===1?f:S.simplify(f,P,3,Math.floor(f.length*k/3)*3,e*3,[])[0];const o=s(fo,a),h=s(fa,c);L.push([off,o.length,off+o.length,h.length]);bag.push(o,h);off+=o.length+h.length}
  if(m.nv>65535)throw Error('terlalu banyak titik');const I=new Uint16Array(off);let q=0;for(const x of bag){I.set(x,q);q+=x.length}
  const s64=x=>Buffer.from(x.buffer?new Uint8Array(x.buffer,x.byteOffset,x.byteLength):x).toString('base64');
  const o={...m,L,P:s64(r('P')),N:s64(r('N')),U:s64(r('U')),I:s64(r('I')),W:s64(r('W')),R:s64(r('R')),F:s64(I),tex:'data:image/webp;base64,'+r('webp').toString('base64'),nor:'data:image/webp;base64,'+fs.readFileSync(path.join(dir,n+'_n.webp')).toString('base64')};
  const js='(window.ORANG??={})['+JSON.stringify(n)+']='+JSON.stringify(o)+';\n';fs.writeFileSync(path.join(out,n+'.js'),js);console.log(n,'lod',L.map(l=>(l[1]+l[3])/3|0).join('/'),(js.length/1048576).toFixed(2)+' MB')}
