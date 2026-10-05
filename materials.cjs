const fs = require('node:fs')
let src=fs.readFileSync('study.cjs','utf8')
let variants=[[],[],[],[],[],[]]
src=src.slice(0,src.indexOf('const variants'))+'const variants = '+JSON.stringify(variants)+'\n'+src.slice(src.indexOf('await p.setContent'))
src=src.replace("await p.addScriptTag({content:text})","await p.addScriptTag({content:material(text,i)})").replace("'study.png'","'materials.png'")
eval(src)
function material(s,i){
 const twist=[1,1,1,1,-1,1][i]
 let recipe = `
    float light = smoothstep(-.61,1.,dot(n,key));
    float rim = pow(1.-abs(n.z),2.);
    vec3 violet = mix(vec3(.09,.016,.235),vec3(.52,.21,1.),light);
    violet = mix(violet,vec3(.88,.83,1.),pow(light,3.)*.8);
    float sky = dot(r,normalize(vec3(-.36,.9,.29)));
    violet += vec3(.20,.22,.24)*smoothstep(.47,.8,sky);
    violet += vec3(.26,.26,.28)*softbox(sky-.56,.055);
    float bounce = dot(r,normalize(vec3(.54,-.72,-.45)));
    violet += vec3(.28,.145,.55)*smoothstep(.6,.92,bounce);
    violet += vec3(.34,.24,.40)*softbox(bounce-.86,.044);
    violet += vec3(.44,.37,.74)*rim;
    float v = uv.x*6.283185;
    float u = uv.y*6.283185;
    float a = v - u*${['0.','1.','2.','1.0','-2.','0.'][i]};
 `
 const strands = `
    float f = a * ${[10,12,20,36,48,80][i]}.;
    float fade = 1.-smoothstep(.8,3.5,fwidth(f));
    float facet = sin(f);
    violet *= 1.-.27*fade*pow(.5+.5*facet,5.);
    violet += vec3(.3,.22,.28)*fade*pow(.5+.5*sin(f-1.),7.);
 `
 if(i===0||i===1||i===2)recipe+=`
    float f = a * ${[5,7,8][i]}.;
    float fade = 1.-smoothstep(.8,3.5,fwidth(f));
    violet *= 1.-.32*fade*pow(.5+.5*sin(f),20.);
    violet += vec3(.50,.44,.57)*fade*pow(.5+.5*sin(f-.5),28.);
    violet += vec3(.32,.29,.49)*fade*pow(.5+.5*sin(f+1.),40.);
 `
 else recipe+=strands
 recipe+=`
    violet *= mix(vec3(.06,.01,.12),vec3(1.),pow(relief,1.5));
    color = vec4(violet,1.);
 `
 s=s.slice(0,s.indexOf('    float light'))+recipe+s.slice(s.indexOf('  }`;\n\n  function renderer'))
 s=s.replace('out float relief;', 'out float relief; out vec2 uv;').replace('in float relief;', 'in float relief; in vec2 uv;').replace('normal = orient(n);','normal = orient(n); uv=vec2(v/tau,u);')
 s=s.replace('.685,.57','.711,.57').replace('0.04','0.055').replace('t*1.0','t*'+twist+'.0').replace('0.23, -0.24','0.13, -0.145').replace('turn(-0.32)','turn(-0.27)')
 return s
}
