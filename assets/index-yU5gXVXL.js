import{a as e,c as t,d as n,i as r,l as i,n as a,o,r as s,s as c,t as l,u}from"./tilt-mJ9e462l.js";var d=`#version 300 es
in vec2 p;
uniform vec2 uBoundary; // cells kept at zero velocity on the frame edge
out vec2 uv;
void main(){ vec2 q = p * (1. - uBoundary * 2.); uv = .5 + q * .5; gl_Position = vec4(q, 0., 1.); }`,f=`#version 300 es
in vec2 p;              // unit quad, -1..1
uniform vec2 center, scale, px;
out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p * .5 * scale * 2. * px + center, 0., 1.); }`,p=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 o;
`,m=p+`
uniform sampler2D velocity;
uniform float dt, dissipation;
uniform vec2 fboSize;
void main(){
  vec2 ratio = max(fboSize.x, fboSize.y) / fboSize;
  // BFECC advection
  vec2 v0 = texture(velocity, uv).xy;
  vec2 old = uv - v0 * dt * ratio;
  vec2 v1 = texture(velocity, old).xy;
  vec2 err = old + v1 * dt * ratio - uv;
  vec2 mid = uv - err / 2.;
  vec2 v2 = texture(velocity, mid).xy;
  o = vec4(texture(velocity, mid - v2 * dt * ratio).xy * dissipation, 0., 0.);
}`,h=`#version 300 es
precision highp float;
uniform vec2 force;
in vec2 vUv;
out vec4 o;
void main(){
  float d = 1. - min(length((vUv - .5) * 2.), 1.);
  o = vec4(force * d * d, 0., 1.);
}`,g=p+`
uniform sampler2D velocity;
uniform float dt;
uniform vec2 px;
void main(){
  float x0 = texture(velocity, uv - vec2(px.x, 0)).x, x1 = texture(velocity, uv + vec2(px.x, 0)).x;
  float y0 = texture(velocity, uv - vec2(0, px.y)).y, y1 = texture(velocity, uv + vec2(0, px.y)).y;
  o = vec4((x1 - x0 + y1 - y0) / 2. / dt);
}`,_=p+`
uniform sampler2D pressure, divergence;
uniform vec2 px;
void main(){
  float p0 = texture(pressure, uv + vec2(px.x * 2., 0)).r, p1 = texture(pressure, uv - vec2(px.x * 2., 0)).r;
  float p2 = texture(pressure, uv + vec2(0, px.y * 2.)).r, p3 = texture(pressure, uv - vec2(0, px.y * 2.)).r;
  o = vec4((p0 + p1 + p2 + p3) / 5. - texture(divergence, uv).r); // 4 + straightness(1)
}`,v=p+`
uniform sampler2D pressure, velocity;
uniform vec2 px;
uniform float dt;
void main(){
  float p0 = texture(pressure, uv + vec2(px.x, 0)).r, p1 = texture(pressure, uv - vec2(px.x, 0)).r;
  float p2 = texture(pressure, uv + vec2(0, px.y)).r, p3 = texture(pressure, uv - vec2(0, px.y)).r;
  o = vec4(texture(velocity, uv).xy - vec2(p0 - p1, p2 - p3) * .5 * dt, 0., 1.);
}`,y=`#version 300 es
precision highp float;
uniform sampler2D uBase, uVel;
uniform vec2 uRes;          // canvas size, device px
uniform vec4 uRect;         // portrait rect, device px, origin top-left
uniform float uTime, uAspect, uCursor, uHover, uPace;
uniform vec2 uMouse;        // eased, -1..1, y up
uniform vec3 cBg, cOutline, cCurBg, cCurFg, cCurOutline, cInk, cPaper;
out vec4 o;

