import * as T from 'three';
import { bonds } from './package-model.mjs';
import { paint,rand } from './surfaces.mjs';

const vertexShader=`
  varying vec2 screenUV;
  void main(){ screenUV=uv;gl_Position=vec4(position.xy,0.,1.); }
`;
const extract=`
  uniform sampler2D beauty;
  uniform vec2 texel;
  uniform float cutoff;
  varying vec2 screenUV;
  vec3 highlight(vec2 uv){
    vec3 rgb=texture2D(beauty,uv).rgb;
    float peak=max(max(rgb.r,rgb.g),rgb.b);
    return min(vec3(3.5),rgb)*smoothstep(cutoff*.72,cutoff*1.24,peak);
  }
  void main(){
    vec2 d=texel*.82;
    vec3 sum=highlight(screenUV+d)+highlight(screenUV-d);
    sum+=highlight(screenUV+vec2(d.x,-d.y))+highlight(screenUV+vec2(-d.x,d.y));
    gl_FragColor=vec4(sum*.25,1.);
  }
`;
const blur=`
  varying vec2 screenUV;
  uniform vec2 axis;
  uniform sampler2D image;
  void main(){
    vec3 b=texture2D(image,screenUV).rgb*.227027;
    b+=.316216*(texture2D(image,screenUV+axis*1.384615).rgb+texture2D(image,screenUV-axis*1.384615).rgb);
    b+=.070270*(texture2D(image,screenUV+axis*3.230769).rgb+texture2D(image,screenUV-axis*3.230769).rgb);
    gl_FragColor=vec4(b,1.);
  }
`;
const finish=`
  varying vec2 screenUV;
  uniform sampler2D beauty,halo;
  uniform float occlusion,gain;
  #ifdef HAS_DEPTH
    uniform sampler2D zMap;
    uniform float depthRange;
    // Orthographic view-space depth. Opposed taps cancel the slope of a flat surface.
    float pairAO(vec2 offset,float z){
      float a=(z-texture2D(zMap,screenUV+offset).r)*depthRange;
      float b=(z-texture2D(zMap,screenUV-offset).r)*depthRange;
      if(abs(a)>.34||abs(b)>.34)return 0.;
      return smoothstep(.012,.107,a+b)*(1.-smoothstep(.21,.34,max(a,b)));
    }
    float contact(){
      float z=texture2D(zMap,screenUV).r;
      if(z>.99||occlusion<.001)return 1.;
      float sum=pairAO(vec2(.0049,0.),z)+pairAO(vec2(0.,.0054),z);
      sum+=pairAO(vec2(.0072,.008),z)+pairAO(vec2(.0072,-.008),z);
      sum+=pairAO(vec2(.0156,.003),z)+pairAO(vec2(-.003,.0171),z);
      return 1.-sum*(.088*occlusion);
    }
  #else
    float contact(){return 1.;}
  #endif
  vec3 grade(vec3 c){
    // Gentle highlight compression, warm high values, navy shadow split.
    c=max(c,vec3(0.));
    float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,1.085);
    c*=mix(vec3(.90,.993,1.13),vec3(1.035,1.01,.97),smoothstep(.04,.93,l));
    c=max(vec3(0.),c);
    c*=mix(vec3(.72),vec3(1.),smoothstep(.01,.45,l));
    vec3 shoulder=max(c-vec3(.6),vec3(0.));
    c=min(c,vec3(.6))+shoulder/(1.+2.5*shoulder);
    return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
  }
  void main(){
    vec4 layer=texture2D(beauty,screenUV);
    vec3 bloom=texture2D(halo,screenUV).rgb*gain;
    float alpha=clamp(layer.a,0.,1.);
    vec3 lit=layer.rgb/max(alpha,.001)*contact()+bloom;
    vec3 color=grade(lit)*alpha;
    // Only bright pixels can scatter onto the transparent background.
    vec3 outer=(1.-alpha)*min(bloom*1.95,vec3(.44));
    gl_FragColor=vec4(color+outer,alpha+max(max(outer.r,outer.g),outer.b));
  }
`;

