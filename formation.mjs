import { makePackage, cavities } from './package-model.mjs';
import { pipeline, ions, fallbackFinish } from './optics.mjs';
import * as THREE from 'three';
import {gsap} from 'gsap';
import {rand, paint, strip, ceramic, carrier, die, frame, contacts, crystal} from './surfaces.mjs';

const canvas=document.getElementById('formation');
const hero=document.querySelector('.hero');
const product=hero.querySelector('.product');
const control=document.getElementById('playback');
const label=control.querySelector('span');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const width=6.6, height=6, tau=2*Math.PI;
const {sin,cos,min,max,sqrt,abs}=Math;
const clamp=x=>min(1,max(0,x));
const lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){const p=clamp((x-a)/(b-a));return p*p*(3-2*p)}

// Drive brand motion from the chip's playhead, including pauses and replay.
// Only the complete tagline is exposed to assistive technology.
function makeBrandSequence() {
  const plate=hero.querySelector('.nameplate');
  const motto=hero.querySelector('.motto');
  const full=motto.querySelector('.motto-full');
  const cues=Array.from(full.children, item=>{
    const cue=item.cloneNode(true);
    cue.className='motto-cue';
    cue.setAttribute('aria-hidden','true');
    motto.append(cue);
    return cue;
  });
  const show=(element,alpha,offset)=>{
    const opacity=alpha.toFixed(3);
    if (element.style.opacity===opacity) return;
    element.style.opacity=opacity;
    element.style.transform='translateY('+offset.toFixed(3)+'em)';
  };
  const breaks=[0,3.28,6.86,10.04];
  return t=>{
    if (reduced.matches) {
      hero.classList.remove('sequenced');
      plate.style.removeProperty('--gleam');
      return;
    }
    hero.classList.add('sequenced');
    const glint=smooth(.12,2.58,t)+smooth(8.48,10.93,t);
    const shine=(-25+150*(glint%1)).toFixed(2)+'%';
    if(plate.style.getPropertyValue('--gleam')!==shine)plate.style.setProperty('--gleam',shine);
    cues.forEach((cue,i)=>{
      const enter=i?smooth(breaks[i]-.12,breaks[i]+.46,t):1;
      const exit=smooth(breaks[i+1]-.4,breaks[i+1]+.04,t);
      show(cue,enter*(1-exit),.48*(1-enter-exit));
    });
    const resolve=smooth(9.98,10.7,t);
    show(full,resolve,.36*(1-resolve));
  };
}

