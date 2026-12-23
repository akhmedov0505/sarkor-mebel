/* Маленькая обвязка над three.js: сцена, свет, формы со скруглением, нарисованные текстуры */
window.K3=(function(){if(!window.THREE)return null;var T=THREE,K={T:T,still:matchMedia('(prefers-reduced-motion:reduce)').matches};
K.stage=function(box,o){o=o||{};var r;try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
var fb=box.querySelector('.fb');if(fb)fb.hidden=true;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=o.shadow!==false;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=o.exp||1;
var el=r.domElement;el.setAttribute('role','img');el.setAttribute('aria-label',o.label||'Объёмная сцена');el.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y';box.appendChild(el);
var S={r:r,el:el,scene:new T.Scene(),cam:new T.PerspectiveCamera(o.fov||30,1,.05,200),box:box,tick:null,time:0,on:false,ptr:{x:0,y:0}};
S.size=function(){var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);S.cam.aspect=w/h;S.w=w;S.h=h;if(S.fit)S.fit(w,h);S.cam.updateProjectionMatrix()};new ResizeObserver(S.size).observe(box);
new IntersectionObserver(function(e){S.on=e[e.length-1].isIntersecting},{threshold:0.02}).observe(box);
var last=0,slow=0,pr=r.getPixelRatio();(function f(n){requestAnimationFrame(f);if(!S.on||document.hidden){last=0;return}var dt=last?Math.min(.05,(n-last)/1000):.016;last=n;S.time+=dt;slow=slow*.92+(dt>.034?.08:0);if(slow>.8&&pr>1){pr=Math.max(1,pr-.5);slow=0;r.setPixelRatio(pr);S.size()}if(S.tick)S.tick(dt,S.time);r.render(S.scene,S.cam)})(0);setTimeout(S.size,0);return S};
/* мягкое окружение для отражений: светлая комната с панелями света */
K.env=function(S,c){c=c||{};var s=new T.Scene();var room=new T.Mesh(new T.BoxGeometry(20,12,20),new T.MeshBasicMaterial({color:c.room||0x8d9291,side:T.BackSide}));s.add(room);
function p(x,y,z,w,h,k,col){var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col||0xffffff).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
(c.lights||[[0,5.8,.01,9,9,5],[-9,2,3,4,8,4],[9,3,-2,3,7,3],[0,1,9.5,10,3,1.6]]).forEach(function(a){p.apply(0,a)});var g=new T.PMREMGenerator(S.r),t=g.fromScene(s,.03).texture;S.scene.environment=t;g.dispose();return t};
K.sun=function(S,o){var l=new T.DirectionalLight(o.c||0xfff2e0,o.i||2.4);l.position.fromArray(o.p);l.target.position.fromArray(o.t||[0,0,0]);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=o.r||5;l.shadow.bias=-.0005;l.shadow.normalBias=.03;var c=l.shadow.camera,s=o.s||6;c.left=c.bottom=-s;c.right=c.top=s;c.near=.5;c.far=o.far||50;S.scene.add(l,l.target);return l};
/* скруглённый блок: сетка сгущается к краям и проецируется на скругление */
var cache={};K.rb=function(w,h,d,b){b=Math.min(b==null?.03:b,w/2.02,h/2.02,d/2.02);var k=[w,h,d,b].map(function(v){return v.toFixed(3)}).join();if(cache[k])return cache[k];
if(b<.0075||Math.max(w,h,d)<.14&&b<.03)return cache[k]=new T.BoxGeometry(w,h,d);var m=b>.045?5:b<.02?2:3,x=new T.BoxGeometry(w,h,d,m*2,m*2,m*2),p=x.attributes.position,N=x.attributes.normal,v=new T.Vector3(),q=new T.Vector3(),H=[w/2,h/2,d/2],I=[w/2-b,h/2-b,d/2-b],A=['x','y','z'];
for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);A.forEach(function(a,j){var t=Math.round(v[a]/H[j]*m),s=Math.sign(t);t=Math.abs(t);v[a]=t<1?0:s*(I[j]+b*(t-1)/(m-1));q[a]=Math.max(-I[j],Math.min(I[j],v[a]))});v.sub(q).normalize();N.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,q.x+v.x*b,q.y+v.y*b,q.z+v.z*b)}
return cache[k]=x};
K.mesh=function(g,geo,mat,x,y,z,o){var m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=!(o&&o.nocast);m.receiveShadow=true;if(o){if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz}g.add(m);return m};
K.box=function(g,w,h,d,x,y,z,mat,b,o){return K.mesh(g,K.rb(w,h,d,b),mat,x,y,z,o)};
K.cyl=function(g,a,b,h,x,y,z,mat,o){return K.mesh(g,new T.CylinderGeometry(a,b,h,o&&o.n||24),mat,x,y,z,o)};
K.lathe=function(g,pts,x,y,z,mat,n){return K.mesh(g,new T.LatheGeometry(pts.map(function(p){return new T.Vector2(p[0],p[1])}),n||40),mat,x,y,z)};
K.canvas=function(w,h,f,rx,ry,srgb){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
K.weave=function(n){return K.canvas(256,256,function(x){for(var i=0;i<64;i++)for(var j=0;j<64;j++){var v=((i+j)%2?180:118)+Math.random()*60-30|0;x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(i*4,j*4,4,4)}},n||4,n||4)};
K.grain=function(a,b,rx,ry){return K.canvas(512,512,function(x,w,h){x.fillStyle=a;x.fillRect(0,0,w,h);x.globalAlpha=.22;x.strokeStyle=b;for(var i=0;i<130;i++){var y=Math.random()*h,k=Math.random()*6;x.lineWidth=.5+Math.random()*1.8;x.beginPath();x.moveTo(0,y);for(var q=0;q<=w;q+=16)x.lineTo(q,y+Math.sin(q*.012+k)*5+Math.sin(q*.05+k*3)*1.2);x.stroke()}},rx||1,ry||1,true)};
K.std=function(c,r,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.7:r},o||{}))};
K.ease=function(u){u=Math.max(0,Math.min(1,u));return 1-Math.pow(1-u,4)};
K.drag=function(S,cb,tap){var d=null,m=0,el=S.el;function P(e){var b=el.getBoundingClientRect();S.ptr.x=(e.clientX-b.left)/b.width*2-1;S.ptr.y=1-(e.clientY-b.top)/b.height*2}
el.addEventListener('pointerdown',function(e){d=[e.clientX,e.clientY];m=0;try{el.setPointerCapture(e.pointerId)}catch(_){}});el.addEventListener('pointermove',function(e){P(e);if(!d)return;var x=e.clientX-d[0],y=e.clientY-d[1];m+=Math.abs(x)+Math.abs(y);d=[e.clientX,e.clientY];cb(x,e.pointerType==='mouse'?y:0)});
function up(e){if(d&&m<7&&tap&&e.type==='pointerup'){P(e);tap(e)}d=null}el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)};
return K})();
/* склейка неподвижной группы: по одной сетке на материал */
K3&&(K3.bake=function(g){var T=K3.T,by=new Map();g.updateMatrixWorld(true);var inv=new T.Matrix4().copy(g.matrixWorld).invert(),mx=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),kill=[];g.traverse(function(m){if(!m.isMesh)return;var k=m.material.uuid+(m.castShadow?1:0);if(!by.has(k))by.set(k,{mat:m.material,cast:m.castShadow,l:[]});by.get(k).l.push(m)});
by.forEach(function(q){var P=[],N=[],U=[],I=[],o=0;q.l.forEach(function(m){var a=m.geometry.attributes,p=a.position,n=a.normal,u=a.uv,x=m.geometry.index,i;mx.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mx);for(i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mx);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}var fl=mx.determinant()<0;if(x)for(i=0;i<x.count;i+=3){I.push(o+x.getX(i),o+x.getX(i+(fl?2:1)),o+x.getX(i+(fl?1:2)))}else for(i=0;i<p.count;i+=3)I.push(o+i,o+i+(fl?2:1),o+i+(fl?1:2));o+=p.count;kill.push(m)});
var G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);q.g=new T.Mesh(G,q.mat);q.g.castShadow=q.cast;q.g.receiveShadow=true});
kill.forEach(function(m){m.parent.remove(m)});by.forEach(function(q){g.add(q.g)});return g});
