'use strict';
// Positions and speeds live in the 1774 × 887 coordinate space of the landscape.
// The host supplies the exact image rectangle, including the crop on phones.
window.createEmbers = function createEmbers(canvas) {
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) return null;
  let width, height, image, sx, sy, phone, size, last, burstIn = 0, driftIn = 0;
  let seed = 431982;
  const rand = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
  const clamp = n => Math.max(0,Math.min(1,n));
  const live = [], spare = [];

  // Bake the hot cores and defocused halos once. No blur filters in the draw loop.
  function makeSprite(soft) {
    const s = document.createElement('canvas');
    s.width = s.height = 64;
    const c = s.getContext('2d');
    const g = c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,soft?'#ffbf6ce6':'#fff6ca');
    g.addColorStop(.095,soft?'#ff9b4bc2':'#ffce78');
    g.addColorStop(.16,soft?'#ff8536ab':'#ff7e2ca6');
    g.addColorStop(.36,soft?'#ff602064':'#ff5b152d');
    g.addColorStop(.63,'#ff440910');
    g.addColorStop(1,'#ff3e0600');
    c.fillStyle = g;
    c.fillRect(0,0,64,64);
    return s;
  }
  const fire = makeSprite(false), blur = makeSprite(true);

  function emit(burst, energy) {
    // Shed sparks along the two basalt edges of Apex and the sunlit bank.
    const side = rand()<.52 ? -1 : 1;
    const source = rand();
    const base = rand();
    let x,y;
    if (source < .52) {
      y = 138 + 480*Math.sqrt(base);
      x = side<0 ? 1238 - .55*(y-62) : 1382 + .57*(y-55);
    } else if (source < .73) {
      x = 1301 + side*(18 + 144*base);
      y = 432 + 1.29*Math.abs(x-1301);
    } else {
      x = 1300 + side*(125 + 326*base);
      y = 702 + 43*rand() + (1300-x)*.12;
    }
    const lift = (52+rand()*65)*(burst ? 1.25+.48*energy : .85);
    const vx = side*(14+rand()*44);
    const count = burst ? 3+Math.floor(rand()*5) : 1;
    for (let i=0;i<count && live.length<(phone?66:132);i++) {
      const p=spare.pop()||{};
      p.x=x+(rand()-.5)*(burst?23:85);
      p.y=y+(rand()-.5)*23;
      p.near=!burst && rand()<.052;
      p.z=p.near?1.95:.56+rand()*.65;
      p.vx=(vx+(rand()-.5)*76)*p.z;
      p.vy=-lift*(.62+rand()*.72)*p.z;
      p.life=p.near?1.3+rand():1.6+rand()*2.9;
      p.age=burst?-rand()*.24:0;
      p.seed=rand()*6.28;
      p.radius=(.65+rand()*.6)*p.z;
      p.light=p.near ? .41 : .62+rand()*.38;
      live.push(p);
    }
  }

  function step(t,dt,wind,energy) {
    driftIn-=dt;
    burstIn-=dt;
    if (driftIn<=0) {
      emit(false,energy);
      driftIn+=(phone ? .094 : .046)*(.63+rand()*.84);
    }
    if (burstIn<=0) {
      emit(true,energy);
      burstIn+=(phone ? .98 : .64)*(.55+rand())*(1.22-energy*.55);
    }
    const gust=19*Math.sin(t*1.14)+13*Math.cos(t*2.7)+wind*47;
    for (let i=live.length-1;i>=0;i--) {
      const p=live[i];
      p.age+=dt;
      if(p.age>p.life||p.y<0||p.x>1820||p.x<665) {
        spare.push(p);
        live[i]=live[live.length-1];
        live.pop();
        continue;
      }
      if(p.age<0)continue;
      // Light particles ride a rising plume, independent eddies and pointer wind.
      const current=gust+32*Math.sin(p.y*.025+t*2)+14*Math.cos(p.seed+4*t);
      p.vx+=(current*p.z-p.vx)*dt*1.36;
      p.vy+=(-p.z*(39+energy*14+17*Math.sin(p.x*.044-t*2))-p.vy)*dt*.98;
      p.x+=dt*p.vx;
      p.y+=dt*p.vy;
    }
  }
  function resize(w,h,ratio,rect) {
    width=w;height=h;image=rect;
    phone=w<760;
    sx=rect.width/1774;sy=rect.height/887;
    size=Math.max(.69,Math.min(1.38,sx*1.14));
    const cw=Math.round(w*ratio), ch=Math.round(h*ratio);
    if(canvas.width!==cw)canvas.width=cw;
    if(canvas.height!==ch)canvas.height=ch;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle='#ff7225';
    ctx.lineCap='round';
  }
  function draw(time,wind,energy) {
    if(!image||!sx||!sy)return;
    if(last==null) {
      for(let i=112;i>0;i--)step(time-i/25,.04,wind,energy);
      last=time;
    }
    const dt=Math.max(0,Math.min(.2,time-last));
    last=time;
    const steps=Math.max(1,Math.ceil(dt*30));
    for(let i=0;i<steps;i++)step(time,dt/steps,wind,energy);
    ctx.clearRect(0,0,width,height);
    for(const p of live) {
      if(p.age<0)continue;
      const x=image.x+p.x*sx, y=image.y+p.y*sy;
      if(x<0||x>width||y<0||y>height)continue;
      const edge=phone?clamp((p.y-84)/99):clamp((p.x-895)/138);
      const envelope=clamp(p.age*7)*clamp((p.life-p.age)*.86)*edge;
      const a=envelope*p.light*(.81+.19*Math.sin(p.seed+p.age*8))*(.86+.14*energy);
      if(a<.016)continue;
      const r=p.radius*size*(p.near?10:8.25);
      if(!p.near && p.z>.72) {
        ctx.globalAlpha=a*.68;
        ctx.lineWidth=Math.max(.48,.84*size*p.radius);
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(x-p.vx*sx*.044,y-p.vy*sy*.044);
        ctx.stroke();
      }
      ctx.globalAlpha=a;
      ctx.drawImage(p.near?blur:fire,x-r,y-r,r*2,r*2);
    }
    ctx.globalAlpha=1;
  }
  return {resize,draw};
};
