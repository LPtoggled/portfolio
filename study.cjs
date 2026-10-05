const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try {
const p=await b.newPage({viewport:{width:1500,height:820}})
p.on('console',m=>console.log(m.text().slice(0,200)))
p.on('pageerror',m=>console.error(m.message))
let src=fs.readFileSync('p/knot.js','utf8').replace('gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;', 'gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {console.error(gl.getShaderInfoLog(shader));return null;}')
const variants = [
 [],['.685,.57','.64,.64','0.04','0.0'],['.685,.57','.78,.46','0.04','0.0','t*1.0','t*1.5'],
 ['0.23, -0.24','0.09, -0.13'], ['.685,.57','.71,.59','0.04','0.065','t*1.0','t*-1.0','0.23, -0.24','0.17, -0.12'], ['.685,.57','.78,.50','0.04','0.0','t*1.0','t*-1.5','0.23, -0.24','0.12, -0.14']
]
await p.setContent('<style>body,figure{margin:0}body{display:grid;grid-template-columns:repeat(3,500px);background:#f9f8fc}canvas{display:block;width:500px;height:400px}figure:nth-child(n+4){background:#17151d}button{display:none}</style>'+variants.map((_,i)=>'<figure class="knot k'+i+'"><canvas></canvas><button class="spin"></button><button class="reset"></button></figure>').join(''))
for(let i=0;i<variants.length;i++){
 let text=src.replace("'.knot'","'.k"+i+"'")
 const args=variants[i]
 for(let j=0;j<args.length;j+=2)text=text.replaceAll(args[j],args[j+1])
 await p.addScriptTag({content:text})
}
await p.waitForTimeout(500)
await p.screenshot({path:'study.png'})
console.log('study ready')
}finally{await b.close()}})()
