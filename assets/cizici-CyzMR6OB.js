var e={eclipse:`
vec3 efekt(vec2 u){
  float d = der(u), yer = .30*(1.-u.y) + .20*(1.-d) + .50*u.x;   // 1: önce değişir
  float t = yum(ls(0.,1., mix(p,yum(p),.35)*2.1 - (1.-yer)*1.1));
  vec3 a = al(A,u,0.), b, c;
  if (bv < .5) { float l = isik(a); b = mix(a, vec3(l), .35)*vec3(.16,.24,.46); c = mix(a, vec3(l), .15)*vec3(.98,.60,.46); }
  else { b = al(B,u,0.); if (cv < .5) return mix(b,a,t); c = al(C,u,0.); }
  return t < .5 ? mix(b,c,yum(t*2.)) : mix(c,a,yum(t*2.-1.));
}`,plane:`
float genis(vec2 u){
  if (dv < .5) return smoothstep(.25,1.1,u.y)*.55;
  float t = 0.;
  for (float i=0.; i<20.; i++){ vec2 k = vec2(cos(i*ALTIN), sin(i*ALTIN))*sqrt((i+.5)/20.)*.034*vec2(1.,R.x/R.y); t += clamp(textureLod(D, fit(clamp(u+k,0.,1.)), 4.).r/.72,0.,1.)/20.; }
  return t;
}
vec3 efekt(vec2 u){
  float e = pow(1.-p, 2.6);
  if (e < .0004) return al(A,u,0.);
  vec2 c = vec2(.5,.62), s = u;
  for (int i=0; i<7; i++){ float z = genis(s); s = mix(s, c + (u-c)/(1.+e*(.12+.46*z)) + vec2(-.09*z,.015*z)*e, .8); }
  return al(A, s, 0.);
}`,ink:`
vec3 efekt(vec2 u){
  float f = mix(.86, .0, yum(ls(.12,.86,p))), ac = 1.-yum(ls(.45,1.,p));
  if (ac < .002) return al(A,u,0.);
  float mx = R.y*.07*ac, don = h1(floor(u*R))*.9, tx = float(textureSize(A,0).x)/R.x, l = tek(D)+1.5, dc = derin(u,l), w = 0.;
  vec3 t = vec3(0.);
  for (float i=0.; i<96.; i++){
    float r = sqrt((i+.5)/96.);
    vec2 s = u + vec2(cos(i*ALTIN+don), sin(i*ALTIN+don))*r*mx/R;
    float d = derin(s,l), coc = clamp(abs(d-f)*1.15,0.,1.);
    coc = mix(coc, min(coc, clamp(abs(dc-f)*1.15,0.,1.)+.02), smoothstep(-.12,.0,dc-d));
    vec3 a = al(A, s, log2(max(1., mx*coc*tx*.24)));
    float g = smoothstep(-.06,.06, coc - r)*(1.+ 9.*pow(isik(a),2.5)) + .0006;
    t += a*g; w += g;
  }
  return t/w;
}`,koi:`
vec3 efekt(vec2 u){
  vec2 y = u*R-P; y.y *= 1.7;
  float r = length(y)/R.x, e = mix(p, 1.-pow(1.-p,3.), .35)*1.30 - .06, x = r-e;
  float son = (1.-yum(ls(.70,1.,p)))*yum(ls(.0,.10,p)), zar = exp(-pow(x/.060,2.)) + .55*exp(-pow((x+.12)/.060,2.));
  float dal = sin(x*52.)*zar*son;
  vec2 yon = normalize(y+1e-4)*vec2(1.,.6)*dal;
  vec3 c = vec3(al(A, u - yon*.019, 0.).r, al(A, u - yon*.017, 0.).g, al(A, u - yon*.015, 0.).b);
  float tepe = pow(max(0., sin(x*52.+.9)),7.)*zar*son;
  return c*(1.+cos(x*52.)*zar*son*.30) + mix(lin(renk),vec3(1.),.45)*tepe*.16;
}`},t=t=>e[t]?`#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D A,B,C,D;
uniform vec2 R,F,P;            // tuval (piksel), resmin tutulan yeri, profil fotoğrafının ortası (piksel)
uniform float ia,p,bv,cv,dv;   // resmin en/boy oranı; B, C, D var mı
uniform vec3 renk;
const float ALTIN = 2.39996323;
vec2 fit(vec2 u){ float ra = R.x/R.y; vec2 s = ra > ia ? vec2(1., ia/ra) : vec2(ra/ia, 1.); return u*s + (1.-s)*F; }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
// Resim ekrandan büyükse tarayıcının küçültmesine yakın bir basamaktan okunur
float tek(sampler2D s){ vec2 t = vec2(textureSize(s,0)); float ra = R.x/R.y; return max(0., log2(ra > ia ? t.x/R.x : t.y/R.y) - .5); }
vec3 al(sampler2D s, vec2 u, float lod){ return lin(textureLod(s, fit(u), max(lod, tek(s))).rgb); }
float derin(vec2 u, float lod){ return dv < .5 ? smoothstep(.30,1.05,u.y)*.9 : clamp(textureLod(D, fit(clamp(u,0.,1.)), lod).r/.72, 0., 1.); }
float der(vec2 u){ return derin(u, 0.); }
float ls(float a,float b,float x){ return clamp((x-a)/(b-a),0.,1.); }
float yum(float x){ return x*x*(3.-2.*x); }
float h1(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
float isik(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
`+e[t]+`
void main(){
  vec3 c = mix(efekt(v), al(A,v,0.), smoothstep(.965,1.,p));
  o = vec4(pow(max(c,0.), vec3(1./2.2)) + (h1(v*R+p)-.5)/255., 1.);
}`:null,n=1500,r=null,i=0,a=0,o=new Map,s=new Map;function c(){r?.getExtension(`WEBGL_lose_context`)?.loseContext(),r=null,o.clear(),s.clear()}function l(){return clearTimeout(a),i++,r?.isContextLost()&&c(),r||((r=document.createElement(`canvas`).getContext(`webgl2`,{antialias:!1,alpha:!1,preserveDrawingBuffer:!0,failIfMajorPerformanceCaveat:!0}))?(r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0),r):null)}function u(){--i||(a=window.setTimeout(c,n))}async function d(e,n){let r=t(n),i=e.createProgram();if(!r||!i)return null;for(let[t,n]of[[e.VERTEX_SHADER,`#version 300 es
in vec2 k; out vec2 v;
void main(){ v = vec2(k.x*.5+.5, .5-k.y*.5); gl_Position = vec4(k,0,1); }`],[e.FRAGMENT_SHADER,r]]){let r=e.createShader(t);if(!r)return null;e.shaderSource(r,n),e.compileShader(r),e.attachShader(i,r)}e.bindAttribLocation(i,0,`k`),e.linkProgram(i);let a=e.getExtension(`KHR_parallel_shader_compile`);for(;a&&!e.isContextLost()&&!e.getProgramParameter(i,a.COMPLETION_STATUS_KHR);)await new Promise(e=>setTimeout(e,8));return e.getProgramParameter(i,e.LINK_STATUS)?i:null}function f(e,t){let n=s.get(t);return n||(n=(async()=>{let n=new Image;n.src=t,await n.decode();let r=e.createTexture();return e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),{t:r,oran:n.naturalWidth/n.naturalHeight}})(),s.set(t,n)),n}async function p(e,{a:t,b:n,c:r,d:i},a){let[s,...c]=await Promise.all([function(e,t){let n=o.get(t);return n||o.set(t,n=d(e,t)),n}(e,a),...[t,n??t,r??t,i??t].map(t=>f(e,t))]);return s&&!e.isContextLost()?{p:s,u:t=>e.getUniformLocation(s,t),doku:c}:null}function m(e,t,{tuval:n,kaynak:r,odak:i,renk:a,foto:o},s){let[c,l]=[n.width,n.height],u=n.getContext(`2d`);if(!u||!c||!l)return;(e.canvas.width!==c||e.canvas.height!==l)&&([e.canvas.width,e.canvas.height]=[c,l]),e.viewport(0,0,c,l),e.useProgram(t.p),t.doku.forEach((n,r)=>{e.activeTexture(e.TEXTURE0+r),e.bindTexture(e.TEXTURE_2D,n.t),e.uniform1i(t.u(`ABCD`[r]),r)}),u.fillStyle=a;let d=String(u.fillStyle);e.uniform3f(t.u(`renk`),...[1,3,5].map(e=>(parseInt(d.slice(e,e+2),16)||0)/255)),e.uniform2f(t.u(`R`),c,l),e.uniform2f(t.u(`F`),i[0],i[1]),e.uniform2f(t.u(`P`),o[0]*c,o[1]*l),e.uniform1f(t.u(`ia`),t.doku[0].oran),e.uniform1f(t.u(`p`),s);for(let n of[`b`,`c`,`d`])e.uniform1f(t.u(`${n}v`),+!!r[n]);e.drawArrays(e.TRIANGLES,0,3),u.drawImage(e.canvas,0,0)}function h(e,t=1){let n=Math.min(1.5,devicePixelRatio||1)*t;[e.width,e.height]=[Math.round(e.clientWidth*n),Math.round(e.clientHeight*n)]}async function g(e,t,n){let r=l();try{let i=r&&await p(r,e.kaynak,t);return!r||!i||!e.tuval.isConnected?!1:(h(e.tuval),m(r,i,e,n),!0)}catch{return!1}finally{u()}}function _(e,t,n,{basladi:r,bitti:i}){let a=!1,o=0,s=()=>{a||(a=!0,cancelAnimationFrame(o),u(),i())},c=l();return(async()=>{let i=c&&await p(c,e.kaynak,t).catch(()=>null);if(a)return;if(!c||!i||!e.tuval.isConnected)return s();h(e.tuval);let l=0,u=0,d=0,f=t=>{if(a)return;if(c.isContextLost()||!e.tuval.isConnected)return s();l||=t,u&&t-u>34&&++d===5&&h(e.tuval,.6),u=t;let p=Math.min(1,(t-l)/n);m(c,i,e,p),p===0&&r?.(),p<1?o=requestAnimationFrame(f):s()};o=requestAnimationFrame(f)})(),s}export{g as kare,_ as oyna};