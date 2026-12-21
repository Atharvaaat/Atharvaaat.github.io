/* Planet workshop. Every surface is generated on the graphics card once, stored in a texture, and then lit in real time.
   No image files are used. window.PLANETS.make(THREE, renderer) returns the builders used by universe.js. */
window.PLANETS = (function () {
  'use strict';

  const NOISE = `
  vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
  float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+vec3(17.1,3.7,9.2);a*=.5;}return s;}
  float ridge(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*(1.-abs(2.*vn(p)-1.));p=p*2.1+vec3(5.3,1.7,8.1);a*=.5;}return s;}
  vec4 worley(vec3 x){vec3 p=floor(x),f=fract(x);float d1=8.,d2=8.,id=0.;
    for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k));vec3 o=h3(p+g);vec3 r=g+o-f;float d=dot(r,r);
      if(d<d1){d2=d1;d1=d;id=o.x;}else if(d<d2)d2=d;}
    return vec4(sqrt(d1),sqrt(d2),id,0.);}`;

  /* one shader, eleven kinds of world. pass 0: colour + glow. pass 1: height, shine, clouds. */
  const BAKE = `
  precision highp float;varying vec2 vUv;uniform int uType;uniform int uPass;uniform float uSeed;uniform vec3 c0,c1,c2,c3;
  ${NOISE}
  vec3 ramp(float t){t=clamp(t,0.,1.);return t<.33?mix(c0,c1,t/.33):t<.66?mix(c1,c2,(t-.33)/.33):mix(c2,c3,(t-.66)/.34);}
  void main(){
    float lon=vUv.x*6.2831853,lat=(vUv.y-.5)*3.14159265;
    vec3 d=vec3(-cos(lon)*cos(lat),sin(lat),sin(lon)*cos(lat));vec3 q=d*2.+uSeed*3.17;
    vec3 col=c1;float glow=0.,hgt=.5,shine=0.,cloud=0.;
    vec3 w=vec3(fbm(q*1.3+4.),fbm(q*1.3+9.),fbm(q*1.3+13.))-.5;
    if(uType==0||uType==9){
      float n=fbm(q*(uType==9?1.9:1.15)+w*1.6);float sea=uType==9?.555:.49;
      float land=smoothstep(sea-.004,sea+.012,n);float m=ridge(q*3.+w*2.);
      float e=clamp((n-sea)/.22,0.,1.);
      vec3 ocean=mix(c0*.55,mix(c0,c1,.75),smoothstep(sea-.16,sea,n));
      ocean=mix(ocean,mix(c1,c2,.55),smoothstep(sea-.035,sea,n)*(uType==9?1.:.6));
      vec3 ground=ramp(.42+e*.55+(m-.5)*.5);
      ground=mix(ground,c3,smoothstep(.0,.05,.05-e)*(uType==9?.75:.35));
      col=mix(ocean,ground,land);
      float ice=smoothstep(.83,.93,abs(d.y)+(n-.5)*.35);col=mix(col,vec3(.93,.96,1.),ice*.85);
      hgt=mix(.32,.4+e*.45+m*.22*e,land);shine=(1.-land)*(1.-ice);
      vec4 c=worley(q*15.);float dens=smoothstep(.44,.66,fbm(q*2.6+31.));
      float roads=1.-smoothstep(.0,.055,c.y-c.x);float spots=smoothstep(.3,.02,c.x)*step(.35,c.z);
      float dust=smoothstep(.72,.95,vn(q*90.));
      glow=land*(1.-ice)*dens*clamp(roads*.4+spots*.95+dust*.6,0.,1.);
      cloud=smoothstep(.5,.78,fbm(q*1.8+w*3.2+50.))*.95;
    }else if(uType==1){
      float y=d.y*5.+uSeed;float t=fbm(vec3(d.x*1.2,y*1.6,d.z*1.2)+w*1.1);
      float f=fbm(vec3(d.x*3.,d.y*18.,d.z*3.)+w*4.+uSeed);
      float b=.5+.5*sin(y*2.6+t*5.+f*1.6);
      vec3 sp=normalize(vec3(.75,-.28,.6));float sd=distance(d*vec3(1.,1.7,1.),sp*vec3(1.,1.7,1.));
      float sw=smoothstep(.42,.0,sd);float spiral=.5+.5*sin(sd*46.+atan(d.y-sp.y,d.x-sp.x)*2.+f*4.);
      b=mix(b,mix(.95,.15,spiral*.6+sd),sw);
      col=ramp(b*.86+f*.22-.04);col=mix(col,c3,smoothstep(.62,.9,f)*.45);col*=mix(1.,.72,smoothstep(.6,1.,abs(d.y)));
      hgt=.5+f*.05;
    }else if(uType==2){
      float n=fbm(q*1.4+w*2.);float r=ridge(q*2.2+w*2.6);
      float strata=.5+.5*sin((n*7.+r*3.)*4.);
      vec4 cr=worley(q*2.6);float crater=smoothstep(.34,.28,cr.x)*step(.62,cr.z);float rim=smoothstep(.05,.0,abs(cr.x-.33))*step(.62,cr.z);
      float can=smoothstep(.70,.82,r);
      col=ramp(.2+n*.65+strata*.13);col=mix(col,c0,can*.7);col=mix(col,col*.62,crater);col+=c3*rim*.22;
      col=mix(col,c3,smoothstep(.8,.98,abs(d.y)+n*.12)*.8);
      hgt=.35+n*.45+strata*.05-can*.28-crater*.18+rim*.16;
      cloud=smoothstep(.56,.85,fbm(q*vec3(1.3,3.,1.3)+w*2.+70.));
    }else if(uType==3){
      vec4 c=worley(q*1.35+w*.5);float edge=c.y-c.x;
      col=ramp(fract(c.z*3.7)*.95+.03);
      float lines=smoothstep(.09,.0,abs(fract(c.x*9.)-.5)-.40);
      col=mix(col*.82,col*1.12,smoothstep(.0,.9,1.-c.x));col=mix(col,c3,lines*.28);
      col=mix(c0*.7,col,smoothstep(.0,.045,edge));
      hgt=.3+floor((1.-c.x)*8.)/8.*.5;glow=smoothstep(.035,.0,edge)*.0;shine=.25;
    }else if(uType==4){
      vec4 a=worley(q*1.55+w*.35);vec4 b=worley(q*4.6+w*.2);
      float l1=smoothstep(.055,.0,a.y-a.x),l2=smoothstep(.05,.0,b.y-b.x)*smoothstep(.62,.3,a.x);
      float hub=smoothstep(.16,.03,a.x);float n=fbm(q*3.);
      col=mix(c0,c1,n*.95);glow=clamp(l1*.75+l2*.38+hub,0.,1.);col=mix(col,mix(c2,c3,hub),glow*.9);
      hgt=.4+n*.3+glow*.08;
    }else if(uType==6){
      float r=ridge(q*1.9+w*1.8),n=fbm(q*3.);col=mix(c0,c1,n);col=mix(col,c2,smoothstep(.62,.8,n)*.5);
      glow=smoothstep(.66,.84,r);col=mix(col,c3,glow);hgt=.4+n*.4-glow*.2;
    }else if(uType==7){
      float s=d.x*.86+d.y*.5+(fbm(q*2.4)-.5)*.34;float side=smoothstep(-.012,.012,s);
      float n=fbm(q*2.2+w*2.);vec4 cr=worley(q*3.4+w);float cracks=smoothstep(.05,.0,cr.y-cr.x);
      vec3 ice=mix(c1,vec3(1.),n*.6);ice=mix(ice,mix(c0,c1,.5),cracks*.75);
      float r=ridge(q*2.3+w*2.);float lava=smoothstep(.66,.82,r);vec3 hot=mix(c0*.28,c2*.42,n);
      col=mix(ice,mix(hot,mix(c2,c3,lava),lava),side);float seam=smoothstep(.035,.0,abs(s));col=mix(col,c3,seam);
      glow=max(lava*side,seam);hgt=.45+n*.3-cracks*(1.-side)*.15;shine=(1.-side)*.7;
    }else if(uType==8){
      vec4 a=worley(q*2.7),b=worley(q*9.);float edge=smoothstep(.0,.05,a.y-a.x);
      col=mix(c1,c2,fract(a.z*5.3)*.75+vn(q*30.)*.12);col=mix(col,col*.78,smoothstep(.06,.0,b.y-b.x));col=mix(c0*.6,col,edge);
      float lit=(1.-smoothstep(.0,.022,a.y-a.x));glow=lit*.85+step(.93,b.z)*smoothstep(.12,.05,b.x)*.9;col=mix(col,c3,glow);
      hgt=.3+edge*.25+fract(a.z*7.7)*.2;shine=.85*edge;
    }else if(uType==10){
      vec4 a=worley(q*2.3),b=worley(q*5.6+4.);float fa=fract(a.z*9.1),fb=fract(b.z*7.3);
      col=ramp(.18+fa*.5+fb*.32);float e=smoothstep(.05,.0,a.y-a.x);col=mix(col,vec3(1.),e*.7+smoothstep(.04,.0,b.y-b.x)*.25);
      hgt=fa*.6+fb*.3;shine=.9;glow=e*.12;
    }else if(uType==20){
      float n=fbm(q*.9+w*2.2),m=fbm(q*1.7+w*3.+20.);float band=exp(-pow((d.y*.92+d.x*.38+(n-.5)*.7)*2.1,2.));
      col=mix(vec3(.013,.013,.042),c0*.5,smoothstep(.35,.75,n));col=mix(col,c1*.52,band*smoothstep(.38,.8,m));
      col+=c2*.30*pow(band,2.5)*smoothstep(.45,.8,n);col*=1.-.62*band*smoothstep(.5,.72,fbm(q*3.4+w*4.+7.));
    }
    if(uPass==0)gl_FragColor=vec4(col,uType==20?1.:glow);else gl_FragColor=vec4(hgt,shine,cloud,1.);
  }`;

  const VERT = `varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const TONE = `vec3 tone(vec3 x){x*=1.06;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;

  const SURF = `
  precision highp float;varying vec2 vUv;varying vec3 vN;varying vec3 vW;uniform sampler2D tA,tB;uniform vec3 uL,uAtm,uNight;uniform float uTime,uCloud,uAlways,uTexel,uDim,uClose;uniform mat3 uRot;
  ${TONE}
  float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec4 a=texture2D(tA,vUv);vec4 b=texture2D(tB,vUv);
    float cl=max(.12,cos((vUv.y-.5)*3.14159));
    float hx=texture2D(tB,vUv+vec2(uTexel,0.)).r-texture2D(tB,vUv-vec2(uTexel,0.)).r;float hy=texture2D(tB,vUv+vec2(0.,uTexel*2.)).r-texture2D(tB,vUv-vec2(0.,uTexel*2.)).r;
    vec3 up=normalize(uRot*vec3(0.,1.,0.));vec3 T=normalize(cross(up,N)+1e-5),B=cross(N,T);
    float det=uClose>0.?(vn2(vUv*vec2(1700.,850.))+.5*vn2(vUv*vec2(4300.,2100.))-.75)*uClose:0.;
    vec3 n=normalize(N-(T*hx/cl+B*hy)*3.4*(1.-b.g*.8));
    float ndl=dot(n,uL),g=dot(N,uL);float day=smoothstep(-.10,.32,g);float dif=clamp(ndl*.92+.08,0.,1.)*smoothstep(-.14,.12,g);
    vec3 col=a.rgb*a.rgb*(1.+det*.35);
    vec3 warm=mix(vec3(1.,.52,.30),vec3(1.,.965,.90),smoothstep(-.05,.45,g));
    vec3 o=col*(dif*2.05*warm+uAtm*uAtm*.035);
    vec3 H=normalize(uL+V);float gli=pow(max(dot(n,H),0.),190.)*b.g*.45*day;
    float glow=a.a;vec3 gl=mix(uNight*uNight,a.rgb*a.rgb*1.5,uAlways);
    float ng=mix(1.-smoothstep(-.12,.14,g),1.,uAlways);o+=gl*glow*ng*mix(vec3(1.25,.86,.5),vec3(1.),uAlways)*mix(1.7,1.5+.35*sin(uTime*1.4+vUv.x*30.),uAlways);
    vec2 cu=vUv+vec2(uTime*.0016,0.);float c=texture2D(tB,cu).b*uCloud;float cs=texture2D(tB,cu+vec2(.006,.004)).b*uCloud;
    o*=1.-cs*.42*day;o+=warm*gli*(1.-c);o=mix(o,vec3(.96,.95,1.)*warm*(dif*1.35+.012),c*.9);
    float fr=pow(1.-max(dot(N,V),0.),2.6);o+=uAtm*uAtm*fr*(smoothstep(-.32,.5,g))*1.15;
    gl_FragColor=vec4(pow(tone(o),vec3(1./2.2))*uDim,1.);
  }`;

  /* air: brightness depends on how closely the line of sight passes the planet */
  const AIR = `
  precision highp float;varying vec3 vW;uniform vec3 uC,uL,uAtm;uniform float uR,uDim;
  void main(){vec3 rd=normalize(vW-cameraPosition);vec3 oc=uC-cameraPosition;float t=dot(oc,rd);vec3 p=cameraPosition+rd*t;float b=length(p-uC)/uR;
    float k=exp(-max(b-1.,0.)*15.)+.32*exp(-max(b-1.,0.)*4.6);k*=smoothstep(1.42,1.05,b);
    float l=smoothstep(-.42,.62,dot(normalize(p-uC),uL));float back=pow(max(dot(rd,uL),0.),6.);
    vec3 c=mix(uAtm,vec3(1.,.72,.45),back*.6);gl_FragColor=vec4(c*k*(l*.95+back*.8)*uDim,1.);}`;

  const RINGF = `
  precision highp float;varying vec3 vW;varying vec3 vP;uniform vec3 uC,uL,cA,cB;uniform float uR,r0,r1,uDim;
  float h(float x){return fract(sin(x*127.1)*43758.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
  void main(){float r=length(vP.xy);float t=(r-r0)/(r1-r0);if(t<0.||t>1.)discard;
    float d=n(t*26.)*.55+n(t*90.)*.3+n(t*260.)*.15;d=smoothstep(.22,.78,d);d*=smoothstep(0.,.06,t)*smoothstep(1.,.9,t);d*=1.-.9*smoothstep(.03,.0,abs(t-.62));
    vec3 v=vW-uC;float al=dot(v,uL);float pd=length(v-uL*al);float sh=al<0.?smoothstep(uR*.96,uR*1.04,pd):1.;
    vec3 c=mix(cB,cA,d)*(.16+.95*sh);gl_FragColor=vec4(c*uDim,d*.82);}`;

  const LITV = `varying vec3 vN;varying vec3 vC;varying vec3 vW;attribute vec3 tint;uniform vec3 uCol;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vC=tint;
    #else
      vC=uCol;
    #endif
    vN=normalize(mat3(modelMatrix)*n);vec4 w=modelMatrix*p;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const LITF = `precision highp float;varying vec3 vN;varying vec3 vC;varying vec3 vW;uniform vec3 uL,uAtm;uniform float uDim,uSelf;
    void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float d=max(dot(N,uL),0.);float s=pow(max(dot(N,normalize(uL+V)),0.),40.);float f=pow(1.-max(dot(N,V),0.),3.);
    vec3 c=vC*(d*1.05+.07+uSelf)+vec3(1.,.95,.85)*s*.6+uAtm*f*.28*(d+.2);gl_FragColor=vec4(c*uDim,1.);}`;

  const SUNF = `
  precision highp float;varying vec3 vN;varying vec3 vW;varying vec2 vUv;uniform float uTime;uniform vec3 uC;
  ${NOISE}
  void main(){vec3 d=normalize(vW-uC);vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float mu=max(dot(N,V),0.);
    vec3 q=d*3.2;float t=uTime*.05;vec3 w=vec3(vn(q+t),vn(q+5.-t),vn(q+9.))-.5;float n=fbm(q*1.6+w*1.8+t);float g=vn(d*26.+w*3.+t*3.);
    vec3 c=mix(vec3(.95,.27,.04),vec3(1.,.68,.20),smoothstep(.28,.62,n));c=mix(c,vec3(1.,.95,.76),smoothstep(.5,.8,n+g*.12)*.9);
    c*=.62+.62*pow(mu,.55);c+=vec3(1.,.42,.1)*pow(1.-mu,3.)*.9;gl_FragColor=vec4(c*1.12,1.);}`;

  function make(THREE, renderer, opt) {
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const col = h => { const c = new THREE.Color(h); return V3(c.r, c.g, c.b); };
    const TYPE_GLOW = { 4: 1, 6: 1, 7: 1, 8: 1, 10: 1 };
    const qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bakeMat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BAKE, depthTest: false, depthWrite: false,
      uniforms: { uType: { value: 0 }, uPass: { value: 0 }, uSeed: { value: 0 }, c0: { value: V3() }, c1: { value: V3() }, c2: { value: V3() }, c3: { value: V3() } }
    });
    qScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bakeMat));
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    function bakePass(look, w, pass) {
      const rt = new THREE.WebGLRenderTarget(w, w / 2, { depthBuffer: false, stencilBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: aniso });
      const u = bakeMat.uniforms;
      u.uType.value = look.type; u.uSeed.value = look.seed; u.uPass.value = pass;
      ['c0', 'c1', 'c2', 'c3'].forEach((k, i) => u[k].value.copy(col(look.c[i] || look.c[look.c.length - 1])));
      const old = renderer.getRenderTarget();
      renderer.setRenderTarget(rt); renderer.render(qScene, qCam); renderer.setRenderTarget(old);
      return rt;
    }
    const bake = (look, w) => ({ a: bakePass(look, w, 0), b: bakePass(look, w, 1), w, dispose() { this.a.dispose(); this.b.dispose(); } });

    const sphere = new THREE.SphereGeometry(1, 128, 80), ballGeo = new THREE.SphereGeometry(1, 24, 16);
    const litMat = (c, atm, self) => new THREE.ShaderMaterial({ vertexShader: LITV, fragmentShader: LITF, uniforms: { uL: { value: V3(1, 0, 0) }, uAtm: { value: col(atm) }, uCol: { value: col(c) }, uDim: { value: 1 }, uSelf: { value: self || 0 } } });
    function rnd(seed) { let s = seed * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; }

    function ball(look, R, w) {
      const tex = bake(look, w);
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SURF, uniforms: {
        tA: { value: tex.a.texture }, tB: { value: tex.b.texture }, uL: { value: V3(1, 0, 0) }, uAtm: { value: col(look.atm) }, uNight: { value: col(look.night || look.atm) }, uTime: { value: 0 },
        uCloud: { value: look.clouds || 0 }, uAlways: { value: look.glow || TYPE_GLOW[look.type] ? 1 : 0 }, uTexel: { value: 1 / w }, uDim: { value: 1 }, uClose: { value: 0 }, uRot: { value: new THREE.Matrix3() } } });
      const mesh = new THREE.Mesh(sphere, mat); mesh.scale.setScalar(R);
      const air = new THREE.Mesh(sphere, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: AIR, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uC: { value: V3() }, uL: mat.uniforms.uL, uAtm: { value: col(look.atm) }, uR: { value: R }, uDim: { value: 1 } } }));
      air.scale.setScalar(R * 1.45); air.renderOrder = 2;
      return { mesh, mat, air, base: tex, hi: null };
    }

    /* instanced companions: moons, containers, crystals, shards */
    function swarmOf(geo, list, atm, self) {
      const m = new THREE.InstancedMesh(geo, litMat('#ffffff', atm, self), list.length);
      const tint = new Float32Array(list.length * 3), o = new THREE.Object3D();
      list.forEach((it, i) => { o.position.copy(it.p); o.rotation.set(it.r[0], it.r[1], it.r[2]); if (it.look) o.lookAt(it.look); o.scale.set(it.s[0], it.s[1], it.s[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const c = col(it.c); tint.set([c.x, c.y, c.z], i * 3); });
      m.geometry = geo.clone(); m.geometry.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 3)); m.frustumCulled = false;
      return m;
    }

    function planet(id, look, opts) {
      const R = look.R, g = new THREE.Group(), body = new THREE.Group(), lits = [], ticks = [];
      const main = ball(look, R, opts.w);
      body.rotation.z = -0.32 + ((look.seed * 37) % 50) / 100; body.add(main.mesh); const ext = new THREE.Group(); g.add(body, main.air, ext);
      const balls = [main], rings = [], R0 = rnd(look.seed);
      const addLit = m => { lits.push(m.material); return m; };

      if (look.ring) {
        const [cA, cB, a, b] = look.ring;
        const mat = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW;varying vec3 vP;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: RINGF, transparent: true, side: THREE.DoubleSide, depthWrite: false,
          uniforms: { uC: { value: V3() }, uL: main.mat.uniforms.uL, cA: { value: col(cA) }, cB: { value: col(cB) }, uR: { value: R }, r0: { value: R * a }, r1: { value: R * b }, uDim: { value: 1 } } });
        const ring = new THREE.Mesh(new THREE.RingGeometry(R * a, R * b, 160, 1), mat); ring.rotation.x = Math.PI / 2 - 0.12; body.add(ring); ring.renderOrder = 3; rings.push(mat);
      }
      const line = (pts, c, op) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
      const circle = r => { const p = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; p.push(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); } return p; };

      switch (look.extra) {
        case 'moons': [[1.55, .085, .5, .2, '#FFD98A'], [1.85, .13, -.35, -.5, '#F0A63C'], [2.15, .07, .28, .9, '#FFF1CF'], [2.4, .1, -.22, 1.4, '#C98A4B']].forEach(([r, s, sp, inc, c], i) => {
          const h = new THREE.Group(); h.rotation.set(inc * .5, 0, inc * .45); h.add(line(circle(R * r), c, .3));
          const m = addLit(new THREE.Mesh(ballGeo, litMat(c, look.atm, .1))); m.scale.setScalar(R * s); h.add(m); ext.add(h);
          ticks.push(t => { const a = t * sp * .35 + i * 1.7; m.position.set(Math.cos(a) * R * r, 0, Math.sin(a) * R * r); });
        }); break;
        case 'twin': {
          const L2 = { type: 0, c: ['#0D2B45', '#1F6F78', '#7FD8BE', '#FCEFC3'], atm: '#8FF0E0', seed: 88, clouds: .4, night: '#CFFFE8' };
          const t2 = ball(L2, R * .62, opts.w); const piv = new THREE.Group(); piv.position.set(R * 1.75, R * .7, -R * .2); piv.add(t2.mesh); piv.add(t2.air); ext.add(piv); balls.push(t2);
          const a0 = V3(R * .85, R * .5, 0), a1 = V3(R * 1.75 - R * .5, R * .7 + R * .3, -R * .1);
          const curves = [new THREE.QuadraticBezierCurve3(a0, V3(R * 1.05, R * 1.55, R * .3), a1), new THREE.QuadraticBezierCurve3(V3(R * .95, R * .1, R * .25), V3(R * 1.4, -R * .2, R * .7), V3(R * 1.62, R * .2, R * .1))];
          curves.forEach((c, i) => { ext.add(line(c.getPoints(40), i ? '#8FF0E0' : '#FF8FB8', .5)); [0, .5].forEach(o => { const d = new THREE.Mesh(ballGeo, new THREE.MeshBasicMaterial({ color: i ? 0xCFFFE8 : 0xFFD0C2 })); d.scale.setScalar(R * .035); ext.add(d); ticks.push(t => d.position.copy(c.getPoint(i ? 1 - (t * .22 + o) % 1 : (t * .22 + o) % 1))); }); });
          break;
        }
        case 'replicas': {
          const L = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, r = R * (i % 3 === 0 ? 2.5 : i % 3 === 1 ? 2.62 : 2.74); const s = R * (.028 + R0() * .022); L.push({ p: V3(Math.cos(a) * r, 0, Math.sin(a) * r), r: [0, 0, 0], s: [s, s, s], c: i % 7 === 0 ? '#FFC98A' : '#D8DEFF' }); }
          const h = new THREE.Group(); h.rotation.x = -0.12; const m = addLit(swarmOf(ballGeo, L, look.atm, .2)); h.add(m); body.add(h); ticks.push(t => { h.rotation.y = t * .06; }); break;
        }
        case 'containers': {
          const L = [], C = ['#FF7A59', '#FFC861', '#F2F5FF', '#5E86E8', '#3FD1B5']; for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 74; i++) { if (R0() < .16) continue; const a = i / 74 * Math.PI * 2, r = R * (1.52 + ring * .13); L.push({ p: V3(Math.cos(a) * r, (ring % 2) * R * .035, Math.sin(a) * r), look: V3(0, 0, 0), r: [0, 0, 0], s: [R * .105, R * .05, R * .05], c: C[Math.floor(R0() * 5)] }); }
          const h = new THREE.Group(); h.rotation.set(.34, 0, .2); const m = addLit(swarmOf(new THREE.BoxGeometry(1, 1, 1), L, look.atm, .08)); h.add(m); ext.add(h); ticks.push(t => { m.rotation.y = t * .05; }); break;
        }
        case 'crystals': {
          const L = []; for (let i = 0; i < 90; i++) { const a = R0() * Math.PI * 2, r = R * (1.45 + Math.pow(R0(), 1.4) * .75); const s = R * (.02 + R0() * .06); L.push({ p: V3(Math.cos(a) * r, (R0() - .5) * R * .16, Math.sin(a) * r), r: [R0() * 6, R0() * 6, R0() * 6], s: [s * .6, s * 1.5, s * .6], c: R0() < .3 ? '#FFFFFF' : R0() < .5 ? '#8ED8F2' : '#4FA3DA' }); }
          const h = new THREE.Group(); h.rotation.set(-.3, 0, -.28); const m = addLit(swarmOf(new THREE.OctahedronGeometry(1, 0), L, look.atm, .12)); h.add(m); ext.add(h); ticks.push(t => { m.rotation.y = t * .04; }); break;
        }
        case 'shards': {
          /* a world in pieces that still holds together */
          main.mesh.scale.setScalar(R * .66); main.air.scale.setScalar(R * 1.3); main.air.material.uniforms.uR.value = R * .66;
          const L = [], ico = new THREE.IcosahedronGeometry(1, 1).attributes.position, C = ['#4B4482', '#5E57A3', '#393366', '#7168B8'];
          for (let i = 0; i < ico.count; i += 3) { const p = V3(ico.getX(i) + ico.getX(i + 1) + ico.getX(i + 2), ico.getY(i) + ico.getY(i + 1) + ico.getY(i + 2), ico.getZ(i) + ico.getZ(i + 1) + ico.getZ(i + 2)).normalize(); const k = 0.86 + R0() * .5; const s = R * (.13 + R0() * .13); L.push({ p: p.multiplyScalar(R * k), look: V3(0, 0, 0), r: [0, 0, 0], s: [s, s * (.7 + R0() * .6), s * .42], c: C[Math.floor(R0() * 4)] }); }
          const m = addLit(swarmOf(new THREE.DodecahedronGeometry(1, 0), L, '#FFB060', .02)); ext.add(m); ticks.push(t => { m.rotation.y = t * .035; m.scale.setScalar(1 + Math.sin(t * .5) * .025); }); break;
        }
        case 'gate': {
          const h = new THREE.Group(); h.position.set(-R * 1.75, R * .35, R * .75); h.lookAt(0, 0, 0);
          const tor = addLit(new THREE.Mesh(new THREE.TorusGeometry(R * .5, R * .05, 16, 80), litMat('#FFD9C2', look.atm, .12)));
          const inner = new THREE.Mesh(new THREE.TorusGeometry(R * .5, R * .012, 8, 80), new THREE.MeshBasicMaterial({ color: 0xFFE9B0 })); inner.scale.setScalar(.88); h.add(tor, inner);
          for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const b = addLit(new THREE.Mesh(new THREE.BoxGeometry(R * .07, R * .15, R * .13), litMat('#B04A3C', look.atm, .05))); b.position.set(Math.cos(a) * R * .55, Math.sin(a) * R * .55, 0); b.rotation.z = a - Math.PI / 2; h.add(b); }
          ext.add(h);
          for (let i = 0; i < 16; i++) { const o = i / 16, a = R0() * 6.28, q = R0() * .3; const d = new THREE.Mesh(ballGeo, new THREE.MeshBasicMaterial({ color: i % 4 ? 0xFFE9B0 : 0xFFFFFF, transparent: true })); d.scale.setScalar(R * .017); h.add(d);
            ticks.push(t => { const k = (t * .11 + o) % 1; const z = -1.5 + k * 2.6; const sp = z < 0 ? 1 + z * z * .8 : 1; d.position.set(Math.cos(a) * q * R * sp, Math.sin(a) * q * R * sp, z * R); d.material.opacity = Math.min(1, k * 5, (1 - k) * 5); }); }
          break;
        }
        case 'shield': {
          const geo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R * 1.3, 2)); const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xFFB3A4, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false })); ext.add(m); ticks.push(t => { m.rotation.y = -t * .05; m.material.opacity = .17 + .07 * Math.sin(t * .9); }); break;
        }
        case 'points': {
          const L = []; const C = ['#F7C96B', '#9BE3C3', '#8FE6EA', '#FF9C8A']; for (let k = 0; k < 4; k++) { const c = V3(R0() - .5, (R0() - .5) * .8, R0() - .5).normalize(); for (let i = 0; i < 24; i++) { const p = c.clone().add(V3(R0() - .5, R0() - .5, R0() - .5).multiplyScalar(1.1)).normalize().multiplyScalar(R * (1.18 + R0() * .32)); const s = R * (.014 + R0() * .02); L.push({ p, r: [0, 0, 0], s: [s, s, s], c: C[k] }); } }
          const m = addLit(swarmOf(ballGeo, L, look.atm, .75)); ext.add(m); ticks.push(t => { m.rotation.y = t * .06; }); break;
        }
      }
      const rot = new THREE.Matrix4(), wp = V3();
      return {
        id, look, R, g, body, main, ext,
        setHi(w) { if (main.hi) return; main.hi = bake(look, w); main.mat.uniforms.tA.value = main.hi.a.texture; main.mat.uniforms.tB.value = main.hi.b.texture; main.mat.uniforms.uTexel.value = 1 / w; main.mat.uniforms.uClose.value = 1; },
        dropHi() { if (!main.hi) return; main.hi.dispose(); main.hi = null; main.mat.uniforms.tA.value = main.base.a.texture; main.mat.uniforms.tB.value = main.base.b.texture; main.mat.uniforms.uTexel.value = 1 / main.base.w; main.mat.uniforms.uClose.value = 0; },
        update(t, L, dim) {
          main.mesh.rotation.y = t * .018 + look.seed;
          ticks.forEach(f => f(t));
          balls.forEach(b => { const u = b.mat.uniforms; u.uL.value.copy(L); u.uTime.value = t; u.uDim.value = dim; b.air.material.uniforms.uDim.value = dim; b.mesh.updateWorldMatrix(true, false); rot.extractRotation(b.mesh.matrixWorld); u.uRot.value.setFromMatrix4(rot); b.air.getWorldPosition(wp); b.air.material.uniforms.uC.value.copy(wp); });
          rings.forEach(m => { m.uniforms.uC.value.copy(g.position); m.uniforms.uDim.value = dim; });
          lits.forEach(m => { m.uniforms.uL.value.copy(L); m.uniforms.uDim.value = dim; });
        }
      };
    }

    function glowTex(stops) {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      stops.forEach(s => gr.addColorStop(s[0], s[1])); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
    }
    function sun(R) {
      const g = new THREE.Group(), mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SUNF, uniforms: { uTime: { value: 0 }, uC: { value: V3() } } });
      const m = new THREE.Mesh(sphere, mat); m.scale.setScalar(R); g.add(m);
      const sp = (tex, s, o) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); q.scale.setScalar(R * s); g.add(q); return q; };
      const a = sp(glowTex([[0, 'rgba(255,226,160,1)'], [.18, 'rgba(255,178,82,.75)'], [.42, 'rgba(255,110,50,.22)'], [1, 'rgba(255,80,60,0)']]), 6, .85);
      const b = sp(glowTex([[0, 'rgba(255,150,80,.5)'], [.3, 'rgba(230,80,90,.16)'], [1, 'rgba(120,40,120,0)']]), 22, .75);
      /* a four-point star flare: this is the north star of the page */
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.globalCompositeOperation = 'lighter';
      [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, .45], [-Math.PI / 4, .45]].forEach(([r, l]) => { x.save(); x.translate(256, 256); x.rotate(r); x.scale(1, .012); const gr = x.createRadialGradient(0, 0, 0, 0, 0, 256 * l); gr.addColorStop(0, 'rgba(255,238,200,.95)'); gr.addColorStop(.3, 'rgba(255,190,110,.4)'); gr.addColorStop(1, 'rgba(255,140,80,0)'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 256, 0, 7); x.fill(); x.restore(); });
      const f = sp(new THREE.CanvasTexture(c), 17, .8);
      return { g, update(t) { mat.uniforms.uTime.value = t; f.material.opacity = .72 + .1 * Math.sin(t * .7); b.material.opacity = .7 + .06 * Math.sin(t * .4); void a; } };
    }

    function stars(n) {
      const p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 3), P = [[1, .82, .66], [1, .95, .88], [.78, .86, 1], [1, 1, 1], [1, .72, .62]];
      for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.2832, q = Math.sqrt(1 - u * u), r = 420; p.set([q * Math.cos(a) * r, u * r, q * Math.sin(a) * r], i * 3); s[i] = Math.pow(Math.random(), 7) * 3.4 + .75; c.set(P[Math.floor(Math.random() * 5)], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('sz', new THREE.BufferAttribute(s, 1)); g.setAttribute('cl', new THREE.BufferAttribute(c, 3));
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uPx: { value: 1 }, uWarp: { value: 0 } },
        vertexShader: 'attribute float sz;attribute vec3 cl;varying vec3 vC;varying float vA;uniform float uTime,uPx,uWarp;void main(){vC=cl;vA=.55+.45*sin(uTime*(.6+sz*.4)+position.x);vec4 v=viewMatrix*vec4(position+cameraPosition,1.);gl_Position=projectionMatrix*v;gl_Position.z=gl_Position.w*.99999;gl_PointSize=(sz+uWarp*sz*2.2)*uPx*1.35;}',
        fragmentShader: 'precision mediump float;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);gl_FragColor=vec4(vC*a*a*vA*1.25,1.);}' });
      const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -1; return pts;
    }
    function sky(w) {
      const t = bakePass({ type: 20, seed: 2, c: ['#2A1A6B', '#8A2A6E', '#FF8A5C', '#0E5A66'] }, w, 0);
      const m = new THREE.Mesh(new THREE.SphereGeometry(450, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { t: { value: t.texture } },
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: 'precision highp float;varying vec2 vUv;uniform sampler2D t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(t,vUv).rgb;gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);}' }));
      m.renderOrder = -2; m.frustumCulled = false; return m;
    }
    return { planet, sun, stars, sky, circle: r => { const p = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2; p.push(V3(Math.cos(a) * r[0], 0, Math.sin(a) * r[1])); } return p; } };
  }
  return { make };
})();
