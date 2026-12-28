// Try-on: finds shoulders, elbows, wrists and hips in the browser, then wraps a photographed PBespoke jacket around them.
// Pictures are never sent anywhere; every file this uses is on this site.
(()=>{const $=s=>document.querySelector(s),D=JSON.parse($('#toData').textContent),G=D.g,LOOKS=D.looks;
const stage=$('#toStage'),cv=$('#toCv'),x=cv.getContext('2d'),msg=$('#toMsg'),vid=$('#toVid'),fit=$('#toFit'),WA='https://wa.me/66950011764?text=';
let look=LOOKS[0],mode='rest',photo=null,lm=null,off=[0,0],pose=null,ready=null,raf=0,busy=false,held=0,up=false,stream=null,gain=[1,1,1],dirty=true;
/* ---------- drawing the cloth ---------- */
const gc=document.createElement('canvas'),opt={alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true},gl2=gc.getContext('webgl2',opt),gl=gl2||gc.getContext('webgl',opt);
const NX=14,NY=26,idx=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;idx.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}
let uS,uO,uG,uD;if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,t;uniform vec2 s,o;varying vec2 v;void main(){v=t;vec2 q=(p+o)/s*2.-1.;gl_Position=vec4(q.x,-q.y,0,1);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D i;uniform vec3 g;uniform float d;void main(){vec4 c=texture2D(i,v);gl_FragColor=d>0.?vec4(0,0,0,c.a*d):vec4(min(c.rgb*g,vec3(c.a)),c.a);}'));
gl.linkProgram(pr);gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n);uS=U('s');uO=U('o');uG=U('g');uD=U('d');const aP=gl.getAttribLocation(pr,'p'),aT=gl.getAttribLocation(pr,'t');
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aT);gl.vertexAttribPointer(aP,2,gl.FLOAT,false,16,0);gl.vertexAttribPointer(aT,2,gl.FLOAT,false,16,8);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
const tex={},load=id=>tex[id]||=(async()=>{const im=new Image;im.src=`/assets/tryon/${id}.webp?v=2`;await im.decode();if(!gl)return tex[id].t=im;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(gl2)gl.generateMipmap(gl.TEXTURE_2D);
for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl2?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return tex[id].t=t})();
const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1])||1,un=a=>{const l=len(a);return[a[0]/l,a[1]/l]};
// q holds the person's joints in canvas pixels, image-left first
function wrap(g,q){const p=g.p,sy=(p.sL[1]+p.sR[1])/2,cx=(p.sL[0]+p.sR[0])/2,Sg=p.sR[0]-p.sL[0],Lg=p.hem[1]-sy,f=+fit.value;
let ex=un(sub(q.sR,q.sL)),D=len(sub(q.sR,q.sL)),M=mix(q.sL,q.sR,.5),ey=[-ex[1],ex[0]],T=D*1.42;
if(q.hip){const d=sub(q.hip,M),t=len(d);if(t>D*.8&&t<D*3.4){ey=un(d);T=t}}
D=Math.max(D,T*.44);const W=D*(q.rest?1.31:1.28)*f,k=W/Sg,top=sy-g.b[5],nw=p.nw/2;let up=D*(q.rest?.13:.06),sq=1,lean=0,wide=1;
// the collar has to sit under the jaw: lower the jacket a little, then shorten the collar, until there is neck to see
if(q.face){const F=q.face,c=sub(F.chin,M),A=-(c[0]*ey[0]+c[1]*ey[1]),room=A-F.h*.13,tk=top*k;
if(q.rise)up=Math.max(0,Math.min(.24*D,q.rise[0]+D*.02-tk*q.rise[1]*.8));sq=Math.min(1,(room-up)/tk);if(sq<.56){up=Math.max(-D*.1,room-tk*.56);sq=Math.max(.45,Math.min(.56,(room-up)/tk))}
lean=Math.max(-.13*D,Math.min(.13*D,(c[0]*ex[0]+c[1]*ex[1])*.5));wide=Math.min(1.3,Math.max(1,F.w*.4/(nw*k)))}
const L=q.rest?k*Lg:Math.min(Math.max(up+T*1.27,k*Lg*.8),k*Lg*1.16);
const body=(gx,gy)=>{let u=gx-cx;const n=1-sm(0,1,(gy-sy+top)/(top+Lg*.22)),a=Math.abs(u),hs=Sg/2;if(wide>1&&a<hs){const e=1+(wide-1)*n;u=Math.sign(u)*(a<nw?a*e:nw*e+(a-nw)*(hs-nw*e)/(hs-nw))}u=u*k+lean*n;const v=gy<sy?(gy-sy)*k*sq:(gy-sy)/Lg*L;return[M[0]+ex[0]*u+ey[0]*(v-up),M[1]+ex[1]*u+ey[1]*(v-up)]};
const arm=(s,e,w,S,E,Wr)=>{const A=body(s[0],s[1]);E=E||body(e[0],e[1]);if(!Wr){const n=un(sub(E,A)),r=len(sub(w,e))/len(sub(e,s));Wr=[E[0]+n[0]*len(sub(E,A))*r,E[1]+n[1]*len(sub(E,A))*r]}
// a foreshortened arm must not swallow its own sleeve
const l1=len(sub(e,s)),l2=len(sub(w,e)),g1=un(sub(e,s)),g2=un(sub(w,e)),b1=sub(E,A),b2=sub(Wr,E),n1=un(b1),n2=un(b2),
turn=(n,t)=>[-n[1]*t,n[0]*t];if(!q.rest){const m=len(b2)*.07;Wr=[Wr[0]+n2[0]*m,Wr[1]+n2[1]*m];b2[0]+=n2[0]*m;b2[1]+=n2[1]*m}return(gx,gy)=>{const P=[gx-s[0],gy-s[1]],a1=P[0]*g1[0]+P[1]*g1[1],Q=[gx-e[0],gy-e[1]],a2=Q[0]*g2[0]+Q[1]*g2[1],c=sm(-.22,.22,a2/l2);
const d1=-P[0]*g1[1]+P[1]*g1[0],d2=-Q[0]*g2[1]+Q[1]*g2[0],t1=a1/l1,t2=a2/l2,o1=turn(n1,d1*k),o2=turn(n2,d2*k);
const x1=[A[0]+b1[0]*t1+o1[0],A[1]+b1[1]*t1+o1[1]],over=Math.max(0,t2-1)*l2*k,tt=Math.min(t2,1),x2=[E[0]+b2[0]*tt+n2[0]*over+o2[0],E[1]+b2[1]*tt+n2[1]*over+o2[1]];
return mix(body(gx,gy),mix(x1,x2,c),sm(.02,.5,t1))}};
return{body,L:arm(p.sL,p.eL,p.wL,q.sL,q.eL,q.wL),R:arm(p.sR,p.eR,p.wR,q.sR,q.eR,q.wR),k,ex,ey,M,D,W,lean,nk:nw*k*wide}}
function mesh(g,part,map){const[ax,ay,w,h,ox,oy]=g[part],o=new Float32Array((NX+1)*(NY+1)*4);let n=0;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX*w,v=j/NY*h,s=g.s||1,q=map(ox+u,oy+v);o[n++]=q[0]+off[0];o[n++]=q[1]+off[1];o[n++]=(ax+u)/g.w;o[n++]=(ay+v)/g.h}return o}
const mk=document.createElement('canvas'),mx=mk.getContext("2d",{willReadFrequently:true});let hasMask=false;const fillC=document.createElement('canvas'),fc=fillC.getContext('2d');
function jacket(q,W,H,sh=true){const g=G[look.id],t=tex[look.id]&&tex[look.id].t;if(!t)return null;if(gc.width!==W||gc.height!==H){gc.width=W;gc.height=H}
gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform2f(uS,W,H);gl.uniform3f(uG,...gain);
const w=wrap(g,q),ms=[mesh(g,'b',w.body),mesh(g,'l',w.L),mesh(g,'r',w.R)],draw=(m,dx,dy,d)=>{gl.bufferData(gl.ARRAY_BUFFER,m,gl.DYNAMIC_DRAW);gl.uniform2f(uO,dx,dy);gl.uniform1f(uD,d);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)};
if(sh&&hasMask){const wide=(m,c,f)=>{const o=m.slice();for(let i=0;i<o.length;i+=4){const X=o[i]-c[0],Y=o[i+1]-c[1],t0=X*w.ex[0]+Y*w.ex[1],dn=(X*w.ey[0]+Y*w.ey[1])/w.D,t=t0*sm(.02,.3,dn),up=w.D*.17*sm(w.nk*1.02,w.nk*1.45,Math.abs(t0-w.lean))*(1-sm(.05,.4,dn));o[i]+=w.ex[0]*t*f-w.ey[0]*up;o[i+1]+=w.ex[1]*t*f-w.ey[1]*up}return o},g0=gain;
gl.uniform3f(uG,...g0.map(v=>v*.88));draw(wide(ms[0],[w.M[0]+off[0],w.M[1]+off[1]],.2),0,0,0);const e=w.D*.085;for(const m of[ms[1],ms[2]])for(const[a,b]of[[e,0],[-e,0],[0,e]])draw(m,a,b,0);
if(fillC.width!==W||fillC.height!==H){fillC.width=W;fillC.height=H}fc.globalCompositeOperation='copy';fc.drawImage(gc,0,0);fc.globalCompositeOperation='destination-in';fc.drawImage(mk,0,0,W,H);fc.globalCompositeOperation='destination-out';fc.lineCap='round';for(const[w_,h_]of q.hands||[]){const c=sub(h_,w_),l=len(c);fc.lineWidth=l*1.15;fc.beginPath();fc.moveTo(w_[0]+c[0]*.75,w_[1]+c[1]*.75);fc.lineTo(w_[0]+c[0]*1.7,w_[1]+c[1]*1.7);fc.stroke()}gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(uG,...g0)}
if(sh)for(const m of ms)for(let i=1;i<=4;i++)draw(m,0,w.D*.012*i,.075);
draw(ms[0],0,0,0);for(const m of[ms[1],ms[2]]){for(let i=1;i<=3;i++)draw(m,(m===ms[1]?1:-1)*w.D*.007*i,w.D*.004*i,.07);draw(m,0,0,0)}
return w}
/* ---------- the person ---------- */
const V=(i,W,H)=>[lm[i].x*W,lm[i].y*H],ok=(i,v=.45)=>lm[i]&&(lm[i].visibility??1)>v&&lm[i].y<1.03&&lm[i].x>-.05&&lm[i].x<1.05;
// the jawline: measured by the face tracker, then carried along with the eyes and mouth between measurements
const JAW=[127,234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454,356];let jaw=null,mesh_=null,fready=null,fgot=null;
const base=(W,H)=>{const e=mix(V(2,W,H),V(5,W,H),.5),m=mix(V(9,W,H),V(10,W,H),.5);return[e,sub(m,e)]};
const toFace=(q,W,H)=>{const[e,d]=base(W,H),l=d[0]*d[0]+d[1]*d[1]||1,v=sub(q,e);return[(v[0]*d[0]+v[1]*d[1])/l,(v[1]*d[0]-v[0]*d[1])/l]},fromFace=(t,W,H)=>{const[e,d]=base(W,H);return[e[0]+d[0]*t[0]-d[1]*t[1],e[1]+d[1]*t[0]+d[0]*t[1]]};
function face(W,H){if(![2,5,9,10].every(i=>ok(i,.3)))return null;const[e,d]=base(W,H),t=jaw||[[0,1.05],[.7,1],[1.35,.72],[1.76,.3],[1.8,0],[1.76,-.3],[1.35,-.72],[.7,-1],[0,-1.05]],P=t.map(q=>fromFace(q,W,H)),c=P[(P.length-1)/2],h=len(sub(c,e));return{chin:c,h,w:Math.max(...P.map(a=>len(sub(a,P[0])))),jaw:P,e,n:un(d)}}
const faceTracker=()=>fready||=(async()=>{await new Promise((y,n)=>{const s=document.createElement('script');s.src='/assets/face/face_mesh.js';s.onload=y;s.onerror=n;document.head.append(s)});const f=new window.FaceMesh({locateFile:f=>'/assets/face/'+f});f.setOptions({maxNumFaces:1,refineLandmarks:false,minDetectionConfidence:.4,minTrackingConfidence:.4});f.onResults(r=>{fgot=r.multiFaceLandmarks&&r.multiFaceLandmarks[0]||null});await f.initialize();mesh_=f})().catch(()=>{});
// look at the face only, enlarged, so it works from across the room as well
const crop=document.createElement('canvas'),cx_=crop.getContext('2d');crop.width=crop.height=320;
async function readJaw(src,W,H,soft){if(!mesh_||!lm||![2,5,9,10].every(i=>ok(i,.3)))return;const[e,d]=base(W,H),R=len(d)*3.4,c=[e[0]+d[0]*.6,e[1]+d[1]*.6];cx_.fillStyle='#777';cx_.fillRect(0,0,320,320);cx_.drawImage(src,c[0]-R,c[1]-R,R*2,R*2,0,0,320,320);fgot=null;await mesh_.send({image:crop});if(!fgot)return;
const n=JAW.map(i=>toFace([c[0]-R+fgot[i].x*R*2,c[1]-R+fgot[i].y*R*2],W,H)),chin=n[11];if(chin[0]<1.2||chin[0]>2.6)return;jaw=jaw&&soft?jaw.map((q,i)=>mix(q,n[i],.35)):n}
// how high the shoulders really are, read from the outline of the person
function rise(a,b,W,H){if(!hasMask)return null;const d=sub(b,a),D=len(d),z=mk.width/W,y0=Math.min(a[1],b[1])-D*.45,n=Math.round(D*.62*z);if(n<6)return null;for(const[ts,sl]of[[[-.03,1.03],.14],[[.12,.88],.4]]){const o=[];for(const t of ts){const p=mix(a,b,t),x0=Math.round(p[0]*z),yy=Math.round((p[1]-D*.5)*z);if(x0<0||x0>=mk.width)continue;const I=mx.getImageData(x0,yy,1,Math.round(D*.6*z)).data,m=I.length/4;let j=m-1;while(j>=0&&I[j*4+3]>120)j--;if(j<m-2)o.push(D*.5-(j+1)/z)}if(o.length)return[Math.min(...o),sl]}return null}
function joints(W,H){const f=lm[11].x>=lm[12].x,a=f?[12,14,16,24]:[11,13,15,23],b=f?[11,13,15,23]:[12,14,16,24];
const hands=[[15,17,19],[16,18,20]].filter(h=>h.every(i=>ok(i,.4))).map(h=>[V(h[0],W,H),mix(V(h[1],W,H),V(h[2],W,H),.5)]);return{hands,sL:V(a[0],W,H),sR:V(b[0],W,H),eL:ok(a[1])&&V(a[1],W,H),eR:ok(b[1])&&V(b[1],W,H),wL:ok(a[2])&&V(a[2],W,H),wR:ok(b[2])&&V(b[2],W,H),rise:rise(V(a[0],W,H),V(b[0],W,H),W,H),face:face(W,H),hip:ok(a[3],.5)&&ok(b[3],.5)&&mix(V(a[3],W,H),V(b[3],W,H),.5)}}
const pt=document.createElement('canvas'),px=pt.getContext('2d');
function patch(src,W,H,path,soft){if(pt.width!==W||pt.height!==H){pt.width=W;pt.height=H}else px.clearRect(0,0,W,H);px.globalCompositeOperation='source-over';px.fillStyle=px.strokeStyle='#000';px.lineJoin=px.lineCap='round';
px.save();px.shadowColor='#000';px.shadowBlur=soft;px.shadowOffsetX=W*2;px.translate(-W*2,0);px.beginPath();path(px);px.fill();if(px.lineWidth>1)px.stroke();px.restore();px.globalCompositeOperation='source-in';px.drawImage(src,0,0,W,H);px.globalCompositeOperation='source-over';x.drawImage(pt,0,0)}
// only skin-coloured pixels of the hand come back, so no background or old sleeve comes with it
const hc=document.createElement('canvas'),hx=hc.getContext('2d',{willReadFrequently:true});
const seg=(p,a,b)=>{const d=sub(b,a),l=d[0]*d[0]+d[1]*d[1]||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/l));return Math.hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t)};
function hand(src,W,H,r,h,sz){const c=mix(h[0],h[1],.5),m=mix(r,c,.95),R=sz*1.75,x0=Math.round(m[0]-R),y0=Math.round(m[1]-R),n=Math.round(R*2);if(n<8||n>900)return;const z=Math.min(1,150/n),N=Math.round(n*z);hc.width=hc.height=N;hx.drawImage(src,x0,y0,n,n,0,0,N,N);const I=hx.getImageData(0,0,N,N),d=I.data,P=mix(r,mix(c,h[2],.35),.62),qx=Math.round((P[0]-x0)*z),qy=Math.round((P[1]-y0)*z),w=Math.max(1,Math.round(sz*z*.14));let a=0,b=0,g=0,k=0;
for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){const o=((qy+j)*N+qx+i)*4;if(o<0||o+3>=d.length)continue;a+=d[o];g+=d[o+1];b+=d[o+2];k++}if(!k)return;a/=k;g/=k;b/=k;if(a<g*1.04||a<b*1.08)return;const s0=a+g+b+1,cr=a/s0,cg=g/s0,rw=[(r[0]-x0)*z,(r[1]-y0)*z],dir=un(sub(c,r)),far=N*.5,tips=[[h[0],1.75],[h[1],1.85],[h[2],1.35],[c,1.9]].map(([v,f])=>[(r[0]+(v[0]-r[0])*f-x0)*z,(r[1]+(v[1]-r[1])*f-y0)*z]),A=new Float32Array(N*N),B=new Float32Array(N*N);
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=(j*N+i)*4,S=d[o]+d[o+1]+d[o+2]+1,e=Math.hypot(d[o]/S-cr,d[o+1]/S-cg),l=S/s0,al=(i-rw[0])*dir[0]+(j-rw[1])*dir[1],q=Math.hypot(i-N/2,j-N/2)/far;A[j*N+i]=(1-sm(.045,.08,e))*sm(.3,.4,l)*(1-sm(1.8,2.3,l));const pp=[i,j],far2=Math.min(...tips.map(v=>seg(pp,rw,v)));B[j*N+i]=(1-sm(.34,.52,far2/(sz*z)))*sm(sz*z*.16,sz*z*.34,al)*(1-sm(.8,1,q))}
// close the small gaps left by shadows and highlights, then soften the edge
const bl=(M,t)=>{const O=new Float32Array(N*N);for(let j=t;j<N-t;j++)for(let i=t;i<N-t;i++){let v=0;for(let b=-t;b<=t;b++)for(let a=-t;a<=t;a++)v+=M[(j+b)*N+i+a];O[j*N+i]=v/(2*t+1)**2}return O},t=Math.max(1,Math.min(4,Math.round(sz*z*.07)));{const S=new Uint8Array(N*N),st=[];for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){const o=(qy+j)*N+qx+i;if(A[o]>.4&&B[o]>0&&!S[o]){S[o]=1;st.push(o)}}while(st.length){const o=st.pop();for(const n of[o-1,o+1,o-N,o+N])if(A[n]>.4&&B[n]>.05&&!S[n]){S[n]=1;st.push(n)}}const O=new Uint8Array(N*N);for(let i=0;i<N;i++)for(const o of[i,(N-1)*N+i,i*N,i*N+N-1])if(!S[o]&&!O[o]){O[o]=1;st.push(o)}while(st.length){const o=st.pop();for(const n of[o-1,o+1,o-N,o+N])if(n>=0&&n<N*N&&!S[n]&&!O[n]){O[n]=1;st.push(n)}}for(let i=0;i<A.length;i++)A[i]=S[i]?Math.max(A[i],.6):O[i]?0:1}
let M=bl(A,t);for(let i=0;i<M.length;i++)M[i]=sm(.22,.4,M[i]);M=bl(M,t);for(let i=0;i<M.length;i++)M[i]=sm(.62,.92,M[i]);M=bl(M,1);for(let i=0;i<M.length;i++)d[i*4+3]*=M[i]*B[i]
hx.putImageData(I,0,0);x.drawImage(hc,x0,y0,n,n)}
function light(src,W,H){const c=document.createElement('canvas');c.width=24;c.height=32;const y=c.getContext('2d');y.drawImage(src,0,0,24,32);const d=y.getImageData(0,0,24,20).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}const n=d.length/4*255;r/=n;g/=n;b/=n;const m=(r+g+b)/3||.4,e=Math.min(1.12,Math.max(.62,.62+m*.85));gain=[r,g,b].map(v=>e*(1+Math.max(-.03,Math.min(.03,(v/m-1)*.1))))}
function person(src,W,H){x.drawImage(src,0,0,W,H);if(!lm||!ok(11,.3)||!ok(12,.3))return false;const q=joints(W,H),w=jacket(q,W,H);if(!w)return false;if(hasMask)x.drawImage(fillC,0,0);x.drawImage(gc,0,0);
// chin and hands go back on top of the cloth
const F=q.face;if(F){px.lineWidth=1;patch(src,W,H,p=>{F.jaw.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath()},F.h*.035)}
for(const[a,i]of[[15,[17,19,21]],[16,[18,20,22]]])if(ok(a,.5)&&i.every(j=>ok(j,.4))){const h=i.map(j=>V(j,W,H)),r=V(a,W,H),c=mix(h[0],h[1],.5),sz=len(sub(c,r));if(sz>w.D*.7||sz<4)continue;hand(src,W,H,r,h,sz)}
return true}
/* the jacket on its own, before there is a picture */
function rest(){const r=stage.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}else x.clearRect(0,0,W,H);
const g=G[look.id],p=g.p,s=Math.min(H*.84/(p.hem[1]-p.neck[1]+50),W*.9/(p.sR[0]-p.sL[0]+190)),D_=(p.sR[0]-p.sL[0])*s/1.31,cy=H*.5-(p.hem[1]-p.neck[1])*s*.5+(p.sL[1]-p.neck[1])*s+H*.015,cx=W/2;gain=[1,1,1];
if(!gl){const im=tex[look.id]?.t;if(im)for(const k of'blr'){const[a,b,w,h,ox,oy]=g[k];x.drawImage(im,a,b,w,h,cx+(ox-(p.sL[0]+p.sR[0])/2)*s,cy-D_*.13+(oy-(p.sL[1]+p.sR[1])/2)*s,w*s,h*s)}return}
const map=v=>[cx+(v[0]-(p.sL[0]+p.sR[0])/2)*s,cy+(v[1]-(p.sL[1]+p.sR[1])/2)*s-D_*.13],w=+fit.value;const o=off;off=[0,0];
jacket({sL:[cx-D_/2/w,cy],sR:[cx+D_/2/w,cy],eL:map(p.eL),eR:map(p.eR),wL:map(p.wL),wR:map(p.wR),hip:null,rest:1},W,H,false);off=o;x.drawImage(gc,0,0)}
function paint(){if(mode==='photo'&&photo){if(cv.width!==photo.width||cv.height!==photo.height){cv.width=photo.width;cv.height=photo.height}person(photo,cv.width,cv.height)}else if(mode==='rest')rest()}
/* ---------- body tracking ---------- */
const say=t=>{msg.textContent=t;msg.hidden=!t};
const tracker=()=>ready||=(async()=>{say('Getting the fitting room ready. The first time takes a few seconds.');await new Promise((y,n)=>{const s=document.createElement('script');s.src='/assets/pose/pose.js';s.onload=y;s.onerror=n;document.head.append(s)});
pose=new window.Pose({locateFile:f=>'/assets/pose/'+f});pose.setOptions({modelComplexity:innerWidth>760?1:0,smoothLandmarks:true,enableSegmentation:true,smoothSegmentation:true,minDetectionConfidence:.5,minTrackingConfidence:.5});pose.onResults(r=>{lm=r.poseLandmarks||null;hasMask=!!r.segmentationMask;if(hasMask){const m=r.segmentationMask,W=Math.min(640,m.width),H=Math.round(m.height*W/m.width);if(mk.width!==W||mk.height!==H){mk.width=W;mk.height=H}mx.globalCompositeOperation='copy';mx.drawImage(m,0,0,W,H)}});await pose.initialize();up=true})().catch(e=>{ready=null;throw e});
const show=m=>{mode=m;stage.dataset.mode=m;document.body.classList.toggle('to-on',m!=='rest')};
function stop(){cancelAnimationFrame(raf);raf=0;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}vid.srcObject=null}
const noGl=()=>{if(gl)return false;say('This browser can’t place the jacket on a picture. Please open this page on your phone, or in Chrome or Safari.');return true};
async function usePhoto(file){if(noGl())return;stop();off=[0,0];try{const u=URL.createObjectURL(file),im=new Image;im.src=u;await im.decode();const s=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);photo=c}catch{say('That file didn’t open. Please try a JPG or PNG photo.');return}
lm=null;show('photo');paint();try{await tracker();say('Measuring your shoulders…');pose.reset();jaw=null;await pose.send({image:photo});await pose.send({image:photo});await faceTracker();await readJaw(photo,photo.width,photo.height)}catch{say('The fitting room didn’t load. Check your connection and try again.');return}
if(!lm||!ok(11,.3)||!ok(12,.3)){say('We couldn’t find your shoulders. Try a photo facing the camera, from the waist or knees up.');return}
light(photo);await load(look.id);paint();say('');ask()}
async function useCam(){if(noGl())return;if(!navigator.mediaDevices?.getUserMedia){say('This browser has no camera access. Choose a photo instead.');return}
try{stop();stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}}})}catch{say('The camera is blocked. Allow it in your browser, or choose a photo instead.');return}
vid.srcObject=stream;await vid.play();if(up)pose.reset();off=[0,0];lm=null;show('cam');jaw=null;try{const r=tracker();raf=requestAnimationFrame(tick);await r;faceTracker()}catch{say('The fitting room didn’t load. Check your connection and try again.');return}
say('Step back until we can see your waist.');ask()}
let fr=0,seen=0;const frame=document.createElement('canvas'),fx=frame.getContext('2d');
async function tick(){if(!stream)return;raf=requestAnimationFrame(tick);if(busy||vid.readyState<2)return;busy=true;try{const W=vid.videoWidth,H=vid.videoHeight;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}if(frame.width!==W||frame.height!==H){frame.width=W;frame.height=H}
fx.setTransform(-1,0,0,1,W,0);fx.drawImage(vid,0,0,W,H);if(up)await pose.send({image:frame});if(fr%(jaw?6:2)===0)await readJaw(frame,W,H,true);if(fr++%20===0)light(frame);const good=person(frame,W,H);
const near=good&&Math.abs((lm[9].y+lm[10].y-lm[2].y-lm[5].y)/2)>.125;if(near){if(seen!==-1)say('Step back a little for a better fit.');seen=-1}else if(good){if(++seen===10)say('Raise a hand above your head to change the jacket.');if(seen===140)say('')}else if(seen){seen=0;say('Step back until we can see your shoulders and waist.')}
if(good){const up=(ok(15,.6)&&lm[15].y<lm[0].y-.06)||(ok(16,.6)&&lm[16].y<lm[0].y-.06);held=up?held+1:Math.min(0,held);if(held===5){held=-1e9;step(1)}if(!up)held=0}}catch{}busy=false}
/* ---------- choosing ---------- */
const cuts=[...document.querySelectorAll('.to-cut button')],cloth=$('#toCloth');
function ask(){$('#toName').textContent=look.n;$('#toAsk').href=WA+encodeURIComponent(`Hello PBespoke, I tried on the ${look.n.toLowerCase()} on your website. What would it cost made to measure?`)}
async function wear(l,quiet){look=l;cuts.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===l.c));const set=LOOKS.filter(o=>o.c===l.c);
cloth.replaceChildren(...(set.length>1?set.map(o=>{const b=document.createElement('button');b.type='button';b.title=b.ariaLabel=o.k;b.setAttribute('aria-label',o.k);b.setAttribute('aria-pressed',o===l);if(o.s){const i=new Image;i.src=o.s;i.alt='';b.append(i)}else{const i=document.createElement('i');i.style.background=o.h;b.append(i)}b.onclick=()=>wear(o);return b}):[]));cloth.parentElement.hidden=set.length<2;ask();
try{await load(l.id)}catch{return}if(look===l){paint();if(!quiet&&mode==='cam')flash(l.n)}const n=LOOKS[(LOOKS.indexOf(l)+1)%LOOKS.length];load(n.id).catch(()=>{})}
const step=d=>wear(LOOKS[(LOOKS.indexOf(look)+d+LOOKS.length)%LOOKS.length]);let ft;const flash=t=>{const f=$('#toFlash');f.textContent=t;f.classList.add('on');clearTimeout(ft);ft=setTimeout(()=>f.classList.remove('on'),1600)};
cuts.forEach(b=>b.onclick=()=>wear(LOOKS.find(l=>l.c===b.dataset.c)));$('#toPrev').onclick=()=>step(-1);$('#toNext').onclick=()=>step(1);
$('#toFile').onchange=e=>{const f=e.target.files[0];if(f)usePhoto(f);e.target.value=''};$('#toCam').onclick=useCam;$('#toQuit').onclick=()=>{stop();photo=null;lm=null;off=[0,0];show('rest');say('');paint()};
fit.oninput=paint;
stage.addEventListener('dragover',e=>e.preventDefault());stage.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&f.type.startsWith('image/'))usePhoto(f)});
// nudge the jacket with a finger or the mouse
let dr=null;cv.addEventListener('pointerdown',e=>{if(mode!=='photo'||!lm)return;dr=[e.clientX,e.clientY,...off];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!dr)return;const s=cv.width/cv.getBoundingClientRect().width,k=Math.max(s,cv.height/cv.getBoundingClientRect().height);off=[dr[2]+(e.clientX-dr[0])*k,dr[3]+(e.clientY-dr[1])*k];paint()});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>dr=null));
/* ---------- the picture ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function picture(){if(mode==='cam'){for(const n of[3,2,1]){flash(n);await wait(850)}$('#toFlash').classList.remove('on')}
const c=document.createElement('canvas'),b=Math.round(Math.max(cv.width,cv.height)*.05);c.width=cv.width;c.height=cv.height+b*1.6;const y=c.getContext('2d');y.fillStyle='#100e0f';y.fillRect(0,0,c.width,c.height);y.drawImage(cv,0,0);y.fillStyle='#fff';let z=b*.6;const t=`PBespoke Bangkok   ${look.n}`;do{y.font=`600 ${z}px Archivo,sans-serif`;z*=.94}while(y.measureText(t).width>c.width*.92);y.textBaseline='middle';y.fillText(t,c.width*.04,cv.height+b*.8);return new Promise(r=>c.toBlob(r,'image/jpeg',.92))}
$('#toSave').onclick=async()=>{const b=await picture(),f=new File([b],'PBespoke-try-on.jpg',{type:'image/jpeg'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:`${look.n} from PBespoke Bangkok, pbespoke.com`})}catch{}return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};
addEventListener('pagehide',stop);new ResizeObserver(()=>{if(mode==='rest')paint()}).observe(stage);
const want=new URLSearchParams(location.search).get('look');wear(LOOKS.find(l=>l.id===want)||look,true);
window.__to={lm:()=>lm,state:()=>({mode,lm:!!lm,msg:msg.textContent,look:look.id}),wear:id=>wear(LOOKS.find(l=>l.id===id)),fake:l=>{lm=l;light(photo);paint()}}})();
