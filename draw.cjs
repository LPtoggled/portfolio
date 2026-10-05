// Orthographic line drawing. X across the bumper, Y from bumper to rear, Z upwards.
const fs=require('fs')
const ink='#181917', paper='#fffdf5',al='#deded5',mid='#a9aba4',dark='#40423f',signal='#ff5424'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const pos=(x,y,z)=>[x+y-190,(x-y)/2-z].join(' ')
const g=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>'
const at=(x,y,z,s)=>g('translate('+pos(x,y,z)+')',s)
const front=(x,y,z,s)=>at(x,y,z,g('matrix(1 .5 0 -1 0 0)',s))
const side=(x,y,z,s)=>at(x,y,z,g('matrix(1 -.5 0 -1 0 0)',s))
const top=(x,y,z,s)=>at(x,y,z,g('matrix(1 .5 1 -.5 0 0)',s))
const rect=(x,y,w,h,fill,r=1,sw=1.8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke-width="'+sw+'"/>'
const dot=(x,y,r,fill=ink,sw=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+sw+'" fill="'+fill+'"/>'
const line=(d,w=1,stroke=ink,fill='none')=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'"/>'
const screw=(x,y)=>dot(x,y,3,paper,1.35)+dot(x,y,1,ink,.5)
const box=(x,y,z,w,d,h,t=paper,f=al,s=mid)=>front(x,y,z,rect(0,0,w,h,f,0))+side(x+w,y,z,rect(0,0,d,h,s,0))+top(x,y,z+h,rect(0,0,w,d,t,0))
const defs='<defs><pattern id="h" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#181917" stroke-width="1"/></pattern><g id="wheel">'+
// rubber tread blocks and rim
g('matrix(1 -.5 0 1 0 0)',dot(-30,-30,45)+line('M-62 2l30 30 64-64-30-30Z',1,ink,ink)+
repeat(18,i=>{const a=i*Math.PI/9,x=45*Math.cos(a),y=45*Math.sin(a);return line('M'+(x-30)+' '+(y-30)+'l30 30',c(i),i%2?'#9c9f96':paper)})+
dot(0,0,45,ink,2)+dot(0,0,41,dark,1)+dot(0,0,35,ink)+
repeat(12,i=>g('rotate('+i*30+')',rect(-6,34,12,12,ink,3,1)+line('M-5 42L4 45',1,mid)))+
dot(0,0,30,paper,2)+dot(0,0,26,mid)+dot(0,0,22,ink)+
repeat(8,i=>g('rotate('+i*45+')',line('M-3 8L-4 25 4 25 3 8Z',1.2,ink,al)+dot(0,21,1.5)))+
dot(0,0,13,paper,1.8)+dot(0,0,9,signal,1.4)+dot(0,0,4))+'</g></defs>'
function c(i){return i%2?1.8:1}
const wheel=(x,y)=>at(x,y,46,'<use href="#wheel"/>')
let s=wheel(0,148)+wheel(0,41)+box(0,0,30,190,190,52,mid,dark,ink)
s+=side(190,0,31,rect(0,0,190,50,al)+repeat(12,i=>dot(6+i*16,7,3))+repeat(3,i=>rect(44+i*32,16,23,25,ink,5)))
s+=front(0,-1,31,rect(0,0,190,51,al)+repeat(3,i=>rect(5+i*62,4,56,42,ink,6)))
// guard plate
s+=box(-4,-6,76,198,202,10)+top(-4,-6,86,repeat(13,i=>dot(9+i*15,5,2.2)+dot(193,9+i*15,2.2))+rect(18,17,162,164,ink,10))
s+=box(17,-8,23,156,7,48,signal,signal,ink)+front(17,-8,23,screw(6,6)+screw(150,42)+screw(6,42)+screw(150,6)+
'<text transform="translate(78 10) scale(1 -1)" font-family="Arial,sans-serif" font-weight="900" letter-spacing="1" font-size="39" text-anchor="middle" fill="#171815" stroke-width="1.6">19498</text>')
s+=wheel(222,148)+wheel(222,41)
// internal electronics
s+=box(12,85,86,161,85,46,al,ink,dark)+box(24,20,86,137,58,35,dark,dark,al)
s+=front(24,20,86,repeat(7,i=>rect(i*14+4,5,10,14,mid,1,1))+rect(104,5,28,13,ink)+dot(114,11,3,signal)+dot(125,11,3,paper))
s+=top(24,20,121,repeat(7,i=>rect(i*12+7,9,7,40,paper))+rect(100,14,27,32,signal))
const wire=d=>line(d,7,ink)+line(d,4,signal)
s+=wire('M-123 -95C-155 -124 -130 -161 -95 -123 S-80 -107 -72 -109')+wire('M-109 -89C-115 -134 -54 -104 -73 -149')+wire('M-88 -78C-71 -116 -25 -49 4 -89 S60 -91 69 -63')+wire('M-81 -71C-77 -98 -18 -27 20 -83 S74 -70 85 -59')
// towers and trusses
for(let x of [8,169]) for(let y of [12,163]){
 s+=box(x,y,86,12,12,71)+front(x,y,86,repeat(5,i=>dot(6,8+i*14,2.5)))
}
s+=side(185,9,86,line('M0 4L57 62H74L16 4H0ZM87 4L151 62H166L103 4Z',1.8,ink,al)+rect(0,0,167,11,paper)+repeat(12,i=>dot(i*14+6,5.5,2.6)))
s+=box(15,45,148,170,136,9,paper,mid,dark)+top(15,45,157,repeat(11,i=>dot(7+15.5*i,5,2.3)+dot(7+15.5*i,131,2.3))+repeat(3,i=>rect(119+i*14,21,8,90,ink,4)))
s+=box(4,4,140,188,23,14,paper,al,mid)+front(4,4,140,repeat(13,i=>dot(i*14+9,7,3.1)))
s+=top(4,4,154,repeat(4,i=>rect(12+i*44,8,29,7,ink,4))+screw(6,11)+screw(181,11))
// raised optical sensor with cable loom
s+=wire('M33 -165C55 -272 175 -209 147 -145Q130 -109 114 -136')
s+=wire('M30 -174C72 -251 163 -199 132 -150Q126 -141 120 -141')
s+=box(34,69,157,96,61,10,signal,signal,dark)+box(51,82,167,65,33,24,al,dark,ink)
s+=box(28,57,188,110,65,54,signal,signal,'#d83c17')
s+=side(138,57,188,repeat(5,i=>rect(10+9*i,15,4,25,ink,2,1))+screw(6,7)+screw(59,47))
s+=top(28,57,242,screw(6,6)+screw(104,6)+screw(6,59)+screw(104,59)+repeat(4,i=>rect(65+i*7,18,3,29,ink,1,0)))
s+=front(28,57,188,rect(4,4,102,46,ink,8)+screw(10,11)+screw(99,39)+dot(34,27,24,paper,2)+dot(34,27,20,dark)+dot(34,27,15,ink)+dot(34,27,11,dark)+dot(31,31,4,paper,0)+dot(39,22,2,paper,0)+dot(75,27,11,mid)+dot(75,27,8,ink)+dot(73,30,2.5,paper,0)+dot(96,20,3,signal))
s+=at(43,163,157,line('M0 0v-69',5)+line('M0 -56v-18',7)+rect(-5,-14,10,14,mid))
// cable at rear
s+=wire('M131 -104Q176 -121 166 -69T125 -25')
fs.writeFileSync('p/image/rover.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="-235 -304 480 408" stroke="'+ink+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+defs+s.replace(/-?\d+\.\d{4,}/g,x=>Number(x).toFixed(2))+'</svg>')
