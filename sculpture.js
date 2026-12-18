'use strict';
(() => {
  // All lengths are in the coordinate system of apex.svg, centred on its bounding box.
  const body = [[-60,-48],[-12,48],[12,48],[60,-48],[34,-48],[0,21],[-34,-48]];
  const core = [[-18,-48],[0,-12],[18,-48]];
  const vertex = `
    varying vec3 p, viewPos, n;
    void main() {
      p = position;
      n = normalMatrix * normal;
      vec4 v = modelViewMatrix * vec4(position,1.);
      viewPos = v.xyz;
      gl_Position = projectionMatrix * v;
    }`;
  const light = `
    varying vec3 p, viewPos, n;
    uniform float t, level;
    float sat(float x) { return clamp(x,0.,1.); }
    float band(float x, float width) { return exp2(-abs(x)/width); }
    float hash(vec2 p) {
      vec3 a = fract(p.xyx*vec3(.1031,.103,.0973));
      a += dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    // Analytic softbox reflections in camera space.
    vec3 studio(vec3 r) {
      float u=r.x+.24*r.y+.11*sin(t*.71);
      float v=r.y-.21*r.x;
      float warm=band(v+.49,.115);
      float key=band(v-.57,.085)+band(u+.68,.018)+.67*band(u-.23,.034);
      float fill=band(u-.79,.18)*.42+band(v-.29,.06)*.14;
      return vec3(.034,.033,.036)
          +vec3(1.,.945,.84)*key
          +vec3(.84,.9,1.)*fill
          +vec3(.58,.26,.115)*warm;
    }
  `;
  const metal = light + `
    void main() {
      vec3 N=normalize(n), V=normalize(-viewPos);
      float grain=hash(floor((p.xy+p.z*vec2(.6,1.))*vec2(1.7,7.)));
      float brushed=hash(floor(vec2(p.x*.032,(p.y+p.z)*2.)));
      vec3 R=reflect(-V,normalize(N+.013*vec3(grain-.5,brushed-.5,0.)));
      float fres=pow(1.-abs(dot(N,V)),3.);
      vec3 c=studio(R)*(.63+.44*fres)+vec3(.029,.032,.039);
      c*=.81+.21*brushed+.09*grain;
      float hot=exp(-abs(p.z-level)*.65);
      c+=vec3(.62,.094,.018)*hot*(.42+.33*abs(N.x));
      c+=vec3(.49,.39,.33)*fres;
      float windowUV=.011*p.y+.006*p.x+.002*p.z+.6*R.x+.18*sin(t*.71);
      c*=.43+.64*band(windowUV-.41,.19)+.82*band(windowUV+.21,.068);
      c+=vec3(.78,.76,.72)*band(windowUV-.28,.021);
      c+=vec3(.72,.60,.41)*band(windowUV+.44,.039);
      gl_FragColor=vec4(c,1.);
    }`;

  const glass = light + `
    uniform bool isCore;
    // Signed planar distance to the edge of the inset. The bevel refracts a hot
    // stripe around the glass. The facets sample a second, deeper rib pattern.
    float inside(vec2 q){
      q.x=abs(q.x);
      float base=q.y+48.;
      if(isCore) return min(base,(18.-q.x-.5*base)*.89443);
      float outside=(60.-q.x-.5*base)*.89443;
      float inner=(q.x + base*(34./69.) -34.)*.8969;
      return min(min(base,48.-q.y),min(inner,outside));
    }
    float ripple(float u) {
      return (sin(u)+.47*sin(2.07*u-.6)+.25*sin(3.43*u+.1))*.58;
    }
    void main(){
      vec3 V=normalize(-viewPos), N=normalize(n);
      vec3 R=reflect(-V,N);
      vec2 s=p.xy;
      float edge=max(inside(s)-level,0.);
      float fr=pow(1.-abs(dot(N,V)),2.);
      float d=(s.x-13.*R.x);
      float u=s.x+.53*sin(s.y*.16)*.08;
      float ridges=sin(u*3.1)+.52*sin(u*6.2)+.32*sin(u*10.86);
      float fine=smoothstep(.15,.80,abs(sin(u*1.55)));
      float vert=hash(floor(vec2(u*1.24,2.)));
      float fiery=hash(floor(vec2(d*.91,7.)));
      float depth=inside(s+vec2(R.x,R.y)*4.);
      float s1=(s.y+35.)-.60*abs(s.x)+6.*ripple(s.x*.088+t*.13)+R.x*18.+R.y*10.;
      float s2=(s.y+11.)+.57*abs(s.x)+4.*ripple(d*.12)-16.*R.x;
      float peak=band(s1,1.5)+.52*band(s2,1.42)+.45*band(s1-25.,1.12);
      float burn=.255+.22*band(depth-5.,3.)+.32*band(s1,9.)+.36*peak
                +.21*ripple(s.x*.16+s.y*.08+t*.51)+.088*fiery+.034*ridges+.069*vert;
      burn+=.28*band(s.y+43.,3.5)+.47*band(edge,.99);
      burn+=.08*band(edge-1.6,.18)+.05*fine;
      vec3 c=mix(vec3(.094,.014,.013),vec3(.98,.254,.056),smoothstep(.15,.77,burn));
      c+=vec3(.39,.39,.12)*smoothstep(.72,1.3,burn);
      c+=vec3(.35,.38,.32)*smoothstep(1.18,1.8,burn);
      c+=vec3(.56,.36,.25)*band(edge,.27);
      c+=studio(R)*(.11+.21*fr);
      // The glass catches a large feathered studio strip just below its crest.
      float v=.011*p.y+.007*p.x+.24*R.x+.29*R.y+.08*sin(.66*t);
      c+=vec3(.22,.217,.23)*(.86+.14*fine)*smoothstep(.153,.18,v)*band(v-.18,.065);
      c+=vec3(.65,.35,.22)*band(v+.38,.008)*(.63+.36*vert);
      c+=vec3(.325,.08,.034)*band(s1,1.36);
      c+=vec3(.29,.048,.014)*band(s2-5.,.53);
      c=mix(c,vec3(1.,.165,.025)*(1.+.22*vert),smoothstep(.5,.91,1.-abs(N.z))*.73);
      c+=vec3(.72,.49,.35)*band(.68*R.x+R.y+s.x*.005+.13*sin(t*.64)-.34,.032)*.27;
      gl_FragColor=vec4(c,1.);
    }`;

  const aura = `
    varying vec3 p;
    uniform float t;
    void main(){
      float y=p.y+49.;
      float x=abs(p.x);
      float slope=x+y*.5-47.;
      float body=exp(-.0017*slope*slope)*smoothstep(-10.,10.,y)*(1.-smoothstep(80.,111.,y));
      float bloom=body*.61+.48*exp(-.0011*(x*x+y*y));
      float far=exp(-.00022*dot(p.xy,p.xy));
      float pool=exp(-.00055*x*x-.049*(y+6.)*(y+6.));
      float foot=exp(-.0021*(x-39.)*(x-39.)-.26*(y+5.)*(y+5.));
      float fade=1.-smoothstep(.65,1.,max(x/114.,abs(p.y)/74.));
      vec3 c=vec3(.80,.18,.022)*(.21*bloom+.048*far+.23*pool+.22*foot);
      vec3 base=vec3(11.,11.,12.)/255.;
      float shade=exp(-.00044*x*x-.018*(y+6.)*(y+6.));
      gl_FragColor=vec4(base*(1.-.78*shade)+c*fade*(.94+.05*sin(t*.88)),1.);
    }`;
  window.createSculpture = function createSculpture(canvas) {
    const T = window.THREE;
    if (!T || !canvas) return null;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
    } catch { return null; }
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(28,1.5,.1,600);
    const assembly=new T.Group();
    scene.add(assembly);
    camera.position.z=279;
    const time={value:0};
    const faces=[];
    const materials=[];
    const geometries=[];
    function solid(points, depth, bevel, inset) {
      const polygon=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
      const geometry=new T.ExtrudeGeometry(polygon,{
        depth:depth-2*bevel, bevelSegments:8, bevelSize:bevel, bevelThickness:bevel,
        bevelOffset:-inset-bevel, steps:1
      });
      geometry.translate(0,0,-depth/2+bevel);
      geometries.push(geometry);
      return geometry;
    }
    function surface(code,level,isCore=false) {
      const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:code,
        uniforms:{t:time,level:{value:level},isCore:{value:isCore}}});
      materials.push(m);
      return m;
    }
    function layer(z,depth,bevel,inset,code,level,travel) {
      [body,core].forEach((shape,i)=>{
        const item=new T.Mesh(solid(shape,depth,bevel,inset),surface(code,level,i===1));
        assembly.add(item);
        faces.push({item,z,travel,core:i===1});
      });
    }
    layer(-10,6.6,1.1,.4,metal,4.,-1);
    layer(-5.84,1.6,.31,1.,glass,1.,-.66);
    layer(-3.2,3.55,.47,.12,metal,-1.92,-.38);
    layer(1.,4.7,.45,.62,glass,.62,-.1);
    layer(6.6,6.4,1.03,0.,metal,-3.3,.32);
    layer(9.92,.86,.27,2.84,glass,2.84,.32);
    const bg=new T.Mesh(new T.PlaneGeometry(228,148),surface(aura,0.));
    bg.position.z=-22;
    scene.add(bg);
    function resize(){
      const width=canvas.clientWidth||520,height=canvas.clientHeight||Math.round(width/1.5);
      const dpr=Math.min(window.devicePixelRatio||1,2,1300/width);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
    }
    function draw(t=0) {
      time.value=t;
      const split=.5+.5*Math.sin(.53*t+.35);
      assembly.rotation.set(.15+.119*Math.sin(.61*t),-.58*Math.cos(.425*t)+.06,.08*Math.sin(t*.38)-.055);
      assembly.position.y=3.1+1.25*Math.sin(t*.62);
      for(const {item,z,travel,core} of faces){
        item.position.z=z+travel*13.*split+(core?2.45*Math.sin(.8*t):0);
      }
      renderer.render(scene,camera);
    }
    resize();
    return {resize,draw,dispose(){
      bg.geometry.dispose();
      for(const item of [...geometries,...materials])item.dispose();
      renderer.dispose();
    }};
  };
})();
