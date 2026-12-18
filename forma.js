'use strict';
(() => {
  const vertex=`
    varying vec3 pos,N,V;
    void main(){
      pos=position;
      N=normalMatrix*normal;
      vec4 q=modelViewMatrix*vec4(position,1.);
      V=-q.xyz;
      gl_Position=projectionMatrix*q;
    }`;
  const shader=`
    varying vec3 pos,N,V;
    uniform vec3 tone;
    uniform float finish,shine,t;
    float hash(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float strip(float u,float w){return exp2(-abs(u)/w);}
    void main(){
      vec3 v=normalize(V),n=normalize(N);
      if(!gl_FrontFacing)n=-n;
      float radius=length(pos.xy),angle=atan(pos.y,pos.x);
      float a=angle*25.;
      float g=hash(floor(pos.xy*760.+pos.z*314.));
      float brush=hash(floor(vec2(radius*568.+pos.z*750.,1.)));
      float occlusion=1.;
      if(finish==2.){
        float crease=sin(angle*133.+sin(a)*2.+pos.z*7.)*.6+sin(angle*207.+pos.z*4.)*.4;
        float fibre=hash(floor(vec2(angle*103.,radius*3.+pos.z*3.)));
        float wrinkle=.14*crease*(.34+fibre);
        n=normalize(n+vec3(wrinkle,.08*fibre,.13*(g-.5)));
        occlusion*=smoothstep(.42,.82,radius)+.16;
      }
      if(finish==3.){
        vec2 st=vec2(angle*37.,radius*46.);
        st.x=angle*floor(radius*142.)/6.2831853;
        float hole=length(fract(st)-.5);
        occlusion=.18+.86*smoothstep(.25,.36,hole);
      }
      if(finish==4.){
        float folded=sin(a*2.);
        n=normalize(n+vec3(sin(angle),cos(angle),0.)*.29*folded);
        occlusion*=.72+.28*folded;
      }
      if(finish==5.){
        float slot=abs(fract(angle*2.22817+.5)-.5);
        float d=length(vec2(max(0.,slot-.17)*.446,radius-.985));
        occlusion=.08+.92*smoothstep(.025,.038,d);
      }
      vec3 r=reflect(-v,n);
      float fres=pow(max(0.,1.-abs(dot(n,v))),3.);
      float u=r.x+.34*r.z+.07*sin(t*.71)+.24*pos.y;
      float k=r.y-.36*r.x+.12*pos.z+.08*sin(.45*t);
      float top=strip(k-.83,.115)+.72*strip(k-.64,.028);
      float side=strip(u+.75,.065)+.78*strip(u-.55,.09);
      float rim=strip(k+.76,.055)+.47*strip(k+.37,.11);
      float sky=.24+.44*max(0.,n.y)+.24*max(0.,-n.x);
      float spec=top+.8*side+.54*rim+.58*fres;
      if(finish==1.){
        spec+=.7*pow(abs(sin(angle+.44*r.x+pos.z*2.1)),14.)*abs(n.z);
        spec*=.83+.18*brush+.12*g;
      }
      if(finish==2.)spec*=.38+.75*g;
      vec3 c=tone*(sky+spec*shine)+vec3(1.,.959,.92)*spec*shine*.23;
      c+=vec3(.97,.84,.72)*fres*.18;
      c+=vec3(.97,.83,.68)*(g-.5)*.026;
      if(finish==6.)c+=vec3(.32,.048,.006)*(.94+.3*sin(t*.8));
      gl_FragColor=vec4(c*occlusion,1.);
    }`;
  const backdrop=`
    varying vec2 uv0;
    uniform float gap;
    void main(){
      vec2 p=uv0-.5;
      float f=exp(-3.1*dot(p+vec2(.11,.12),p+vec2(.11,.12)));
      vec3 c=mix(vec3(.176,.15,.145),vec3(.705,.634,.58),f);
      c+=.088*exp(-52.*pow(abs(p.y+.17*p.x-.15),2.));
      for(int i=0;i<5;i++){
        float k=float(i)/4.-.5;
        vec2 d=p-vec2(-k*(.285+.405*gap)+.034,-.336-k*.135);
        c*=1.-.41*exp(-d.x*d.x*58.-d.y*d.y*310.);
        c*=1.-.17*exp(-d.x*d.x*27.-d.y*d.y*76.);
      }
      c*=1.-.54*dot(p,p);
      c*=1.-.52*exp(-55.*(p.x+.26)*(p.x+.26)-770.*(p.y+.434)*(p.y+.434))*gap;
      gl_FragColor=vec4(c,1.);
    }`;
  window.createForma=function createForma(canvas){
    const T=window.THREE;
    if(!canvas||!T)return null;
    let renderer;
    try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})}catch{return null}
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1.5,.1,80);
    camera.position.z=7.32;
    const time={value:0},gap={value:1},rig=new T.Group();
    scene.add(rig);
    const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:{gap},vertexShader:'varying vec2 uv0; void main(){ uv0=uv; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader:backdrop,depthTest:false,depthWrite:false
    }));
    bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg);
    const mat=(c,kind,gloss)=>new T.ShaderMaterial({
      uniforms:{t:time,tone:{value:new T.Vector3(...c)},finish:{value:kind},shine:{value:gloss}},
      vertexShader:vertex,fragmentShader:shader,side:T.DoubleSide
    });
    const titanium=mat([.48,.438,.399],1,.81),steel=mat([.66,.606,.56],1,.86),
          graphite=mat([.136,.129,.125],1,.56),black=mat([.058,.056,.06],0,.25),
          hide=mat([.066,.061,.061],2,.58),vent=mat([.126,.12,.128],5,.43),
          enamel=mat([.34,.011,.003],0,.72),copper=mat([.84,.318,.08],6,.92),
          diaphragm=mat([.38,.365,.36],4,.92),meshFabric=mat([.15,.146,.14],3,.31);
    const sections=[],pivot=new T.Vector3();
    function part(rest,open,offset=0){
      const o=new T.Group();rig.add(o);sections.push({o,rest,open,offset});return o
    }
    function add(group,geo,m){
      const model=new T.Mesh(geo,m);
      group.add(model);
      return model
    }
    // Turn the actual radial cross-sections around their common acoustic axis.
    function lathe(group,profile,m,segments=100){
      const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),segments);
      geo.rotateX(Math.PI*.5);
      return add(group,geo,m)
    }
    function rim(group,r,z,width,depth,m){
      const a=width*.5,b=depth*.5,c=Math.min(a,b)*.34;
      return lathe(group,[[r-a,z-b],[r+a-c,z-b],[r+a,z-b+c],[r+a,z+b-c],[r+a-c,z+b],[r-a+c,z+b],[r-a,z+b-c],[r-a,z-b]],m)
    }
    function wire(group,r,z,width,m){
      return add(group,new T.TorusGeometry(r,width,9,92).translate(0,0,z),m)
    }
    function studs(group,r,z,count,size,m){
      const geo=new T.CylinderGeometry(size,size,.019,12).rotateX(Math.PI*.5);
      // Feed the transforms into the shared material through merged vertices.

      const base=geo.toNonIndexed(),v=[];
      for(let j=0;j<count;j++){
        const a=j*6.283185/count,x=r*Math.cos(a),y=r*Math.sin(a),p=base.attributes.position;
        for(let i=0;i<p.count;i++)v.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i));
      }
      geo.dispose();base.dispose();
      const whole=new T.BufferGeometry();
      whole.setAttribute('position',new T.Float32BufferAttribute(v,3));whole.computeVertexNormals();
      add(group,whole,m)
    }
    const shell=part(0,0);
    lathe(shell,[[0,-.59],[.54,-.58],[.72,-.56],[.88,-.525],[.97,-.485],[1.038,-.415],[1.091,-.31],[1.111,-.22],[1.114,-.065],[1.107,-.02],[1.08,0],[.81,-.014],[0,-.046]],graphite);
    rim(shell,1.091,-.019,.044,.036,steel);
    rim(shell,.978,.002,.171,.033,vent);
    wire(shell,.886,.024,.016,black);
    studs(shell,.85,.013,8,.029,black);
    // Milled arm and its padded headband.
    const arm=new T.Group();shell.add(arm);arm.position.set(1.11,.05,-.265);
    function rotateRim(o){o.rotation.y=Math.PI/2}
    rotateRim(rim(arm,.115,.008,.23,.087,black));
    rotateRim(rim(arm,.086,.084,.173,.09,titanium));
    rotateRim(rim(arm,.077,.14,.15,.04,steel));
    function arch(y0,y1,thickness,width,m){
      const path=new T.Shape();
      for(let i=0;i<=26;i++){
        const y=y0+(y1-y0)*i/26,x=.08+.23*y-.307*y*y;
        if(!i)path.moveTo(x,y);else path.lineTo(x,y);
      }
      for(let i=26;i>=0;i--){
        const y=y0+(y1-y0)*i/26;path.lineTo(.08+.23*y-.307*y*y-thickness,y);
      }
      path.closePath()
      add(arm,new T.ExtrudeGeometry(path,{depth:width,bevelSize:.023,bevelThickness:.023,bevelSegments:4}).translate(0,0,-width*.5),m)
    }
    arch(-.065,.635,.057,.27,titanium);
    arch(.62,2.77,.185,.366,hide);
    const gasket=part(.048,.27,.12);
    rim(gasket,.794,0,.185,.065,enamel);wire(gasket,.876,.043,.012,enamel);
    studs(gasket,.805,.03,8,.024,graphite);
    const magnet=part(.128,.56,.09);
    rim(magnet,.48,0,.42,.145,titanium);
    rim(magnet,.26,.055,.33,.2,graphite);
    rim(magnet,.11,.08,.218,.173,titanium);
    const cage=part(.219,1.013);
    rim(cage,.715,0,.137,.097,titanium);
    studs(cage,.72,.05,8,.017,black);
    rim(cage,.647,-.013,.018,.052,enamel);
    const coil=part(.302,1.297);
    rim(coil,.51,0,.045,.217,enamel);rim(coil,.493,0,.024,.230,graphite);
    for(let i=0;i<11;i++)wire(coil,.537,.022*(i-5),.012,copper);
    const cone=part(.43,1.88);
    lathe(cone,[[.155,-.008],[.24,.006],[.35,.032],[.48,.051],[.594,.064],[.65,.054]],diaphragm,180);
    lathe(cone,[[0,.087],[.06,.078],[.139,.048],[.19,.008],[.213,0]],steel);
    wire(cone,.64,.055,.024,titanium);
    const frame=part(.535,2.181,.065);
    rim(frame,.83,0,.05,.077,titanium);
    rim(frame,.516,0,.042,.076,titanium);
    const spokes=9;
    for(let j=0;j<spokes;j++){
      const seg=add(frame,new T.BoxGeometry(.30,.055,.056).translate(.664,0,0),titanium);
      seg.rotation.z=j*Math.PI*2/spokes;
    }
    const grille=part(.614,2.529,-.03);
    lathe(grille,[[0,-.031],[.51,-.015],[.87,.022],[.947,.033],[.953,-.024],[0,-.031]],meshFabric);
    wire(grille,.95,.003,.022,graphite);
    const ear=part(.697,2.958);
    rim(ear,.881,0,.206,.088,titanium);
    // Protective cup retracts to expose the driver as the exploded view opens.
    const barrel=new T.Group();ear.add(barrel);
    lathe(barrel,[[.894,-.63],[.945,-.63],[.956,-.614],[.958,-.58],[.958,-.46],[.954,-.45],[.952,-.415],[.958,-.407],[.958,-.044],[.91,-.044]],graphite);
    wire(barrel,.954,-.431,.007,enamel);
    wire(barrel,.952,-.586,.007,titanium);
    studs(ear,.94,.045,12,.019,black);
    const profile=[];
    for(let i=0;i<=40;i++){
      const a=i/40*Math.PI*2;
      const bend=x=>Math.sign(x)*Math.pow(Math.abs(x),.78);
      profile.push([.817+.221*bend(Math.cos(a)),.206+.19*bend(Math.sin(a))])
    }
    lathe(ear,profile,hide,132);
    wire(ear,1.033,.267,.008,black);
    wire(ear,1.035,.25,.006,graphite);
    rim(ear,.61,.077,.059,.13,meshFabric);
    function resize(){
      const w=canvas.clientWidth||600,h=canvas.clientHeight||Math.round(w/1.5);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1080/w,2));
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    }
    function draw(t=0){
      time.value=t;
      const open=Math.min(1,Math.max(0,.55+.57*Math.cos(t*.61)));
      const f=open*open*(3-2*open);gap.value=f;
      barrel.scale.z=Math.max(.06,1.-f*3.2);
      const yaw=-.77-.34*f+.105*Math.sin(.67*t);
      rig.rotation.set(.074+.056*Math.sin(.52*t),yaw,.129+.043*Math.sin(.49*t),'ZYX');
      const z=.24+f*1.235;
      rig.position.set(0,.004,0).add(pivot.set(0,0,-z).applyEuler(rig.rotation));
      for(let {o,rest,open,offset} of sections){
        o.position.z=rest+(open-rest)*f;
        o.rotation.z=offset*(f+.65*Math.sin(.65*t));
      }
      renderer.render(scene,camera)
    }
    resize()
    return {resize,draw,dispose(){
      let materials=new Set();
      scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material)}});
      for(let m of materials)m.dispose();
      renderer.dispose()
    }}
  };
})();
