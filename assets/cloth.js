/* Live cloth: a height field of drapery folds plus a ripple simulation driven by the pointer,
   lit per pixel and textured with real PBespoke swatches. No libraries. */
(()=>{
const cv=document.querySelector('#cloth');if(!cv)return;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});
const flat=()=>{const f=()=>{cv.parentElement.style.background=`url(/assets/img/weave-${(window.PBcloth||['suit-01'])[0]}.webp) 0 0/220px`};f();document.addEventListener('cloth',f);cv.remove()};if(!gl)return flat();
const vs=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const fs=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform vec2 R;uniform float T,E0,E1,M,S;uniform sampler2D A,B,H;uniform vec3 K;
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1),vec2(127.1,311.7))))*43758.5453);
 return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fan(vec2 p,vec2 c,float k,float seed){ // folds that fall from one pin
 vec2 d=p-c;float r=length(d),a=atan(d.x,-d.y);
 a+=.16*(n1(vec2(a*3.+seed,r*1.3-T*.05))-.5)+.05*sin(r*2.2+seed-T*.22);
 float w=.5+.5*sin(a*k+seed);w=pow(w,1.55);
 return w*smoothstep(.0,1.1,r)*(.62+.38*n1(vec2(a*2.+seed*3.,1.)));}
float H0(vec2 p){float asp=R.x/R.y;
 vec2 a=vec2(asp*.80,1.34),b=vec2(-asp*.12,1.5);
 float x=smoothstep(.15,.9,p.x/asp+.22*(p.y-.5));
 float h=mix(fan(p,b,13.,1.7)*.85,fan(p,a,17.,.4),x);
 h+=.16*n1(p*1.7+vec2(T*.03,-T*.05));
 return h*.17+texture(H,v+(p/vec2(asp,1.)-v)).r*.16;}
void main(){float asp=R.x/R.y;vec2 p=vec2(v.x*asp,v.y);float e=2.2/R.y;
 float h=H0(p),hx=H0(p+vec2(e,0))-h,hy=H0(p+vec2(0,e))-h;
 vec2 g=vec2(hx,hy)/e;vec3 N=normalize(vec3(-g*1.25,1.));
 vec2 uv=(p+g*.024)*S;
 vec3 ta=texture(A,uv).rgb*E0,tb=texture(B,uv).rgb*E1;
 float m=smoothstep(M*1.5-.25,M*1.5,length((v-vec2(.78,.5))*vec2(asp,1.))/max(asp,1.)+.12*n1(p*5.));
 vec3 c=mix(tb,ta,m);c*=c; // to linear
 vec3 L=normalize(vec3(-.55,.62,.62));float d=dot(N,L);
 float key=max(d*.82+.18,0.);key*=key;
 float ao=smoothstep(-.02,.17,h);
 float rim=pow(1.-N.z,2.2);float sp=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),11.);
 vec3 col=c*(key*2.5+.10)*(.3+.7*ao)+K*(rim*.05*ao*ao*ao+sp*.018*ao);
 col=col/(1.+col*.55);col=sqrt(col);
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 o=vec4(col,1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return flat();
gl.useProgram(pr);const u=n=>gl.getUniformLocation(pr,n);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
const U={R:u('R'),T:u('T'),E0:u('E0'),E1:u('E1'),M:u('M'),S:u('S'),K:u('K')};gl.uniform1i(u('A'),0);gl.uniform1i(u('B'),1);gl.uniform1i(u('H'),2);
// ripple grid
const W=112,Hh=70;let a=new Float32Array(W*Hh),b=new Float32Array(W*Hh);
const ht=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ht);
const lin=gl.getExtension('OES_texture_float_linear');
for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
const upH=()=>{gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,W,Hh,0,gl.RED,gl.FLOAT,a)};upH();
const push=(x,y,f,r=4.6)=>{const cx=x*W,cy=(1-y)*Hh,q=Math.ceil(r*2);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const X=Math.round(cx+i),Y=Math.round(cy+j);if(X<1||Y<1||X>W-2||Y>Hh-2)continue;a[Y*W+X]+=f*Math.exp(-(i*i+j*j)/(r*r))}};
const step=()=>{for(let j=1;j<Hh-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;const l=(a[k-1]+a[k+1]+a[k-W]+a[k+W])*.5-b[k];b[k]=l*.968}
 for(let i=0;i<W;i++){b[i]=b[W+i]*.9;b[(Hh-1)*W+i]=b[(Hh-2)*W+i]*.9}for(let j=0;j<Hh;j++){b[j*W]=b[j*W+1]*.9;b[j*W+W-1]=b[j*W+W-2]*.9}[a,b]=[b,a]};
// swatches
const ani=gl.getExtension('EXT_texture_filter_anisotropic');const cache={};
const load=id=>cache[id]??=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,6);ok(t)};im.onerror=no;im.src=`/assets/img/weave-${id}.webp`});
const expo=L=>Math.min(1.75,(.30+L*.52)/Math.max(L,.12)); // lift dark cloth, calm pale cloth
let cur=null,next=null,mix=1,dirty=true;
const set=async(id,L,C,h)=>{const t=await load(id).catch(()=>null);if(!t)return;const q={t,e:expo(L),k:[.55+C*Math.cos(h*Math.PI/180)*2,.6,.62-C*Math.cos(h*Math.PI/180)*.8]};
 if(!cur){cur=next=q;mix=1}else{if(mix<1)cur=next;next=q;mix=still?1:0;if(still)cur=q;if(!still)push(.78,.5,-1.1,9)}dirty=true;cv.classList.add('on')};
document.addEventListener('cloth',e=>set(...e.detail));
if(window.PBcloth)set(...window.PBcloth);
let q=Math.min(devicePixelRatio||1,1.5),slow=0;
const size=()=>{const r=cv.getBoundingClientRect();cv.width=Math.max(2,r.width*q|0);cv.height=Math.max(2,r.height*q|0);dirty=true};size();new ResizeObserver(size).observe(cv);
// the hand
const host=cv.parentElement;let px=null,py=null;
host.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(px!==null&&!still){const s=Math.min(Math.hypot(x-px,y-py),.12),n=Math.ceil(s*40);for(let i=0;i<n;i++)push(px+(x-px)*i/n,py+(y-py)*i/n,-(.10+s*1.6)*(e.buttons?1.7:1)*(.55),4.2)}px=x;py=y},{passive:true});
host.addEventListener('pointerleave',()=>{px=null});
host.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,label,input')||still)return;const r=cv.getBoundingClientRect();push((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,-1.5,6)},{passive:true});
let vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);
let last=0,time=8;
const frame=t=>{requestAnimationFrame(frame);if(!vis||!cur||document.hidden){last=t;return}
 const dt=Math.min(t-last,50);last=t;if(still&&!dirty)return;dirty=false;
 if(!still){time+=dt/1000;if(dt>42&&q>.7){if(++slow>30){q*=.8;slow=0;size()}}else slow=Math.max(0,slow-1);step();if(dt>12)step();upH()}
 if(mix<1){mix=Math.min(1,mix+dt/1100);if(mix===1)cur=next}
 gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cur.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,next.t);
 const k=cur.k.map((x,i)=>x+(next.k[i]-x)*mix);
 gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,time);gl.uniform1f(U.E0,cur.e);gl.uniform1f(U.E1,next.e);gl.uniform1f(U.M,mix);gl.uniform1f(U.S,Math.max(3.4,cv.clientHeight/185));gl.uniform3f(U.K,...k);
 gl.drawArrays(gl.TRIANGLES,0,3)};
requestAnimationFrame(frame);
})();