export function pipeline(renderer,scene,camera){
  const webgl2=renderer.capabilities.isWebGL2;
  const depth=webgl2||renderer.extensions.has('WEBGL_depth_texture');
  const hdr=webgl2&&renderer.extensions.has('EXT_color_buffer_float');
  const type=hdr?T.HalfFloatType:T.UnsignedByteType;
  const beauty=new T.WebGLRenderTarget(1,1,{type});
  if(depth)beauty.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const a=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false}),b=a.clone();
  const stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const plane=new T.Mesh(new T.PlaneGeometry(2,2));plane.frustumCulled=false;stage.add(plane);
  function pass(src,values,defines={}){
    const uniforms=Object.fromEntries(Object.entries(values).map(([name,value])=>[name,{value}]));
    return new T.ShaderMaterial({defines,uniforms,vertexShader,fragmentShader:src,depthTest:false,depthWrite:false,blending:T.NoBlending});
  }
  const size=new T.Vector2(),dx=new T.Vector2(),dy=new T.Vector2();
  const bright=pass(extract,{beauty:beauty.texture,texel:size,cutoff:hdr? .97:.79});
  const x=pass(blur,{image:a.texture,axis:dx});
  const y=pass(blur,{image:b.texture,axis:dy});
  const last=pass(finish,{beauty:beauty.texture,halo:a.texture,zMap:beauty.depthTexture,
    depthRange:camera.far-camera.near,occlusion:0,gain:.16},depth?{HAS_DEPTH:1}:{});
  function run(mat,target){
    renderer.setRenderTarget(target);plane.material=mat;renderer.render(stage,lens);
  }
  return {
    resize(w,h){
      const dw=Math.ceil(w/3),dh=Math.ceil(h/3);
      beauty.setSize(w,h);a.setSize(dw,dh);b.setSize(dw,dh);
      size.set(1/w,1/h);dx.set(1.24/dw,0);dy.set(0,1.24/dh);
    },
    render(state,charge){
      renderer.setRenderTarget(beauty);renderer.render(scene,camera);
      run(bright,a);run(x,b);run(y,a);
      last.uniforms.occlusion.value=state.socket;
      last.uniforms.gain.value= .033+.083*state.wafer+.084*charge;
      run(last,null);
    }
  };
}

// Project the same wires in the low-power path; bake visibility into their layering.
export function fallbackFinish(ctx,canvas){
  const tmp=new T.Vector3(),matrix=new T.Matrix4();
  const paths=bonds.map(b=>b.getPoints(9));
  const mini=paint(1,1,()=>{}),mc=mini.getContext('2d');
  const halo=document.createElement('canvas'),hc=halo.getContext('2d',{willReadFrequently:true});
  return {
    resize(w,h){mini.width=halo.width=Math.ceil(w/3);mini.height=halo.height=Math.ceil(h/3)},
    wires(model,projection,amount){
      if(!amount)return;
      const w=canvas.width/2,h=canvas.height/2;
      matrix.multiplyMatrices(projection,model.matrixWorld);
      ctx.save();ctx.globalAlpha=amount;ctx.lineCap='round';
      for(const path of paths){
        ctx.beginPath();
        path.forEach((p,i)=>{
          tmp.copy(p);tmp.z*=.45+.55*amount;tmp.applyMatrix4(matrix);
          const x=w*(1+tmp.x),y=h*(1-tmp.y);
          if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        });
        ctx.lineWidth=Math.max(1,w*.006);ctx.strokeStyle='#01051085';ctx.stroke();
        ctx.lineWidth=Math.max(.65,w*.003);ctx.strokeStyle='#ebae57';ctx.stroke();
        tmp.copy(path[3]).applyMatrix4(matrix);
        ctx.fillStyle='#ffefbd';ctx.fillRect(w*(1+tmp.x),h*(1-tmp.y),w*.004,w*.003);
      }
      ctx.restore();
    },
    bloom(charge,stage){
      if(!('filter' in ctx)||stage<.01)return;
      const w=mini.width,h=mini.height;
      mc.clearRect(0,0,w,h);mc.filter='brightness(62%) contrast(690%)';mc.drawImage(canvas,0,0,w,h);
      hc.clearRect(0,0,w,h);hc.filter='blur(3px)';hc.drawImage(mini,0,0);
      // Key out the black portion of the highlight buffer before compositing.
      const buffer=hc.getImageData(0,0,w,h),v=buffer.data;
      for(let i=0;i<v.length;i+=4)v[i+3]*=Math.min(1,Math.max(v[i],v[i+1],v[i+2])*.012);
      hc.putImageData(buffer,0,0);
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=(.24+.25*charge)*stage;
      ctx.drawImage(halo,0,0,canvas.width,canvas.height);ctx.restore();
    }
  };
}

