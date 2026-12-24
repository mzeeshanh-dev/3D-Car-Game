// Runs after vite build. Compresses the model files, which static hosts send
// uncompressed, and writes the service worker with a hash of every file.
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {readFile,readdir,writeFile} from 'node:fs/promises'
import {join,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=new URL('../dist/',import.meta.url),here=n=>new URL(n,root)
const list=async()=>(await readdir(fileURLToPath(root),{recursive:true,withFileTypes:true})).filter(e=>e.isFile())
  .map(e=>relative(fileURLToPath(root),join(e.parentPath,e.name)).replaceAll('\\','/')).sort()
let before=0,after=0
for(const name of await list()){
  if(!/^(models|surface)\/.*\.(bin|car|glb)$/.test(name))continue
  const raw=await readFile(here(name)),z=gzipSync(raw,{level:9})
  before+=raw.length;after+=Math.min(raw.length,z.length)
  if(z.length<raw.length*.95)await writeFile(here(name+'.z'),z)
}
const names=await list(),packed=names.filter(n=>n.endsWith('.z')).map(n=>n.slice(0,-2))
const html=(await readFile(here('index.html'),'utf8')).replace('</head>','  <script type="application/json" id="shahrah-packed">'+JSON.stringify(packed)+'</script>\n</head>')
await writeFile(here('index.html'),html)
const files={}
for(const name of names)if(name!=='sw.js'&&!name.startsWith('plates/'))files[name]=createHash('sha256').update(await readFile(here(name))).digest('hex').slice(0,12)
await writeFile(here('sw.js'),(await readFile(new URL('sw.js',import.meta.url),'utf8')).replace('__FILES__',()=>JSON.stringify(files)))
console.log('Models',(before/1e6).toFixed(1),'MB to',(after/1e6).toFixed(1),'MB.',Object.keys(files).length,'files in the offline list')
