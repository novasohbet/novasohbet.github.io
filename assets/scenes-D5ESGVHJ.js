import{Sn as e}from"./main-DM-q0wKq.js";var t=`#version 300 es
in vec2 a_pos;
void main(){gl_Position=vec4(a_pos,0.,1.);}`,n=`#version 300 es
precision highp float;
out vec4 o;
uniform vec2 u_res;
uniform float u_time,u_int;
uniform vec3 u_bg,u_brand,u_acc,u_sec;
float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.7;a*=.5;}return s;}
`,r=`
void main(){vec2 u=gl_FragCoord.xy/u_res;vec2 p=(u-.5)*vec2(u_res.x/u_res.y,1.);vec3 c=scene(u,p,u_time);
c+=(h(gl_FragCoord.xy+fract(u_time))-.5)/255.;o=vec4(mix(u_bg,c,u_int),1.);}`,i={ember:`
vec3 scene(vec2 u,vec2 p,float t){
float w=fb(vec2(p.x*1.6,p.y*1.1-t*.05));
vec3 c=mix(u_bg,u_brand,smoothstep(.75,-.15,u.y+w*.35-.1)*.62);
c=mix(c,u_sec,smoothstep(.34,-.1,u.y+w*.22)*.4);
for(int i=0;i<3;i++){float k=float(i);vec2 q=p*(5.+k*3.)+vec2(sin(t*.2+k)*.5,-t*(.28+k*.12));vec2 g=floor(q);vec2 r=vec2(h(g+k*7.),h(g+k*7.+3.1));
vec2 d=fract(q)-.5-(r-.5)*.7-vec2(sin(t*(.5+r.x)+r.y*6.3)*.12,0.);float on=step(.66,h(g+11.+k));
float s=on*(smoothstep(.15-k*.02,0.,length(d))*.55+smoothstep(.05,.02,length(d)))*(.55+.45*sin(t*2.*r.y+r.x*9.))*smoothstep(1.05,.2,u.y);
c=mix(c,mix(u_brand,u_acc,r.x),clamp(s,0.,1.));}
return c;}`,summit:`
vec3 scene(vec2 u,vec2 p,float t){
vec2 s=vec2(.34*u_res.x/u_res.y*.9,.13+sin(t*.05)*.015);float d=length(p-s);
vec3 c=mix(u_bg,u_sec,smoothstep(.1,.9,u.y)*.1);
c=mix(c,u_brand,smoothstep(.75,.1,d)*.22);
c=mix(c,u_brand,smoothstep(.232,.226,d)*.92);
for(int i=0;i<4;i++){float k=float(i);float x=p.x*(1.1+k*.55)+k*13.7+t*(.004+k*.003);
float r=fb(vec2(x*1.5,k*3.))*.62+abs(n(vec2(x*5.,k))-.5)*.12;float y=.18-k*.17+r*.5-.12;
float m=smoothstep(y+.004,y-.004,p.y);
float mist=smoothstep(y-.34,y,p.y+fb(vec2(p.x*2.+t*.02,k))*.1);
vec3 ink=mix(u_bg,mix(u_sec,u_acc,.12),.2+k*.15);
c=mix(c,mix(u_bg,ink,mist),m);}
return c;}`,orbit:`
vec3 scene(vec2 u,vec2 p,float t){
vec2 q=p-vec2(.28*u_res.x/u_res.y,-.04);float a=.42;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.y*=2.1;
float r=length(q);vec3 c=mix(u_bg,u_brand,smoothstep(.62,0.,r)*.34);
vec2 g=fract(gl_FragCoord.xy/u_res.y*46.)-.5;c=mix(c,u_brand,smoothstep(.09,.04,length(g))*.16*smoothstep(1.2,.2,r));
for(int i=0;i<5;i++){float k=float(i);float R=.17+k*.17;float px=2.2/u_res.y;
c=mix(c,mix(u_brand,u_sec,k/4.),smoothstep(px*1.6,px*.3,abs(r-R))*(.62-k*.08));
float w=t*(.16-k*.022)*(mod(k,2.)*-2.+1.)+k*2.1;vec2 z=vec2(cos(w),sin(w))*R;vec2 e=(q-z)*vec2(1.,1./2.1);
float s=.013+.008*h(vec2(k,2.));c=mix(c,mod(k,2.)<.5?u_brand:u_sec,smoothstep(s*3.6,0.,length(e))*.35);
c=mix(c,mod(k,2.)<.5?u_acc:u_sec,smoothstep(s,s-px*1.5,length(e)));}
c=mix(c,u_brand,smoothstep(.062,.056,length((p-vec2(.28*u_res.x/u_res.y,-.04)))));
return c;}`,aurora:`
vec3 scene(vec2 u,vec2 p,float t){vec3 c=u_bg;
for(int i=0;i<3;i++){float k=float(i);float x=p.x*(1.1+k*.35)+k*4.;
float y=.12+k*.12+(fb(vec2(x+t*.05,k*2.+t*.03))-.5)*.62;float d=p.y-y+.1;
float ray=.55+.45*n(vec2(x*13.+t*.12,k*5.));
float v=smoothstep(-.03,.03,d)*exp(-max(d,0.)*(4.6-k))*ray;
c=mix(c,k<.5?u_brand:k<1.5?u_sec:u_acc,clamp(v*.72,0.,1.));}
return mix(c,u_bg,smoothstep(.2,-.5,p.y)*.6);}`,tide:`
vec3 scene(vec2 u,vec2 p,float t){vec3 c=mix(u_bg,u_sec,smoothstep(.9,.2,u.y)*.1);
for(int i=0;i<5;i++){float k=float(i);float y=.16-k*.135+sin(p.x*(2.1+k*.5)+t*(.16+k*.05)+k*1.7)*.045+sin(p.x*(4.7-k*.4)-t*.12+k)*.02;
float m=smoothstep(y+.003,y-.003,p.y);
vec3 w=mix(u_sec,u_brand,k/4.);
c=mix(c,mix(c,w,.3),m);c=mix(c,u_acc,smoothstep(.005,.0,abs(p.y-y))*.34);}
return c;}`,dust:`
vec3 scene(vec2 u,vec2 p,float t){float f=fb(p*1.7+vec2(t*.012,3.));
vec3 c=mix(u_bg,u_brand,smoothstep(.4,.7,f)*.5);c=mix(c,u_sec,smoothstep(.4,.72,fb(p*1.3-vec2(t*.01,7.)))*.5);
for(int i=0;i<3;i++){float k=float(i);vec2 q=p*(9.+k*8.)+vec2(t*(.03+k*.02),k*5.);vec2 g=floor(q);vec2 r=vec2(h(g+k),h(g+k+5.3));
float b=step(.7,r.x)*(.45+.55*sin(t*(.4+r.y)+r.x*40.));float d=length(fract(q)-.5-(r-.5)*.6);
c=mix(c,r.y>.75?u_brand:mix(u_acc,vec3(dot(u_bg,vec3(.33))<.5?1.:.1),.7),clamp(b*(smoothstep(.13-k*.02,0.,d)*.5+smoothstep(.045,.02,d)),0.,1.));}
return c;}`,rain:`
vec3 scene(vec2 u,vec2 p,float t){vec3 c=mix(u_bg,u_brand,smoothstep(.2,1.1,u.y+fb(p*1.4+t*.02)*.4)*.24);
for(int i=0;i<4;i++){float k=float(i);vec2 b=vec2(h(vec2(k,1.))*2.-1.,h(vec2(k,2.))*.5-.42);c=mix(c,k<1.5?u_brand:u_sec,smoothstep(.2+k*.03,0.,length(p-b*vec2(.8,1.)))*.3);}
for(int i=0;i<3;i++){float k=float(i);vec2 q=vec2(p.x+p.y*.16,p.y);q*=vec2(26.+k*18.,2.2+k*.8);float id=floor(q.x);q.y+=t*(1.5+k*.5)+h(vec2(id,k))*9.;
float e=h(vec2(id,floor(q.y)+k*3.));vec2 f=fract(q);float s=step(.62,e)*smoothstep(.12,.0,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.55,f.y);
c=mix(c,u_acc,s*(.42-k*.09));}
return c;}`,ink:`
vec3 scene(vec2 u,vec2 p,float t){vec2 a=vec2(fb(p*1.5+t*.03),fb(p*1.5+vec2(5.2,1.3)-t*.025));
vec2 b=vec2(fb(p*1.5+a*2.4+vec2(1.7,9.2)+t*.02),fb(p*1.5+a*2.4+vec2(8.3,2.8)));float f=fb(p*1.5+b*2.6);
vec3 c=mix(u_bg,u_brand,smoothstep(.38,.68,f)*.72);c=mix(c,u_sec,smoothstep(.36,.66,b.x)*.5);
return mix(c,u_acc,smoothstep(.014,0.,abs(f-.5))*.25);}`},a=e=>n+i[e]+r,o=921600;function s(e,n){let r=e.createProgram(),i=[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a(n)]].map(([t,n])=>{let i=e.createShader(t);return i?(e.shaderSource(i,n),e.compileShader(i),e.attachShader(r,i),i):null});return e.linkProgram(r),i.forEach(t=>t&&e.deleteShader(t)),e.getProgramParameter(r,e.LINK_STATUS)?r:(e.deleteProgram(r),null)}function c(e,t){e.useProgram(t),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let n=e.getAttribLocation(t,`a_pos`);return e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),Object.fromEntries([`u_res`,`u_time`,`u_int`,`u_bg`,`u_brand`,`u_acc`,`u_sec`].map(n=>[n,e.getUniformLocation(t,n)]))}function l(e,t,n,r,i,a){e.uniform2f(t.u_res,r,i),e.uniform1f(t.u_time,a),e.uniform1f(t.u_int,n.power),e.uniform3fv(t.u_bg,n.bg),e.uniform3fv(t.u_brand,n.brand),e.uniform3fv(t.u_acc,n.accent),e.uniform3fv(t.u_sec,n.second)}function u(t,n,r){let i=n,a=document.createElement(`canvas`);a.style.cssText=`position:absolute;inset:0;width:100%;height:100%`,t.append(a);let u=a.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:`low-power`}),d=null,f=``,p={},m=null,h=0,g=20+Math.random()*40,_=!1,v=!1,y=()=>!_&&!v&&!i.still&&i.speed>0&&!document.hidden&&!document.documentElement.hasAttribute(`data-cover`)&&document.hasFocus();function b(){m?.(),m=null,h=0}function x(){if(!u)return!1;if(f===i.id&&d)return!0;d&&u.deleteProgram(d),d=null;let e=s(u,i.id);return e?(d=e,f=i.id,p=c(u,e),!0):!1}function S(){if(!u||!d||v)return;let e=t.clientWidth,n=t.clientHeight;if(!e||!n)return;let r=Math.min(1,Math.sqrt(o/(e*n))),[s,c]=[Math.max(1,Math.round(e*r)),Math.max(1,Math.round(n*r))];(a.width!==s||a.height!==c)&&(a.width=s,a.height=c,u.viewport(0,0,s,c)),l(u,p,i,s,c,g),u.drawArrays(u.TRIANGLES,0,3)}function C(e){if(!y())return b();h&&(g+=Math.min(e-h,100)/1e3*i.speed),h=e,S()}function w(){_||v||(x()?y()?m||=(g>3600&&(g=20),e(C)):(b(),S()):(O(),r()))}let T=e=>{e.preventDefault(),v=!0,b()},E=()=>{v=!1,d=null,f=``,w()},D=new ResizeObserver(()=>!m&&S());function O(){_||(_=!0,b(),D.disconnect(),document.removeEventListener(`visibilitychange`,w),removeEventListener(`blur`,w),removeEventListener(`focus`,w),a.removeEventListener(`webglcontextlost`,T),a.removeEventListener(`webglcontextrestored`,E),u?.getExtension(`WEBGL_lose_context`)?.loseContext(),a.remove())}return D.observe(t),document.addEventListener(`visibilitychange`,w),addEventListener(`blur`,w),addEventListener(`focus`,w),a.addEventListener(`webglcontextlost`,T),a.addEventListener(`webglcontextrestored`,E),w(),{set(e){i=e,w(),m&&S()},stop:O,running:()=>!!m}}var d=null;function f(e,t,n){if(!d||d.gl.isContextLost()){let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{antialias:!1,preserveDrawingBuffer:!0,powerPreference:`low-power`});if(!t)return``;d={canvas:e,gl:t}}let{canvas:r,gl:i}=d;r.width=t,r.height=n,i.viewport(0,0,t,n);let a=s(i,e.id);return a?(l(i,c(i,a),e,t,n,42),i.drawArrays(i.TRIANGLES,0,3),i.deleteProgram(a),r.toDataURL(`image/webp`,.8)):``}export{u as mount,f as still};