function begin(){
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-width/2,width/2,height/2,-height/2,.1,60);
  camera.position.z=12;
  camera.updateMatrixWorld();
  const glOptions={antialias:false,alpha:true,powerPreference:'low-power',premultipliedAlpha:true};
  const context=canvas.getContext('webgl2',glOptions);
  const renderer=context?new THREE.WebGLRenderer({canvas,context,...glOptions}):null;
  // Older devices without WebGL2 use a projected scene with baked lighting.
  const cpu=renderer?null:canvas.getContext('2d');
  if(!renderer&&!cpu)return;
  if(renderer)renderer.setClearColor(0,0);
  const post=renderer?pipeline(renderer,scene,camera):fallbackFinish(cpu,canvas);
  const group=(parent=scene)=>{const g=new THREE.Group();parent.add(g);return g};
  const model=group(), bed=group(model), wafer=group(model), backing=group(model), substrate=group(model);
  const lugs=group(model),frameGroup=group(model),core=group(model);
  const faces=[],textures=new Map();
  const ao=cavities();
  let pack;
  const pinSides=[];
  const sparks=ions(model,cpu,canvas);
  const white=cpu&&strip(), dark=cpu&&strip(['#05101f','#25314b','#040912','#304969','#0c172a']);
  const copper=cpu&&strip(['#86450c','#ffda8a','#ffefc2','#bb712b','#8c521c','#ffd888','#ffecb5']);
  // Prefilter dense circuit lines for the canvas fallback. WebGL uses mipmaps.
  function circuitMap(source,size){
    if(!cpu)return source;
    return paint(size,size,c=>{
      c.imageSmoothingQuality='high';
      c.drawImage(source,0,0,size,size);
    });
  }
  const pins=cpu&&contacts(), silicon=circuitMap(die(),384), disk=crystal(),board=circuitMap(carrier(),512);
  if(cpu){
    // Grade procedurally generated maps once. Preserve clear areas and warm contacts.
    for(const map of [silicon,disk,board]){
      const c=map.getContext('2d'),data=c.getImageData(0,0,map.width,map.height),v=data.data;
      for(let i=0;i<v.length;i+=4){
        const l=(v[i]*.22+v[i+1]*.7+v[i+2]*.08)/255;
        const deep=(1-l)*(1-l);
        v[i]=v[i]*(1.055-.18*deep);
        v[i+1]=v[i+1]*(1.04-.09*deep);
        v[i+2]=v[i+2]*(1.025+.085*deep);
      }
      c.putImageData(data,0,0);
    }
    const c=board.getContext('2d');c.globalCompositeOperation='multiply';
    c.globalAlpha=.8;c.drawImage(ao,0,0,board.width,board.height);
  }
  const waferSpan=4.48, tile=waferSpan/16;
  const sharedQuad=new THREE.PlaneGeometry(1,1);
  const light=new THREE.Vector3(-.58,.76,.75).normalize();
  let glint=-2;
  function face(parent,w,h,z,map,options={}){
    if(!textures.has(map)){
      const tex=new THREE.CanvasTexture(map);
      tex.colorSpace=THREE.SRGBColorSpace;
      tex.anisotropy=renderer?min(4,renderer.capabilities.getMaxAnisotropy()):1;
      textures.set(map,tex);
    }
    const tex=textures.get(map);
    const mat=renderer&&options.kind ? pack.faceMaterial(options.kind,tex)
      : new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.012,depthWrite:true});
    const spec={value:options.shine||0};
    const m=new THREE.Mesh(sharedQuad,mat);
    m.scale.set(w,h,1);m.position.z=z;parent.add(m);
    m.userData={map,spec,metal:options.metal,side:options.side,alpha:1};
    m.renderOrder=options.order??faces.length;
    faces.push(m);return m;
  }
  function plate(parent,w,bottom,thickness,tex,edge,shine){
    const g=group(parent);
    for(let i=0;i<4;i++){
      const wall=group(g);wall.rotation.z=i*Math.PI/2;
      const m=face(wall,w,thickness,bottom+thickness/2,edge,{side:true,metal:true});
      m.position.y=-w/2; m.rotation.x=Math.PI/2;
    }
    face(g,w,w,bottom+thickness,tex,{shine});
    return g;
  }
  // Thin circular rim and patterned wafer. The centre tile is a separate mesh.
  if(cpu){
    const rimTex=document.createElement('canvas');rimTex.width=rimTex.height=512;
    const rc=rimTex.getContext('2d');
    rc.beginPath();rc.arc(256,256,255,0,tau);rc.lineWidth=5;rc.strokeStyle='#c2dbfc';rc.stroke();
    for(let i=0;i<3;i++)face(wafer,waferSpan,waferSpan,-.026+i*.01,rimTex);
    face(wafer,waferSpan,waferSpan,0,disk,{shine:1.2});
  }
  for(let i=0;i<4;i++){
    const arc=group(lugs);arc.rotation.z=i*Math.PI/2;
    const bank=group(arc);pinSides.push(bank);
    if(renderer)continue;
    const band=face(bank,3.31,.158,0,pins);
    band.position.y=-1.887;
    const lip=face(bank,3.31,.103,-.05,pins,{side:true});
    lip.rotation.x=Math.PI/2;lip.position.y=-1.96;
    const feet=face(bank,3.31,.09,-.10,pins);feet.position.y=-2;
  }
  if(cpu){
    plate(backing,3.63,0,.145,ceramic(),dark,.53);
    plate(backing,3.56,.145,.036,copper,copper,.52);
    plate(substrate,3.49,0,.127,board,dark,.25);
    plate(frameGroup,3.42,0,.093,frame(),white,1.14);
    plate(core,2.05,-.113,.055,copper,dark,.6);
    plate(core,2.005,-.058,.058,silicon,white,.65);
  }else{
    pack=makePackage({scene,renderer,model,backing,substrate,frameGroup,core,pinSides,ao,wafer,span:waferSpan});
    face(wafer,waferSpan,waferSpan,0,disk,{kind:'wafer',order:2});
    face(substrate,3.434,3.434,.127,board,{kind:'board',order:11});
    face(core,1.991,1.991,0,silicon,{kind:'silicon',order:26});
  }

  // A sampled, rippled surface with individual grains climbing in spiral paths.
  // Dense grains resting on the ground share a cached layer until they lift.
  // Sample the frontmost surface at each projected position, with light from the left.
  const bankTexture=paint(900,480,(c,w,h)=>{
    const buffer=c.createImageData(w,h),depth=new Float32Array(w*h).fill(-3);
    for(let i=0;i<187000;i++){
      const a=rand()*tau,r=sqrt(rand());
      const radius=r*(2.15+.12*sin(a*4)+.08*cos(7*a));
      const ripple=.035*cos(a*8+r*8)+.025*cos(16*a+12*r)+.01*sin(40*a+r*10);
      const hill=max(0,1-r+sin(r*9+a*2)*.038+ripple*sin(Math.PI*r));
      const x=radius*cos(a)-.12*hill,z=radius*sin(a)*.81;
      const y=hill*1.63-.84-.28*z+rand()*.04;
      const xx=Math.round(w*.5+x*175),yy=Math.round(192-y*175);
      const shade=clamp(.56-.255*cos(a)-.055*sin(a)+ripple*1.48+.37*(rand()-.5)+.075*hill);
      const size=rand()<.4?2:3;
      for(let v=0;v<size;v++)for(let u=0;u<size;u++){
        const j=xx+u+(yy+v)*w;
        if(depth[j]>z)continue;
        depth[j]=z;
        const hl=1.03-.031*(u+v);
        buffer.data[4*j]=(101+shade*201)*hl;
        buffer.data[4*j+1]=(56+shade*184)*hl;
        buffer.data[4*j+2]=(23+shade*161)*hl;
        buffer.data[4*j+3]=255;
      }
    }
    // Close small gaps in the packed grains, leaving the loose silhouette intact.
    const pixels=new Uint32Array(buffer.data.buffer);
    for(let i=2*w;i<w*(h-2);i++){
      if(!pixels[i]&&pixels[i-w]&&pixels[i+2*w])pixels[i]=pixels[i-w];
      if(!pixels[i]&&pixels[i-1]&&pixels[i+2])pixels[i]=pixels[i+2];
    }
    c.putImageData(buffer,0,0);
  });
  const underlayer=face(bed,900/175,480/175,-2.3,bankTexture);
  underlayer.position.y=-48/175;
  underlayer.renderOrder=-1;
  const grainCount=cpu?10400:23000;
  const points=new Float32Array(grainCount*3), colors=new Float32Array(grainCount*3);
  const sizes=new Float32Array(grainCount),samples=new Float32Array(grainCount*9);
  const geometry=new THREE.BufferGeometry();
  const data=new THREE.BufferAttribute(points,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',data);
  geometry.setAttribute('tint',new THREE.BufferAttribute(colors,3));
  geometry.setAttribute('diameter',new THREE.BufferAttribute(sizes,1));
  const factor={value:1},grainAlpha={value:1};
  const dustMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:true,uniforms:{factor,grainAlpha,cooling:{value:0}},
    vertexShader:`attribute vec3 tint; attribute float diameter;uniform float factor;varying vec3 colorOut;
      void main(){colorOut=tint;gl_PointSize=max(1.,diameter*factor);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 colorOut;uniform float grainAlpha,cooling;
      void main(){vec2 p=gl_PointCoord-.5;float r=dot(p,p); if(r>.248)discard;
      float v=1.08-.34*p.x-.38*p.y-r*.45;
      vec3 cold=vec3(.11,.39,.92)*(.54+colorOut.r);
      vec3 warm=pow(colorOut,vec3(2.2));
      gl_FragColor=vec4(mix(warm,cold,cooling)*v,grainAlpha);}`
  });
  const grains=new THREE.Points(geometry,dustMaterial);grains.frustumCulled=false;grains.renderOrder=90;scene.add(grains);
  // Write projected grains to one pixel buffer, avoiding thousands of draw calls.
  const dustLayer=cpu?document.createElement('canvas'):null;
  const dustCtx=dustLayer?.getContext('2d');
  let dustImage,dustPixels;
  const swatches=cpu?new Uint32Array(grainCount*16):null;
  const littleEndian=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
  const rgba=(r,g,b)=>littleEndian?(255<<24)|(b<<16)|(g<<8)|r:(r<<24)|(g<<16)|(b<<8)|255;
  for(let i=0;i<grainCount;i++){
    const k=i*9,a=rand()*tau;
    const r=Math.pow(rand(),.66),edge=i%17===0;
    const radius=r*(2.15+.12*sin(a*4)+.08*cos(7*a))+(edge ? .56*rand() : 0);
    const ripple=.035*cos(a*8+r*8)+.025*cos(16*a+12*r)+.01*sin(40*a+r*10);
    const hill=max(0,1-r+sin(r*9+a*2)*.038+ripple*sin(Math.PI*r));
    const x=radius*cos(a)-.12*hill, z=radius*sin(a)*.81;
    const y=hill*1.63-.84-.28*z+rand()*.045;
    const amt=rand(),end=2.217*sqrt(rand()),b=a+rand()*1.5;
    samples.set([x,y,z,amt,b,end,rand(),rand(),rand()],k);
    const shade=clamp(.55-.22*cos(a)-.06*sin(a)+ripple*1.65+.53*(rand()-.5)+.09*hill);
    const red=min(1,.41+shade*.88),green=.235+shade*.68,blue=.099+shade*.62;
    colors.set([red,green,blue],3*i);
    sizes[i]=(.008+.019*rand())*(edge ? .58 : 1)*(cpu?1.15:1);
    if(cpu)for(let step=0;step<16;step++){
      const k=step/15;
      swatches[i+step*grainCount]=rgba(Math.round(lerp(255*red,91*red,k)),Math.round(lerp(255*green,190*red,k)),Math.round(lerp(255*blue,255,k)));
    }
  }

  function sand(t){
    grains.visible=t<3.81;
    if(!grains.visible)return;
    grainAlpha.value=1-smooth(3.09,3.8,t);
    const dissolve=smooth(1.47,3.45,t);
    dustMaterial.uniforms.cooling.value=smooth(2.34,3.32,t);
    // Project destination points to the tilted wafer, including its live rotation.
    const m=wafer.matrixWorld.elements;
    for(let i=0;i<grainCount;i++){
      const k=9*i,j=3*i;
      const x=samples[k],y=samples[k+1],z=samples[k+2],delay=samples[k+3];
      const end=samples[k+5],noise=samples[k+6],wave=samples[k+7],f=samples[k+8];
      const fall=smooth(-.85+delay*1.17,.1+delay*1.17,t);
      const move=smooth(.91+delay*.98,2.84+delay*.90,t);
      const arc=sin(Math.PI*move);
      const phase=samples[k+4]+(move-1)*(4.74+noise*2.2);
      const u=end*cos(phase),v=end*sin(phase);
      const tx=m[0]*u+m[4]*v+m[12],ty=m[1]*u+m[5]*v+m[13],tz=m[2]*u+m[6]*v+m[14];
      const drift=(1-fall);
      const rise=arc*(.76+wave*1.04);
      points[j]=lerp(x*(.23+.77*fall)+.16*drift,tx,move)+rise*.63*cos(phase);
      // Keep the falling stream inside the model area, clear of the company name.
      const startHeight=lerp(y,1.12+.5*f,drift);
      const altitude=lerp(startHeight,ty,move)+rise*(.32+.6*f)+sin(phase)*arc*.38;
      points[j+1]=altitude>1.4?1.4+.33*Math.tanh((altitude-1.4)/.33):altitude;
      points[j+2]=lerp(z,tz+.012,move)+rise*.62*sin(phase);
    }
    factor.value=(canvas.width/width)*(1+.54*sin(Math.PI*dissolve)-.38*dissolve);
    data.needsUpdate=true;
  }

  const s={rx:-.89,rz:-1.46,y:-.25,wafer:0,retreat:0,pick:0,lift:0,socket:0,base:0,legs:0,case:0,land:0,finish:0,sweep:-1,rest:0};
  // GSAP coordinates one continuous sequence. Time is advanced only while visible.
  const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
   .to(s,{rx:-.66,rz:.26,y:.08,duration:3.03},1.25)
   .to(s,{wafer:1,duration:.95},2.92)
   .to(s,{sweep:1.8,duration:1.48,ease:'sine.inOut'},3.66)
   .to(s,{pick:1,duration:.86},4.8)
   .to(s,{retreat:1,duration:1.28},5.04)
   .to(s,{rx:-1.035,rz:1.99,y:-.04,duration:2.25},4.64)
   .to(s,{lift:1,duration:1.52},5.21)
   .to(s,{base:1,duration:1.12},6.08)
   .to(s,{legs:1,duration:1.06},6.38)
   .to(s,{socket:1,duration:1.03},6.65)
   .to(s,{case:1,duration:1.05},7.11)
   .to(s,{land:1,duration:.96},7.76)
   .to(s,{rx:-.899,rz:1.99+.047,y:.04,finish:1,duration:1.64,ease:'sine.inOut'},7.86)
   .set(s,{sweep:-.52},8.19)
   .to(s,{sweep:1.93,duration:1.87,ease:'sine.inOut'},8.74)
   .to(s,{rest:1,y:0,duration:2.4,ease:'sine.inOut'},9.5);
  const end=tl.duration();
  const updateBrand=makeBrandSequence();
  const normal=new THREE.Vector3(),projection=new THREE.Matrix4(),screen=new THREE.Matrix4();
  function renderCPU(m,brightness){
    screen.multiplyMatrices(projection,m.matrixWorld);
    const a=screen.elements,E=canvas.width*.5,F=canvas.height*.5;
    const {map,spec,alpha}=m.userData;
    cpu.save();cpu.setTransform(E*a[0],-F*a[1],-E*a[4],F*a[5],E*(1+a[12]),F*(1-a[13]));
    cpu.globalAlpha=alpha;cpu.drawImage(map,-.5,-.5,1,1);
    if(brightness<.98&&m.userData.side&&map!==pins){
      cpu.globalAlpha=alpha*(1-brightness);cpu.fillStyle='#051125';cpu.fillRect(-.5,-.5,1,1);
    }
    if(spec.value&&glint>-.3&&glint<1.65){
      const x=glint-.66;
      const sheen=cpu.createLinearGradient(x-.19,-.06,x+.19,.06);
      sheen.addColorStop(0,'#b5eeff00');sheen.addColorStop(.42,'#beedff4d');sheen.addColorStop(.5,'#ffffff99');sheen.addColorStop(.58,'#beedff4d');sheen.addColorStop(1,'#afddff00');
      cpu.globalAlpha=min(1,alpha*spec.value);
      cpu.fillStyle=sheen;
      cpu.beginPath();
      if(map===disk)cpu.arc(0,0,.495,0,tau);else cpu.rect(-.5,-.5,1,1);
      if(m.parent.parent===frameGroup)cpu.rect(-.43,-.43,.86,.86);
      cpu.fill('evenodd');
    }
    cpu.restore();
  }
  function render(t){
    const idle=sin(s.rest*tau);
    model.rotation.set(s.rx+pointer.y*.145+.034*idle*s.finish,pointer.x*.11,s.rz+pointer.x*.056+.018*idle);
    model.position.set(0,s.y+.061*idle,0);
    glint=s.sweep;
    bed.visible=t<2.53;
    bed.quaternion.copy(model.quaternion).invert();
    bed.position.copy(model.position).negate().applyQuaternion(bed.quaternion);
    bed.scale.setScalar(1-.26*smooth(1.43,2.55,t));
    wafer.visible=s.wafer>0&&s.retreat<1;
    wafer.position.z=-s.retreat*.97;
    wafer.scale.setScalar(1-.42*s.retreat);
    core.visible=s.wafer>0;
    core.position.z=.004+s.pick*.39+s.lift*.42-s.land*.542;
    core.scale.setScalar(lerp(tile/2.005,1,s.lift));
    backing.visible=s.base>0;
    backing.position.z=-.225-1.36*(1-s.base);
    substrate.visible=s.socket>0;substrate.position.z=-.044-.7*(1-s.socket);
    lugs.visible=s.legs>0; lugs.position.z=-.101-.65*(1-s.legs);
    pinSides.forEach((bank,i)=>{
      bank.position.y=-(1-s.legs)*(.8+(i%2)*.19);
      bank.rotation.x=(1-s.legs)*.74;
    });
    frameGroup.visible=s.case>0;frameGroup.position.z=.083+.69*(1-s.case);
    frameGroup.rotation.z=(1-s.case)*.175;
    const charge=sparks.update(t,s);
    if(pack)pack.update(s,charge);
    scene.updateMatrixWorld(true);
    sand(t);
    if(cpu){
      cpu.clearRect(0,0,canvas.width,canvas.height);
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    }
    const frontContacts=[];
    for(const m of faces){
      const part=m.userData.part;
      let owner=part||m.parent;
      while(owner.parent!==model)owner=owner.parent;
      if(!owner.visible)continue;
      m.userData.part=owner;
      normal.setFromMatrixColumn(m.matrixWorld,2).normalize();
      m.visible=normal.z>.0001;
      if(!m.visible)continue;
      const opacity=owner===bed?1-smooth(1.38,2.53,t):owner===wafer?s.wafer*(1-s.retreat):owner===core?s.wafer:
        smooth(0,.4,owner===backing?s.base:owner===lugs?s.legs:owner===substrate?s.socket:s.case);
      const d=max(0,light.dot(normal));
      const intensity=m.userData.metal ? .58+.49*d : .925+.115*d;
      m.material.opacity=m.userData.alpha=opacity;
      if(!m.material.isMeshStandardMaterial)m.material.color.setScalar(intensity);
      if(cpu){
        // Front leads emerge from the sidewall, while the far bank is occluded.
        if(owner===lugs && m.parent.matrixWorld.elements[14]>0)frontContacts.push([m,intensity]);
        else renderCPU(m,intensity);
      }
    }
    for(const [m,intensity] of frontContacts)renderCPU(m,intensity);
    if(cpu)post.wires(model,projection,smooth(.85,1,s.land));
    if(cpu&&grains.visible){
      const offset=Math.round(15*dustMaterial.uniforms.cooling.value)*grainCount;
      const w=dustLayer.width,h=dustLayer.height,scale=w/width;
      dustPixels.fill(0);
      for(let i=0;i<grainCount;i++){
        const size=max(1,Math.round(sizes[i]*factor.value*w/canvas.width));
        const x=Math.floor(w*.5+points[3*i]*scale),y=Math.floor(h*.5-points[3*i+1]*scale);
        if(x<0||x>=w-size||y<0||y>=h-size)continue;
        let at=y*w+x;
        for(let j=0;j<size;j++,at+=w){
          const trim=(size>2&&(j===0||j===size-1))?1:0;
          for(let k=trim;k<size-trim;k++)dustPixels[at+k]=swatches[offset+i];
        }
      }
      dustCtx.putImageData(dustImage,0,0);
      cpu.globalAlpha=grainAlpha.value;
      cpu.drawImage(dustLayer,0,0,canvas.width,canvas.height);
      cpu.globalAlpha=1;
    }
    if(renderer)post.render(s,charge);
    else{sparks.project(projection);post.bloom(charge,s.wafer)}
    product.style.setProperty('--ground',(.94-.46*smooth(1.4,3.4,t)+.32*s.base-.08*idle).toFixed(3));
    updateBrand(t);
    const stage=t<2.97?'Silica sand':t<5.38?'Silicon wafer':t<6.79?'Silicon die':t<8.68?'Chip assembly':'Finished chip';
    const icon=t>=end?'again':paused?'play':'pause';
    const text=t>=end?'Replay':stage;
    if(label.textContent!==text||control.dataset.icon!==icon){
      control.dataset.icon=icon;
      control.setAttribute('aria-label',icon==='again'?'Replay Garden Agencies tagline and sand to chip animation':(icon==='pause'?'Pause':'Resume')+' animation, '+stage);
      label.textContent=text;
    }
  }
  const pointer={x:0,y:0},target={x:0,y:0};
  let paused=reduced.matches,time=paused?end:0,onscreen=true,raf=0,then=0,dirty=true,failed=false;
  function resize(){
    const px=min(2,window.devicePixelRatio||1),w=Math.round(min(cpu?1000:1220,canvas.getBoundingClientRect().width*max(cpu?1.20:1.38,px)));
    if(w<4)return;
    if(renderer)renderer.setSize(w,Math.round(w/1.1),false);
    else{
      canvas.width=w;canvas.height=Math.round(w/1.1);
      dustLayer.width=min(840,w);dustLayer.height=Math.round(dustLayer.width/1.1);
      dustImage=dustCtx.createImageData(dustLayer.width,dustLayer.height);
      dustPixels=new Uint32Array(dustImage.data.buffer);
    }
    post.resize(canvas.width,canvas.height);
    dirty=true;requestFrame();
  }
  function halt(){
    hero.classList.remove('sequenced');
    failed=true;control.hidden=true;product.classList.remove('show-scene');
    cancelAnimationFrame(raf);raf=0;
  }
  function requestFrame(){
    if(!raf&&onscreen&&!document.hidden&&!failed)raf=requestAnimationFrame(tick);
  }
  function tick(now){
    raf=0;
    if(document.hidden||!onscreen||failed)return;
    // Keep wall-clock timing on low refresh rates. Visibility changes reset the baseline.
    const dt=then?max(0,(now-then)/1000):0;
    then=now;
    const playing=!paused&&time<end;
    if(playing)time=min(end,time+dt);
    const moving=abs(target.x-pointer.x)+abs(target.y-pointer.y)>.001;
    if(moving){
      const k=1-Math.exp(-dt*5);
      pointer.x=lerp(pointer.x,target.x,k);pointer.y=lerp(pointer.y,target.y,k);
    }
    try {
      if(playing||moving||dirty){
        tl.time(time,true);
        render(time);
        if(dirty){product.classList.add('show-scene');control.hidden=false;dirty=false}
      }
    }catch(error){halt();console.warn('Chip model unavailable',error);return}
    if((!paused&&time<end)||moving)requestFrame();else then=0;
  }
  function visibility(){
    then=0;if(document.hidden||!onscreen){cancelAnimationFrame(raf);raf=0}else{dirty=true;requestFrame()}
  }
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;visibility()}).observe(hero);
  document.addEventListener('visibilitychange',visibility);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();halt()});
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;then=0;resize()});
  hero.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches||e.pointerType==='touch'||(paused&&time<end)||time<3.8)return;
    const b=hero.getBoundingClientRect();
    target.x=((e.clientX-b.x)/b.width-.5)*2;
    target.y=((e.clientY-b.y)/b.height-.5)*2;
    requestFrame();
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{target.x=target.y=0;requestFrame()});
  control.addEventListener('click',()=>{
    if(time>=end){time=0;paused=false;pointer.x=pointer.y=target.x=target.y=0}
    else{paused=!paused;if(paused){target.x=pointer.x;target.y=pointer.y}}
    dirty=true;then=0;requestFrame();
  });
  reduced.addEventListener('change',()=>{
    if(reduced.matches){time=end;paused=true;target.x=target.y=pointer.x=pointer.y=0;dirty=true;requestFrame()}
  });
  window.addEventListener('resize',resize,{passive:true});
  resize();
}
try{begin()}catch(error){console.warn('Static chip illustration in use',error)}