vec4 permute(vec4 x){ return mod(((x * 34.) + 1.) * x, 289.); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - .85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1. / 6., 1. / 3.);
  const vec4 D = vec4(0., .5, 1., 2.);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1. - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2. * C.xxx;
  vec3 x3 = x0 - 1. + 3. * C.xxx;
  i = mod(i, 289.);
  vec4 p = permute(permute(permute(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
  float n_ = 1. / 7.;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49. * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7. * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1. - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2. + 1.;
  vec4 s1 = floor(b1) * 2. + 1.;
  vec4 sh = -step(h, vec4(0.));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.);
  m = m * m;
  return 42. * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main(){
  vec2 sUv = gl_FragCoord.xy / uRes;            // screen uv, y up
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = (p - uRect.xy) / uRect.zw;          // portrait uv, y down
  float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  vec4 base = texture(uBase, uv);
  // feather the photo's left, right and top edges into the background
  float fade = inside * smoothstep(0., .14, uv.x) * smoothstep(1., .86, uv.x) * smoothstep(0., .06, uv.y);

  // Topographic noise: stepped simplex bands that drift and bulge around a moving cursor
  vec2 nUv = vec2(sUv.x * uAspect, sUv.y);
  vec2 mouse = (uMouse * .5 + .5) * vec2(uAspect, 1.);
  float cur = clamp((1. - distance(mouse, nUv) * 3.) * uPace, -.75, 1.);
  float distort = .5 + snoise(vec3(nUv, uTime * .01)) * .5;
  float n = .5 + snoise(vec3(nUv + cur * .15 + distort * .5, uTime * .1)) * .5;
  // bands flip every half step of n*3; draw a 1px antialiased contour on each flip
  float g = n * 6.;
  float band = step(.5, fract(n * 3.));
  float edge = 1. - smoothstep(.5, 1.25, abs(fract(g + .5) - .5) / max(fwidth(g), 1e-4));

  // Fluid mask: the velocity field rendered as the original colour ramp, hard stepped
  vec2 vel = texture(uVel, .025 + sUv * .95).xy;
  float len = length(vel);
  float r = clamp(mix(1., vel.x * .5 + .5, len), 0., 1.);
  float mask = step(.1, 1. - r) * uCursor;

  // Hovering the status card wipes the full-colour portrait in from the bottom
  float wipe = sUv.y + sin(sUv.x * 3.14159) * sin(uHover * 3.14159) * .2;
  float hov = step(1. - wipe, uHover);
  mask = clamp(mask + hov, 0., 1.);

  vec3 bg = mix(cBg, cOutline, edge);
  vec3 curBg = mix(mix(cCurBg, cCurFg, band), cCurOutline, edge);
  bg = mix(bg, curBg, mask);

  float l = dot(base.rgb, vec3(.299, .587, .114));
  vec3 duo = mix(cInk, cPaper, smoothstep(.08, .92, l));
  vec3 photo = mix(duo, base.rgb, mask);
  // outside the mask the wall blends into the paper background
  float a = fade * mix(smoothstep(.97, .8, l), 1., mask);
  o = vec4(mix(bg, photo, a), 1.);
}`;function b(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e})}var x=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255),S=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r));async function C(e,t){let n=e.getContext(`webgl2`,{premultipliedAlpha:!1,antialias:!1,alpha:!1});if(!n||!n.getExtension(`EXT_color_buffer_float`))return null;let r=await b(t.src),i=(e,t)=>{let r=(e,t)=>{let r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(r)??`shader`);return r},i=n.createProgram();if(n.attachShader(i,r(n.VERTEX_SHADER,e)),n.attachShader(i,r(n.FRAGMENT_SHADER,t)),n.bindAttribLocation(i,0,`p`),n.linkProgram(i),!n.getProgramParameter(i,n.LINK_STATUS))throw Error(n.getProgramInfoLog(i)??`link`);let a={};return{prog:i,U:e=>e in a?a[e]:a[e]=n.getUniformLocation(i,e)}},a=i(d,m),o=i(f,h),s=i(d,g),c=i(d,_),l=i(d,v),u=i(d,y),p=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,p),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0);let C=()=>n.drawArrays(n.TRIANGLE_STRIP,0,4),w=(e=>{let t=n.createTexture();return n.bindTexture(n.TEXTURE_2D,t),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),n.generateMipmap(n.TEXTURE_2D),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),t})(r),T={resolution:.1,dissipation:.96,force:50,cursor:18,dt:.014,poisson:4},E=0,D=0,O=[0,0],k=()=>{let e=n.createTexture();n.bindTexture(n.TEXTURE_2D,e),n.texImage2D(n.TEXTURE_2D,0,n.RGBA16F,E,D,0,n.RGBA,n.HALF_FLOAT,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE);let t=n.createFramebuffer();return n.bindFramebuffer(n.FRAMEBUFFER,t),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,e,0),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),{tex:e,fb:t}},A=null,ee=()=>{A&&Object.values(A).forEach(e=>{n.deleteTexture(e.tex),n.deleteFramebuffer(e.fb)}),E=Math.max(8,Math.round(T.resolution*P)),D=Math.max(8,Math.round(T.resolution*F)),O[0]=1/(1100*T.resolution),O[1]=E/D/(1100*T.resolution),A={vel0:k(),vel1:k(),div:k(),p0:k(),p1:k()}},j=(e,t)=>{n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t)},M=t=>{n.bindFramebuffer(n.FRAMEBUFFER,t?t.fb:null),t?n.viewport(0,0,E,D):n.viewport(0,0,e.width,e.height)},N=1,P=0,F=0,I={x:0,y:0,set:!1},L=[0,0],R=[0,0],z={x:0,y:0,pace:0,prevX:0,prevY:0,sx:0,sy:0},B=!0,te=window.setTimeout(()=>B=!1,2500),ne=-1,re=(t,n)=>{let r=e.getBoundingClientRect();I.x=(t-r.left)/r.width*2-1,I.y=-((n-r.top)/r.height)*2+1,I.set||(R[0]=I.x,R[1]=I.y),I.set=!0,L[0]=I.x,L[1]=I.y,B=!0,ne=-1,clearTimeout(te),te=window.setTimeout(()=>B=!1,2e3)};window.addEventListener(`pointermove`,e=>re(e.clientX,e.clientY),{passive:!0}),window.addEventListener(`touchmove`,e=>{e.touches.length===1&&re(e.touches[0].clientX,e.touches[0].clientY)},{passive:!0});let V=e=>e<.5?2*e*e:1-(-2*e+2)**2/2,H=e=>{let t=e%9.5,n=0,r=0;return t<2.5?(r=t/2.5,n=V(t/2.5)):t<4?(r=1,n=1):t<6.5&&(r=1-(t-4)/2.5,n=1-V((t-4)/2.5)),[-Math.cos(n*Math.PI*4)*.75,Math.cos(r*Math.PI)*.5]},U=0,ie=0,W=0,G=0,K=1,ae=e=>e<=0?0:e>=1?1:e<.5?2**(20*e-10)/2:(2-2**(-20*e+10))/2,oe=(e,t)=>{W=U,ie=e,G=performance.now(),K=t};(t.revealHover??[]).forEach(e=>{e.addEventListener(`mouseenter`,()=>oe(1,1500)),e.addEventListener(`mouseleave`,()=>oe(0,1e3))});let se=()=>{N=Math.min(window.devicePixelRatio||1,2);let t=e.clientWidth,n=e.clientHeight;if(!t||!n)return;let r=Math.round(T.resolution*t)!==E||Math.round(T.resolution*n)!==D;P=t,F=n,e.width=Math.round(P*N),e.height=Math.round(F*N),(r||!A)&&ee()};se(),window.addEventListener(`resize`,se);let ce={cBg:x(`#faf7f2`),cOutline:x(`#e4ddd2`),cCurBg:x(`#ff5a3c`),cCurFg:x(`#ec3013`),cCurOutline:x(`#ff8a70`),cInk:x(`#16130f`),cPaper:x(`#faf7f2`)},le=()=>{if(!A)return;let e=0,t=0;if(!B){let[e,t]=H(ne<0?0:(performance.now()-ne)/1e3);ne<0&&(ne=performance.now()),L[0]=e,L[1]=t}e=L[0]-R[0],t=L[1]-R[1],R[0]=L[0],R[1]=L[1],Math.hypot(e,t)>.4&&(e=0,t=0),n.disable(n.BLEND),n.useProgram(a.prog),M(A.vel1),j(0,A.vel0.tex),n.uniform1i(a.U(`velocity`),0),n.uniform2f(a.U(`uBoundary`),O[0],O[1]),n.uniform2f(a.U(`fboSize`),E,D),n.uniform1f(a.U(`dt`),T.dt),n.uniform1f(a.U(`dissipation`),T.dissipation),C(),n.useProgram(o.prog),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE);let r=T.cursor*O[0],i=T.cursor*O[1],u=Math.min(Math.max(L[0],-1+r+O[0]*2),1-r-O[0]*2),d=Math.min(Math.max(L[1],-1+i+O[1]*2),1-i-O[1]*2);n.uniform2f(o.U(`force`),e/2*T.force,t/2*T.force),n.uniform2f(o.U(`center`),u,d),n.uniform2f(o.U(`scale`),T.cursor,T.cursor),n.uniform2f(o.U(`px`),O[0],O[1]),C(),n.disable(n.BLEND),n.useProgram(s.prog),M(A.div),j(0,A.vel1.tex),n.uniform1i(s.U(`velocity`),0),n.uniform2f(s.U(`uBoundary`),O[0],O[1]),n.uniform2f(s.U(`px`),O[0],O[1]),n.uniform1f(s.U(`dt`),T.dt),C(),n.useProgram(c.prog),n.uniform2f(c.U(`uBoundary`),O[0],O[1]),n.uniform2f(c.U(`px`),O[0],O[1]),n.uniform1i(c.U(`pressure`),0),n.uniform1i(c.U(`divergence`),1),j(1,A.div.tex);for(let e=0;e<T.poisson;e++){let[t,n]=e%2==0?[A.p0,A.p1]:[A.p1,A.p0];M(n),j(0,t.tex),C()}n.useProgram(l.prog),M(A.vel0),j(0,A.p0.tex),j(1,A.vel1.tex),n.uniform1i(l.U(`pressure`),0),n.uniform1i(l.U(`velocity`),1),n.uniform2f(l.U(`uBoundary`),O[0],O[1]),n.uniform2f(l.U(`px`),O[0],O[1]),n.uniform1f(l.U(`dt`),T.dt),C()},q=!0,J=1,ue=1,de=performance.now(),fe=de,pe=0,me=1e3/60,he=t=>{if(!q)return;let i=Math.min(t-fe,100);fe=t;let a=(t-de)/1e3;pe+=i,pe>=me&&(le(),pe%=me);let o=I.set?I.x:0,s=I.set?I.y:0,c=S(z.x,o,.025,i),l=S(z.y,s,.025,i);z.pace=S(z.pace,Math.hypot(o-z.prevX,s-z.prevY),.01,i),z.prevX=o,z.prevY=s,z.x=c,z.y=l,z.sx=S(z.sx,I.set?-o*10:0,.004,i),z.sy=S(z.sy,I.set?s*5:0,.004,i);let d=F*1.02,f=d*r.width/r.height,p=(P-f)/2+z.sx,m=F*.06+z.sy;if(J=S(J,ue,.012,i),G){let e=Math.min(1,(t-G)/K);U=W+(ie-W)*ae(e),e>=1&&(G=0)}n.useProgram(u.prog),M(null);let h=u.U;j(0,w),n.uniform1i(h(`uBase`),0),j(2,A.vel0.tex),n.uniform1i(h(`uVel`),2),n.uniform2f(h(`uBoundary`),0,0),n.uniform2f(h(`uRes`),e.width,e.height),n.uniform4f(h(`uRect`),p*N,m*N,f*N,d*N),n.uniform1f(h(`uTime`),a),n.uniform1f(h(`uAspect`),P/F),n.uniform1f(h(`uCursor`),J),n.uniform1f(h(`uHover`),U),n.uniform1f(h(`uPace`),z.pace*4),n.uniform2f(h(`uMouse`),z.x,z.y);for(let[e,t]of Object.entries(ce))n.uniform3f(h(e),...t);C(),requestAnimationFrame(he)};return requestAnimationFrame(he),{setActive(e){e&&!q&&(q=!0,fe=performance.now(),requestAnimationFrame(he)),q=e},setCursor(e){ue=+!!e},resize:se}}var w=[{name:`Python`,kind:`Language`,used:`Rypil · iPower · every project`},{name:`SQL`,kind:`Language`,used:`Rypil · iPower`},{name:`PostgreSQL`,kind:`Database`,used:`Nexora · HALO`},{name:`SQL Server`,kind:`Database`,used:`Rypil · iPower`},{name:`Azure Data Factory`,kind:`Pipelines`,used:``},{name:`AWS`,kind:`Cloud`,used:`ML Specialty cert in progress`},{name:`FastAPI`,kind:`Backend`,used:`Nexora · Clinical Trials · HALO`},{name:`REST APIs`,kind:`Integration`,used:`Rypil · Nexora`},{name:`Docker`,kind:`Infrastructure`,used:`Rypil · Nexora`},{name:`Redis`,kind:`Cache`,used:`Rypil · Nexora`},{name:`Supabase`,kind:`Database`,used:`HALO`},{name:`MongoDB`,kind:`Database`,used:`Smart Inventory`},{name:`Node.js`,kind:`Backend`,used:`Smart Inventory`},{name:`React`,kind:`Frontend`,used:`Nexora · Smart Inventory`},{name:`XGBoost`,kind:`ML`,used:`Clinical Trials`},{name:`FAISS`,kind:`Search`,used:`Clinical Trials`}],T=`modulepreload`,E=function(e){return`/`+e},D={},O={},k=function(e){return e.pathname.endsWith(`.css`)},A=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},ee=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=E(t,n);let r=s(t),i=k(r);return A(D,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?O[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:T,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete O[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(O[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},j=1.8,M=.07,N=2.5,P=-7.4,F=.86,I=Math.atan(Math.tan(Math.PI/180*29)*1.6),L=1.35,R=.55,z=2.4,B=.42,te=.7,ne=30*Math.PI/180,re=.7,V={images:[],speed:1,playing:!0,gap:1.06,fold:1,flare:1,fringe:1,haze:1,draggable:!0,wheel:`horizontal`,preview:!1};function H(e=N){let t=8192,n=new Float64Array(8193),r=new Float64Array(8193),i=new Float64Array(8193);for(let a=0;a<=t;a++){let o=a/t*Math.PI*2;n[a]=e*Math.sin(o),r[a]=P-8*Math.cos(o),a>0&&(i[a]=i[a-1]+Math.hypot(n[a]-n[a-1],r[a]-r[a-1]))}let a=i[t],o=4096,s=new Float64Array(4097),c=new Float64Array(4097),l=0;for(let e=0;e<=o;e++){let t=e/o*a;for(;l<8191&&i[l+1]<t;)l++;let u=(t-i[l])/(i[l+1]-i[l]||1);s[e]=n[l]+(n[l+1]-n[l])*u,c[e]=r[l]+(r[l+1]-r[l])*u}return{halfWidth:e,length:a,half:a/2,m:o,ux:s,uz:c}}var U=H();U.length;function ie(e,t=U){return((e+t.half)%t.length+t.length)%t.length-t.half}var W=(e,t)=>(e%t+t)%t;function G(e,t={x:0,z:0},n=U){let r=(e%n.length+n.length)%n.length/n.length*n.m,i=Math.min(n.m-1,Math.floor(r)),a=r-i;return t.x=n.ux[i]+(n.ux[i+1]-n.ux[i])*a,t.z=n.uz[i]+(n.uz[i+1]-n.uz[i])*a,t}function K(e,t=U){let n=Math.tan(e),r={x:0,z:0};for(let e=0;e<t.half;e+=.01)if(G(e,r,t),r.z>=-.05||r.x/-r.z>n)return e;return t.half}function ae(e,t,n=1,r=U){let i=Math.abs(e);if(i<=t)return e;let a=i-t,o=Math.min(r.half-.02,t+a+R*n*a*a*(1+.35*a));return Math.sign(e)*o}function oe(e,t){let n=Math.min(1,Math.max(0,(Math.abs(e)-t)/z));return n*n*(3-2*n)}function se(e,t,n,r,i){let a=e-n,o=Math.exp(-i*r);return[n+(a+(t+i*a)*r)*o,(t-(t+i*a)*i*r)*o]}var ce=(e,t=U)=>Math.max(8,Math.round(t.length/(j*e)));function le(e,t,n,r,i,a,o,s){G(ae(e,i,a,o),s,o);let c=s.x-t.x,l=s.z-t.z;return s.x=t.x+c*n+l*r,s.z=t.z-c*r+l*n,s}function q(e,t){let n=Math.tan(t/2*(Math.PI/180)),r=j/2/(F*n),i=(r+P)/8;if(Math.abs(i)>=1)return N;let a=n*e*r/Math.sqrt(1-i*i);return a<=2.5?N:Math.ceil(a*20)/20}var J=new Map;function ue(e){if(e===2.5)return U;let t=e.toFixed(2),n=J.get(t);return n||(J.size>=8&&J.clear(),n=H(e),J.set(t,n)),n}function de(e,t){let n=Math.max(e,1)/Math.max(t,1),r=2*Math.atan(Math.tan(I)/n)*(180/Math.PI);r=Math.min(72,Math.max(58,r)),n<1&&(r+=(34-r)*Math.min(1,(1-n)/.5));let i=Math.atan(Math.tan(r/2*(Math.PI/180))*n),a=ue(q(n,r));return{aspect:n,vfov:r,track:a,exitStart:Math.max(1.2,K(i,a)-L)}}var fe=(e,t,n,r)=>W(e-t*n,r),pe=`
  attribute float exitAmt;
  varying vec2 vUv;
  varying float vExit;
  void main() {
    vUv = uv;
    vExit = exitAmt;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`,me=`
  precision highp float;
  uniform sampler2D map;
  uniform vec2 cardSize;
  uniform float radius;
  uniform vec2 coverScale;
  uniform vec3 hazeColor;
  uniform float speedSmear;
  uniform float smearScale;
  uniform float fringeScale;
  uniform float hazeScale;
  uniform float side;
  uniform float fade;
  varying vec2 vUv;
  varying float vExit;

  float sdRound(vec2 uv) {
    vec2 p = (uv - 0.5) * cardSize;
    vec2 q = abs(p) - cardSize * 0.5 + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  vec2 cover(vec2 uv) {
    return clamp((uv - 0.5) * coverScale + 0.5, 0.001, 0.999);
  }

  void main() {
    float aa = fwidth(sdRound(vUv)) * 0.75 + 1e-4;
    // Smear length in card widths: exit stretch plus a little motion blur.
    float smear = (vExit * 0.42 + speedSmear) * smearScale;
    float fringe = (vExit * 0.022 + speedSmear * 0.08) * fringeScale;

    vec3 col = vec3(0.0);
    vec3 cov = vec3(0.0);
    const int TAPS = 10;
    if (smear < 0.004) {
      vec3 m = vec3(
        1.0 - smoothstep(-aa, aa, sdRound(vUv + vec2(fringe, 0.0))),
        1.0 - smoothstep(-aa, aa, sdRound(vUv)),
        1.0 - smoothstep(-aa, aa, sdRound(vUv - vec2(fringe, 0.0)))
      );
      col = texture2D(map, cover(vUv)).rgb * m;
      cov = m;
    } else {
      for (int i = 0; i < TAPS; i++) {
        // Taps trail behind the direction of travel toward the edge, so the
        // streaks pour out of the side of the stage.
        float t = float(i) / float(TAPS - 1);
        float o = -side * t * t * smear;
        vec2 uvG = vUv + vec2(o, 0.0);
        float mR = 1.0 - smoothstep(-aa, aa, sdRound(uvG + vec2(fringe, 0.0)));
        float mG = 1.0 - smoothstep(-aa, aa, sdRound(uvG));
        float mB = 1.0 - smoothstep(-aa, aa, sdRound(uvG - vec2(fringe, 0.0)));
        // One fetch per tap; the fringe comes from the per-channel masks.
        col += texture2D(map, cover(uvG)).rgb * vec3(mR, mG, mB);
        cov += vec3(mR, mG, mB);
      }
      col /= float(TAPS);
      cov /= float(TAPS);
    }

    float alpha = max(cov.r, max(cov.g, cov.b));
    // Haze around the silhouette, tinted by the card's own colour.
    float d = max(sdRound(vUv), 0.0);
    float haze = hazeScale * vExit * exp(-d / 0.07) * (1.0 - alpha) * 0.38;
    gl_FragColor = vec4((col + hazeColor * haze) * fade, (alpha + haze) * fade);
  }
`;function he(){try{let e=document.createElement(`canvas`);return!!(e.getContext(`webgl2`)||e.getContext(`webgl`))}catch{return!1}}function ge(e,t){if(!e)return null;let n={...V,...t},r=e.querySelector(`.tf-gl`)??e,i=e.querySelector(`.tf-live`),a=e.querySelector(`.tf-toggle`),o=typeof matchMedia==`function`?matchMedia(`(prefers-reduced-motion: reduce)`):null,s=()=>o?.matches===!0,c=!1,l=null,u=[],d=(e,t,n,r)=>{e&&(e.addEventListener(t,n,r),u.push(()=>e.removeEventListener(t,n,r)))},f=!1,p=()=>!n.playing||f,m={scroll:0,velocity:B*n.speed,direction:1,fold:0,foldVel:0,dragging:!1,dragVel:0,lastInput:-1/0},h=()=>p()||s()?0:B*n.speed*m.direction,g=e=>Math.max(-26,Math.min(26,e));function _(){if(!a)return;let e=p();a.setAttribute(`aria-pressed`,String(e)),a.setAttribute(`aria-label`,e?`Play animation`:`Pause animation`)}_(),d(a,`click`,()=>{f=!f,!f&&!n.playing&&(n={...n,playing:!0}),_(),l?.invalidate()});let v=null,y=()=>!n.preview;d(e,`pointerdown`,t=>{if(n.draggable&&y()&&t.button===0&&!(t.target instanceof Element&&t.target.closest(`button`))){try{e.setPointerCapture(t.pointerId)}catch{}v={id:t.pointerId,x:t.clientX,t:performance.now()},m.dragging=!0,m.dragVel=0,m.velocity=0,e.setAttribute(`data-dragging`,``),l?.invalidate()}}),d(e,`pointermove`,e=>{if(!v||e.pointerId!==v.id)return;let t=performance.now(),n=Math.max(1,t-v.t)/1e3,i=(e.clientX-v.x)*(7.5/Math.max(r.clientWidth,1));m.scroll+=i,m.dragVel=m.dragVel*.6+i/n*.4,v.x=e.clientX,v.t=t,m.lastInput=t,l?.invalidate()});let b=t=>{if(!v||t.pointerId!==v.id)return;let n=performance.now()-v.t>90;m.velocity=n?0:g(m.dragVel),Math.abs(m.velocity)>.2&&(m.direction=Math.sign(m.velocity)),m.dragging=!1,v=null,e.removeAttribute(`data-dragging`),l?.invalidate()};d(e,`pointerup`,b),d(e,`pointercancel`,b),d(e,`lostpointercapture`,b),d(e,`wheel`,e=>{if(!y()||n.wheel===`off`)return;let t=Math.abs(e.deltaX)>Math.abs(e.deltaY);if(!t&&n.wheel!==`both`)return;e.preventDefault();let i=e.deltaMode===1?16:e.deltaMode===2?r.clientHeight:1,a=(t?-e.deltaX:e.deltaY)*i;m.velocity=g(m.velocity+a*.012),Math.abs(m.velocity)>.2&&(m.direction=Math.sign(m.velocity)),m.lastInput=performance.now(),l?.invalidate()},{passive:!1}),d(e,`keydown`,t=>{if(!y()||t.target!==e||t.key!==`ArrowRight`&&t.key!==`ArrowLeft`)return;t.preventDefault();let n=t.key===`ArrowRight`?1:-1;m.velocity=g(m.velocity+n*5.5),m.direction=n,m.lastInput=performance.now(),l?.invalidate()});let x=!0,S=typeof IntersectionObserver==`function`?new IntersectionObserver(e=>{x=e.some(e=>e.isIntersecting),x&&l?.invalidate()}):null;S?.observe(e),u.push(()=>S?.disconnect()),d(document,`visibilitychange`,()=>l?.invalidate()),o?.addEventListener&&d(o,`change`,()=>l?.invalidate());function C(){c||e.setAttribute(`data-tf-fallback`,``)}function w(t){let a;try{a=new t.WebGLRenderer({alpha:!0,antialias:!0,powerPreference:`high-performance`})}catch{return C(),null}a.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)),a.outputColorSpace=t.SRGBColorSpace,a.setClearColor(0,0);let o=a.domElement;o.className=`tf-canvas`,r.append(o);let l=new t.Scene,u=new t.PerspectiveCamera(58,1.6,.05,60),d=new t.TextureLoader;d.setCrossOrigin(`anonymous`);let f=a.capabilities.getMaxAnisotropy(),p=[],g=[];for(let e=0;e<=72;e++){let t=-.3+e/72*1.6;if(p.push(t,-.16,t,1.16),e<72){let t=e*2;g.push(t,t+2,t+1,t+1,t+2,t+3)}}let _=[],v=1,y=U;function b(){for(let e of _)l.remove(e.mesh),e.mesh.geometry.dispose(),e.material.dispose();let e=ce(n.gap,y);v=y.length/e,_=Array.from({length:e},()=>{let e=new t.BufferGeometry,n=new Float32Array(438),r=new Float32Array(146);e.setAttribute(`position`,new t.BufferAttribute(n,3).setUsage(t.DynamicDrawUsage)),e.setAttribute(`exitAmt`,new t.BufferAttribute(r,1).setUsage(t.DynamicDrawUsage)),e.setAttribute(`uv`,new t.Float32BufferAttribute(p,2)),e.setIndex(g);let i=new t.ShaderMaterial({vertexShader:pe,fragmentShader:me,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,blending:t.CustomBlending,blendSrc:t.OneFactor,blendDst:t.OneMinusSrcAlphaFactor,uniforms:{map:{value:null},cardSize:{value:new t.Vector2(j,j)},radius:{value:M},coverScale:{value:new t.Vector2(1,1)},hazeColor:{value:new t.Color(.5,.5,.5)},speedSmear:{value:0},smearScale:{value:1},fringeScale:{value:1},hazeScale:{value:1},side:{value:1},fade:{value:0}}}),a=new t.Mesh(e,i);return a.frustumCulled=!1,a.visible=!1,l.add(a),{mesh:a,positions:n,exits:r,material:i,image:-1,born:0}})}let S=[],w=[],T=new t.DataTexture(new Uint8Array([206,206,206,255]),1,1);T.colorSpace=t.SRGBColorSpace,T.needsUpdate=!0;function E(e){let n=new t.Color(.5,.5,.5);try{let t=document.createElement(`canvas`);t.width=t.height=8;let r=t.getContext(`2d`,{willReadFrequently:!0});r.drawImage(e,0,0,8,8);let i=r.getImageData(0,0,8,8).data,a=0,o=0,s=0;for(let e=0;e<i.length;e+=4)a+=i[e],o+=i[e+1],s+=i[e+2];let c=i.length/4;n.setRGB(a/c/255,o/c/255,s/c/255)}catch{}let r={};return n.getHSL(r),n.setHSL((r.h+.04)%1,Math.min(1,r.s*1.5+.15),Math.min(.62,Math.max(.42,r.l))),n}function D(){let r=n.images.length?n.images:[];if(JSON.stringify(r)!==JSON.stringify(w)){for(let e of S)e.texture?.dispose();w=[...r];for(let e of _)e.image=-1;e.removeAttribute(`data-tf-loaded`),S=w.map(e=>{let n={texture:null,aspect:1,haze:new t.Color(.5,.5,.5),done:!1};return d.load(e,e=>{if(c||!S.includes(n)){e.dispose();return}e.colorSpace=t.SRGBColorSpace,e.anisotropy=Math.min(8,f),e.minFilter=t.LinearMipmapLinearFilter;let r=e.image;n.aspect=(r.naturalWidth||r.width)/(r.naturalHeight||r.height)||1,n.haze.copy(E(r)),n.texture=e,n.done=!0,O(),K()},void 0,()=>{S.includes(n)&&(n.texture=null,n.done=!0,O(),K())}),n}),O()}}function O(){S.every(e=>e.done)&&e.setAttribute(`data-tf-loaded`,``)}let k=(e,t)=>t.set(e.aspect>1?1/e.aspect:1,e.aspect>1?1:e.aspect);function A(e,t,n){let r=S[t];if(!r?.done)return!1;if(e.image!==t){let i=e.material.uniforms;i.map.value=r.texture??T,k(r,i.coverScale.value),i.hazeColor.value.copy(r.haze),e.image===-1&&(e.born=n),e.image=t}return!0}let ee=1,N=1,P=4;function F(){ee=Math.max(1,r.clientWidth),N=Math.max(1,r.clientHeight),a.setSize(ee,N,!1);let e=de(ee,N);u.fov=e.vfov,u.aspect=e.aspect,u.updateProjectionMatrix(),P=e.exitStart,e.track!==y&&(m.scroll*=e.track.length/y.length,y=e.track,ce(n.gap,y)===_.length?v=y.length/_.length:b()),K()}let I=typeof ResizeObserver==`function`?new ResizeObserver(F):null;I?.observe(r);let L={x:0,z:0},R={x:0,z:0},z=-1;function B(e,t){let r=_.length,o=S.length,c=s(),d=c?0:Math.min(.12,Math.max(0,Math.abs(t)-2)*.01),f=m.fold>=0?1:-1,p=-1,h=1/0,g=!1;for(let t=0;t<r;t++){let i=_[t],{mesh:a,positions:s,exits:l,material:u}=i,b=t*v+m.scroll,x=ie(b,y),S=Math.floor((b+y.half)/y.length);if(!o||Math.abs(x)>y.half-1.2||!A(i,fe(t,S,r,o),e)){a.visible=!1;continue}a.visible=!0;let C=Math.min(1,Math.max(0,(Math.abs(x)-(P-4))/3.2)),w=m.fold*(1-C*C*(3-2*C)),T=Math.cos(w),E=Math.sin(w);G(ae(x+f*j*.5,P,n.flare,y),R,y);let D=0;for(let e=0;e<=72;e++){let t=x+(-.3+e/72*1.6-.5)*j;le(t,R,T,E,P,n.flare,y,L);let{x:r,z:i}=L,a=oe(t,P)*Math.min(1,n.flare);s[D]=r,s[D+1]=-1.8*.66,s[D+2]=i,s[D+3]=r,s[D+4]=j*.66,s[D+5]=i,l[e*2]=a,l[e*2+1]=a,D+=6}a.geometry.attributes.position.needsUpdate=!0,a.geometry.attributes.exitAmt.needsUpdate=!0,G(x,L,y),a.renderOrder=Math.round(-Math.hypot(L.x,L.z)*1e3);let O=u.uniforms;O.side.value=x>=0?1:-1,O.speedSmear.value=d,O.smearScale.value=(c?.25:1)*n.flare,O.fringeScale.value=(c?.3:1)*n.fringe,O.hazeScale.value=n.haze,O.fade.value=Math.min(1,(e-i.born)/600),O.fade.value<1&&(g=!0),Math.abs(x)<h&&(h=Math.abs(x),p=t)}return i&&!n.preview&&p>=0&&Math.abs(t)<1&&p!==z&&e-m.lastInput<4e3&&(z=p,i.textContent=`Image ${_[p].image+1} of ${o}`),a.render(l,u),g}let V=0,H=0;function W(){if(V=0,c)return;let e=performance.now(),t=H?Math.min(.05,(e-H)/1e3):1/60;H=e;let r=h();m.dragging?m.dragVel*=Math.exp(-t/.12):(m.velocity+=(r-m.velocity)*(1-Math.exp(-t/re)),Math.abs(m.velocity-r)<1e-4&&(m.velocity=r),m.scroll+=m.velocity*t);let i=m.dragging?m.dragVel:m.velocity,a=Math.max(0,Math.abs(i)-te)/7,o=s()?0:Math.sign(i)*ne*n.fold*Math.min(1,a);[m.fold,m.foldVel]=se(m.fold,m.foldVel,o,t,9),Math.abs(m.fold-o)<1e-5&&Math.abs(m.foldVel)<1e-5&&(m.fold=o,m.foldVel=0);let l=x&&!document.hidden,u=l?B(e,i):!1,d=m.dragging||m.velocity!==0||m.foldVel!==0||m.fold!==o,f=S.some(e=>!e.done);l&&(d||u||f)?V=requestAnimationFrame(W):H=0}function K(){!V&&!c&&(V=requestAnimationFrame(W))}let q=e=>{e.preventDefault(),cancelAnimationFrame(V),V=0},J=()=>{for(let e of S)e.texture&&(e.texture.needsUpdate=!0);T.needsUpdate=!0,K()};return o.addEventListener(`webglcontextlost`,q),o.addEventListener(`webglcontextrestored`,J),b(),D(),F(),e.setAttribute(`data-tf-ready`,``),{invalidate:K,renderNow(){B(performance.now(),m.velocity)},update(e){ce(n.gap,y)!==ce(e,y)&&b(),D(),K()},destroy(){cancelAnimationFrame(V),I?.disconnect(),o.removeEventListener(`webglcontextlost`,q),o.removeEventListener(`webglcontextrestored`,J);for(let e of _)e.mesh.geometry.dispose(),e.material.dispose();_=[];for(let e of S)e.texture?.dispose();S=[],T.dispose(),a.dispose(),a.forceContextLoss(),o.remove()}}}return he()?ee(()=>import(`./three.module-e1T0C05J.js`).then(e=>{c||(l=w(e))}),[]).catch(C):C(),{setConfig(e){if(c)return;let t=n;n={...V,...e},n.playing!==t.playing&&(f=!1),_(),l?.update(t.gap)},setTime(e){!c&&Number.isFinite(e)&&(m.scroll=Math.max(0,e)*B*n.speed,m.velocity=h(),m.fold=0,m.foldVel=0,l?.renderNow(),l?.invalidate())},get scroll(){return m.scroll},destroy(){c=!0,u.forEach(e=>e()),u.length=0,l?.destroy(),l=null,e.removeAttribute(`data-tf-ready`),e.removeAttribute(`data-tf-loaded`),e.removeAttribute(`data-dragging`)}}}function _e(e){if(!e)return;let t=e.querySelector(`.form-status`),n=e.querySelector(`button[type=submit]`);e.addEventListener(`submit`,async r=>{r.preventDefault(),n.disabled=!0,t.textContent=`Sending…`;try{let n=await fetch(e.action,{method:`POST`,body:new FormData(e),headers:{Accept:`application/json`}});if(!n.ok)throw Error(String(n.status));e.reset(),t.textContent=`Thanks, your message is on its way. I'll reply soon.`}catch{t.textContent=`That didn't send. Please email me at dgopal1@depaul.edu instead.`}finally{n.disabled=!1}})}n.registerPlugin(u);var Y=(e,t=document)=>t.querySelector(e),X=(e,t=document)=>Array.from(t.querySelectorAll(e)),Z=matchMedia(`(prefers-reduced-motion: reduce)`).matches,ve=()=>window.innerWidth/(window.innerWidth<=900?640:1280);document.documentElement.classList.add(`booted`);var ye=document.documentElement.style;ye.setProperty(`--topo-light`,t(`rgba(22,19,15,.08)`,11)),ye.setProperty(`--topo-dark`,t(`rgba(243,238,230,.07)`,23)),X(`[data-logos]`).forEach(e=>e.innerHTML=c());var be=Y(`#hof-grid`),xe=Array.from({length:4},()=>{let e=document.createElement(`div`);return e.className=`hof-col`,be.appendChild(e),e});w.forEach((e,t)=>{let r=document.createElement(`div`);if(r.className=`hcard`,r.innerHTML=`
    <svg class="hcard-border" viewBox="0 0 301 230" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 0.5H300.5V204H181L157 229.5H0.5Z" /></svg>
    <span class="hcard-kind label">${e.kind}</span>
    <span class="hcard-name">${e.name}</span>
    ${e.used?`<span class="hcard-used">${e.used}</span>`:``}`,xe[t%4].appendChild(r),Z)return;let i=r.querySelector(`.hcard-name`);r.addEventListener(`pointermove`,e=>{let t=r.getBoundingClientRect(),a=(e.clientX-t.left)/t.width-.5,o=(e.clientY-t.top)/t.height-.5;n.to(i,{rotateY:a*14,rotateX:-o*10,x:a*8,duration:.5,transformPerspective:700})}),r.addEventListener(`pointerleave`,()=>n.to(i,{rotateY:0,rotateX:0,x:0,duration:.6}))}),Z||(X(`.reveal`).forEach(r),X(`[data-type]`).forEach(e)),_e(Y(`#contact-form`));var Q=Z?null:new i({lerp:.1,autoRaf:!1});Q&&(Q.on(`scroll`,u.update),n.ticker.add(e=>Q.raf(e*1e3)),n.ticker.lagSmoothing(0),Q.stop()),X(`a[href^="#"]`).forEach(e=>e.addEventListener(`click`,t=>{let n=e.getAttribute(`href`),r=n===`#top`?0:document.querySelector(n);r!==null&&(t.preventDefault(),Ce(),Q?Q.scrollTo(r,{duration:1.6}):r===0?scrollTo(0,0):r.scrollIntoView())}));var Se=Y(`#menu-btn`);function Ce(){document.body.classList.contains(`menu-open`)&&(document.body.classList.remove(`menu-open`),Se.setAttribute(`aria-expanded`,`false`),Se.setAttribute(`aria-label`,`Open menu`),Y(`#menu`).setAttribute(`aria-hidden`,`true`),Q?.start())}Se.addEventListener(`click`,()=>{if(document.body.classList.contains(`menu-open`))return Ce();document.body.classList.add(`menu-open`),Se.setAttribute(`aria-expanded`,`true`),Se.setAttribute(`aria-label`,`Close menu`),Y(`#menu`).setAttribute(`aria-hidden`,`false`),Q?.stop()}),addEventListener(`keydown`,e=>e.key===`Escape`&&Ce());function we(e){document.body.dataset.hdr=e}X(`[data-theme]`).forEach(e=>{(e.id!==`hero`||Z)&&u.create({trigger:e,start:`top 60px`,end:`bottom 60px`,onToggle:t=>t.isActive&&we(e.dataset.theme)})});var Te=Y(`#hero-gl`),Ee=Y(`.hero-fallback`),De=(Z?Promise.resolve(null):C(Te,{src:`/img/portrait.jpg`,revealHover:[Y(`#next-race`)]})).catch(e=>(console.error(e),null)).then(e=>(e?Ee.hidden=!0:Te.hidden=!0,e));function Oe(){let e=Y(`.hero-card`),t=Y(`.hero-inner`),r=Y(`.msg-photo`),i=ve(),a=innerWidth,o=innerHeight;n.timeline({defaults:{ease:`none`},scrollTrigger:{trigger:`#hero`,start:`top top`,end:`bottom bottom`,scrub:!0,onUpdate:e=>{document.body.classList.toggle(`past-hero`,e.progress>.02),e.isActive&&we(e.progress>.06?`dark`:`light`),De.then(t=>{t?.setActive(e.progress<.5),t?.setCursor(e.progress<.03)})},onLeaveBack:()=>we(`light`)}}).to([`#next-race`,`.hero-copy`,`.hero-hint`],{autoAlpha:0,y:20,duration:.03},0).to(e,{width:a-28*i,height:o-28*i,duration:.08},0).to(e,{width:696*i,height:382*i,duration:.2},.08).to(t,{scale:.62,duration:.2},.08).to(r,{opacity:1,duration:.14},.14).to([Te,Ee],{opacity:0,duration:.12},.18).to(e,{width:444*i,height:280*i,duration:.2},.28).to(e,{width:420*i,height:270*i,y:-95*i,duration:.24},.48).fromTo(`.msg-row-1`,{xPercent:0},{xPercent:-28,duration:1},0).fromTo(`.msg-row-2`,{xPercent:-30},{xPercent:-2,duration:1},0).fromTo(`.msg-head`,{autoAlpha:0},{autoAlpha:1,duration:.08},.2).to({},{duration:.28},.72)}function $(e,t,n){u.create({trigger:e,start:t,once:!0,onEnter:n})}function ke(){$(`.manifesto`,`top 75%`,()=>{s(Y(`.manifesto .label`),30),a(Y(`.mani-text`))}),$(`.work`,`top 70%`,()=>{a(Y(`.work-title`)),setTimeout(()=>s(Y(`.work-copy`),90),300)}),$(`#halo`,`top 45%`,()=>{a(Y(`.store-title`)),setTimeout(()=>a(Y(`.store-copy`)),250)}),$(`#experience`,`top 70%`,()=>{a(Y(`.xp-sec .sec-title`)),setTimeout(()=>s(Y(`.sec-copy`),90),300)}),$(`.hof`,`top 70%`,()=>{a(Y(`.hof-title`)),setTimeout(()=>s(Y(`.hof-copy`),90),300)}),$(`.hof-cta`,`top 80%`,()=>a(Y(`.hof-cta-text`))),$(`.partners`,`top 65%`,()=>{a(Y(`.partners-title`)),setTimeout(()=>X(`.partners-copy .reveal`).forEach(e=>a(e)),200)}),$(`.soc-title`,`top 80%`,()=>a(Y(`.soc-title`))),$(`.soc-follow`,`top 85%`,()=>a(Y(`.soc-follow`))),$(`.contact`,`top 70%`,()=>a(Y(`.contact-title`)))}function Ae(){let e=ge(Y(`.tf-root`),{images:[`nexora-1`,`trials-1`,`inventory-1`,`halo-1`,`nexora-2`,`trials-2`,`inventory-2`,`halo-2`,`nexora-3`,`trials-3`,`inventory-3`,`halo-3`].map(e=>`/img/cards/${e}.jpg`),speed:.9,playing:!0,gap:1.06,fold:1,flare:1,fringe:1,haze:1,draggable:!0,wheel:`horizontal`});addEventListener(`pagehide`,()=>e?.destroy(),{once:!0}),Z||n.from(`.proj`,{y:30,autoAlpha:0,duration:.8,ease:`power3.out`,stagger:.08,scrollTrigger:{trigger:`.proj-list`,start:`top 85%`}})}function je(){n.fromTo(`.onoff-edge-l`,{xPercent:-100},{xPercent:0,ease:`none`,scrollTrigger:{trigger:`.onoff-wrap`,start:`top bottom`,end:`top top`,scrub:!0}}),n.fromTo(`.onoff-edge-r`,{xPercent:100},{xPercent:0,ease:`none`,scrollTrigger:{trigger:`.onoff-wrap`,start:`top bottom`,end:`top top`,scrub:!0}}),n.fromTo(`.onoff-cols`,{y:60*ve(),autoAlpha:0},{y:0,autoAlpha:1,duration:1,ease:`power3.out`,scrollTrigger:{trigger:`.onoff`,start:`top 70%`}}),n.fromTo(`.fullbleed img`,{yPercent:-12},{yPercent:0,ease:`none`,scrollTrigger:{trigger:`.fullbleed`,start:`top bottom`,end:`bottom top`,scrub:!0}})}function Me(){n.fromTo(`.store-curve path`,{attr:{d:`M0 0H1280V200C900 0 380 0 0 200Z`}},{attr:{d:`M0 0H1280V0C900 0 380 0 0 0Z`},ease:`none`,scrollTrigger:{trigger:`.store`,start:`top bottom`,end:`top 10%`,scrub:!0}}),X(`[data-speed]`).forEach(e=>n.fromTo(e,{y:0},{y:()=>-parseFloat(e.dataset.speed)*400*ve(),ease:`none`,scrollTrigger:{trigger:`.store`,start:`top bottom`,end:`bottom top`,scrub:!0}}))}function Ne(){n.from(`.caps li`,{y:30,autoAlpha:0,duration:.7,ease:`power3.out`,stagger:.08,scrollTrigger:{trigger:`.caps`,start:`top 85%`}}),X(`.xp`).forEach(e=>n.from(e,{y:40,autoAlpha:0,duration:.8,ease:`power3.out`,scrollTrigger:{trigger:e,start:`top 88%`}}));let e=ve();[1,3].forEach(t=>n.fromTo(X(`.hof-col`)[t],{y:120*e},{y:21*e,ease:`none`,scrollTrigger:{trigger:`#hof-grid`,start:`top bottom`,end:`bottom 60%`,scrub:!0}})),X(`.hcard`).forEach(e=>n.from(e,{y:40,autoAlpha:0,duration:.8,ease:`power3.out`,scrollTrigger:{trigger:e,start:`top 92%`}}))}function Pe(){n.fromTo(`.script-big .script-mask`,{strokeDashoffset:1},{strokeDashoffset:0,ease:`none`,scrollTrigger:{trigger:`.partners`,start:`top 70%`,end:`center 40%`,scrub:!0}}),n.from(`.acard`,{y:40,autoAlpha:0,duration:.8,ease:`power3.out`,stagger:.07,scrollTrigger:{trigger:`.about-grid`,start:`top 85%`}})}function Fe(){let e=X(`.logos-track`).map(e=>n.to(e,{xPercent:-25,duration:40,ease:`none`,repeat:-1}));Q?.on(`scroll`,({velocity:t})=>{let r=1+Math.min(4,Math.abs(t)*.25);e.forEach(e=>n.to(e,{timeScale:r,duration:.3,overwrite:!0}))})}function Ie(){let e=X(`.post-card`),t=(e.length-1)/2,n=n=>{innerWidth<=900||e.forEach((e,r)=>{let i=r-t;e.style.zIndex=String(10-Math.abs(i)),e.style.transform=`translateX(-50%) rotate(${i*9+n}deg)`})};n(0),u.create({trigger:`.socials`,start:`top bottom`,end:`bottom top`,scrub:!0,onUpdate:e=>n((.5-e.progress)*10)});let r=X(`.soc-icon .ic`);u.create({trigger:`.socials`,start:`top 90%`,end:`top 20%`,scrub:!0,onUpdate:e=>{let t=Math.min(2,Math.floor(e.progress*3));r.forEach((e,n)=>e.classList.toggle(`on`,n===t))}}),r[0].classList.add(`on`)}function Le(){$(`.foot`,`top 60%`,()=>{a(Y(`.foot-title`)),X(`.foot .reveal-list`).forEach((e,t)=>setTimeout(()=>a(e),250+t*120))}),n.fromTo(`.foot-kai`,{yPercent:35},{yPercent:0,ease:`none`,scrollTrigger:{trigger:`.foot`,start:`top bottom`,end:`bottom bottom`,scrub:!0}})}function Re(){let e=Y(`.loader-svg`),t=innerWidth,r=innerHeight;e.setAttribute(`viewBox`,`0 0 ${t} ${r}`),X(`.loader-mask-bg, .loader-fill`,e).forEach(e=>{e.setAttribute(`width`,String(t)),e.setAttribute(`height`,String(r))});let i=Math.min(t,r)/618*.62,a=`translate(${t/2} ${r/2})`,o=Y(`.loader-window`,e),s=Y(`.loader-mono`,e),c=(e,t)=>e.setAttribute(`transform`,`${a} scale(${t})`);c(o,1e-4),c(s,i);let l={m:0,w:1e-4};n.timeline({delay:.2}).fromTo(s,{opacity:0},{opacity:1,duration:.5},.4).to(l,{m:1,duration:.5,ease:`power2.out`,onUpdate:()=>c(s,i*(.7+.3*l.m))},.4).set(s,{opacity:0},1.7).set(l,{w:i},1.7).to(l,{w:i*90,duration:1.1,ease:`expo.in`,onUpdate:()=>c(o,l.w)},1.7).to(`.loader-label`,{opacity:0,duration:.2},1.7).add(ze,2.8).fromTo([`.hdr`,`#next-race`,`.hero-copy`,`.hero-hint`],{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.6,ease:`power3.out`,stagger:.08},2.5)}function ze(){Y(`#loader`)?.remove(),document.body.classList.add(`ready`),Q?.start()}async function Be(){await document.fonts.ready,Z||o(),Ae(),Z?ze():(Oe(),ke(),je(),Me(),Ne(),Pe(),Fe(),Ie(),Le(),await De,Re()),u.refresh()}Be();var Ve=0;addEventListener(`resize`,()=>{clearTimeout(Ve),Ve=window.setTimeout(()=>{Z||o(),u.refresh()},250)}),l(`.more-card`);