// Tiny luminous flecks follow the crystallising rim, then charge the bonding wires.
export function ions(parent,ctx,canvas){
  const count=320;
  const xyz=new Float32Array(count*3),intensity=new Float32Array(count);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('energy',new T.BufferAttribute(intensity,1).setUsage(T.DynamicDrawUsage));
  const pixel={value:1},hue={value:0};
  const mat=new T.ShaderMaterial({
    uniforms:{pixel,hue},transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,
    vertexShader:`attribute float energy;uniform float pixel; varying float v;
      void main(){v=energy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=max(1.,pixel*(.6+.65*energy));}`,
    fragmentShader:`varying float v;uniform float hue;
      void main(){vec2 r=gl_PointCoord-.5;float d=dot(r,r);
       float f=v*(exp(-d*26.)+1.6*exp(-d*136.));
       gl_FragColor=vec4(mix(vec3(2.8,1.48,.44),vec3(.27,1.35,3.3),hue)*f,clamp(f,0.,1.));}`
  });
  const points=new T.Points(geo,mat);parent.add(points);points.renderOrder=100;points.frustumCulled=false;
  const seed=Array.from({length:count},()=>[rand(),rand(),rand(),rand()]);
  const q=new T.Vector3(),screen=new T.Matrix4();
  const sprite=paint(32,32,c=>{
    const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#f4ffff');
    g.addColorStop(.17,'#77eaff');g.addColorStop(.44,'#199aff80');g.addColorStop(1,'#177bff00');
    c.fillStyle=g;c.fillRect(0,0,32,32);
  });
  const smooth=T.MathUtils.smoothstep;
  return {
    update(t,s){
      const rim=smooth(t,2.2,3.18)*(1-smooth(t,3.6,4.83));
      const pulse=smooth(t,8.42,8.84)*(1-smooth(t,9.75,10.58));
      const burst=smooth(t,6.44,7.22)*(1-smooth(t,7.45,8.24));
      points.visible=(rim+pulse+burst)>.001;
      if(!points.visible)return 0;
      pixel.value=canvas.width*.012;hue.value=smooth(t,2.2,3.24);
      for(let i=0;i<count;i++){
        const [a,b,c,d]=seed[i];let power=0;
        if(rim>0){
          const angle=a*Math.PI*2+t*(.28+c*.28),r=2.218+(.15+.54*(1-s.wafer))*b*b;
          q.set(Math.cos(angle)*r,Math.sin(angle)*r,.02+(.2+.6*(1-s.wafer))*(d-.46));
          power=rim*(.12+.8*d)*(.64+.36*Math.sin(t*6+a*36));
        }else if(burst>0){
          const k=(b+(t-6.44)*.65)%1;
          q.set((a-.5)*3.46,-(1.79+.63*(1-k)),.035+.24*(d-.45));
          q.applyAxisAngle(axis,(i%4)*Math.PI/2);
          power=.76*burst*Math.sin(k*Math.PI)*d;
        }else if(i<bonds.length){
          const u=(b+(t-8.35)*.89)%1;
          bonds[i].getPoint(u,q);q.z+=.018;
          power=pulse*(.31+.67*c)*Math.sin(Math.PI*u);
        }
        q.toArray(xyz,3*i);intensity[i]=power;
      }
      geo.attributes.position.needsUpdate=geo.attributes.energy.needsUpdate=true;
      return pulse+rim*.54+burst*.32;
    },
    project(projection){
      if(!points.visible||!ctx)return;
      screen.multiplyMatrices(projection,parent.matrixWorld);
      const w=canvas.width,h=canvas.height;
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let i=0;i<count;i++){
        if(intensity[i]<.05)continue;
        q.fromArray(xyz,i*3).applyMatrix4(screen);
        const d=Math.max(3,pixel.value*(.59+intensity[i]*.85));
        ctx.globalAlpha=intensity[i];ctx.drawImage(sprite,(1+q.x)*w/2-d/2,(1-q.y)*h/2-d/2,d,d);
      }
      ctx.restore();
    }
  };
}
const axis=new T.Vector3(0,0,1);
