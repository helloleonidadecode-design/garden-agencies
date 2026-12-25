import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paint, rand } from './surfaces.mjs';

const halfPi=Math.PI/2;
const point=(x,y,z)=>new T.Vector3(x,y,z);
const box=(x,y,z,r)=>new RoundedBoxGeometry(x,y,z,1,r);
const texture=canvas=>{
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  return tex;
};

// A linear HDR studio. Long light panels reflect as bands on the curved metal edges.
function studio(){
  const w=512,h=256,data=new Uint16Array(w*h*4);
  const panels=[
    [-.58,.68,.44,.32,.37,5.4,5.6,6.2],
    [-.67,.44,-.56,.22,.45,1.1,2.1,5.5],
    [.15,.97,-.19,.14,.65,2.8,3,3.6],
    [.75,.13,.65,.37,.1,3.8,2.8,1.75],
    [.66,-.58,-.48,.12,.63,1.1,2.6,5.7],
    [-.15,-.57,.79,.64,.17,1.35,1.59,2],
    [-.92,-.35,.19,.17,.52,3.2,3.2,3.25]
  ].map(([x,y,z,w,h,r,g,b])=>{
    const n=point(x,y,z).normalize(),u=point(-n.z,0,n.x).normalize(),v=n.clone().cross(u);
    return {n,u,v,w,h,r,g,b};
  });
  const d=point(0,0,0);
  for(let y=0;y<h;y++){
    const theta=(y/h-.5)*Math.PI;
    for(let x=0;x<w;x++){
      const phi=(x/w-.5)*Math.PI*2;
      d.set(Math.cos(phi)*Math.cos(theta),Math.sin(theta),Math.sin(phi)*Math.cos(theta));
      let r=.065+.025*d.y,g=.092+.05*d.y,b=.15+.08*d.y;
      for(const p of panels){
        if(d.dot(p.n)<.65)continue;
        const u=d.dot(p.u)/p.w,v=d.dot(p.v)/p.h;
        const a=1/(1+u**8+v**8);
        r+=a*p.r;g+=a*p.g;b+=a*p.b;
      }
      const i=(y*w+x)*4;
      data[i]=T.DataUtils.toHalfFloat(r);data[i+1]=T.DataUtils.toHalfFloat(g);
      data[i+2]=T.DataUtils.toHalfFloat(b);data[i+3]=T.DataUtils.toHalfFloat(1);
    }
  }
  const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  env.mapping=T.EquirectangularReflectionMapping;
  env.magFilter=env.minFilter=T.LinearFilter;
  env.needsUpdate=true;return env;
}

function chamfered(path,half,clip){
  const h=half,b=h-clip;
  path.moveTo(-b,-h);
  for(const [x,y] of [[b,-h],[h,-b],[h,b],[b,h],[-b,h],[-h,b],[-h,-b],[-b,-h]])path.lineTo(x,y);
  return path;
}
function bezelGeometry(){
  const outline=chamfered(new T.Shape(),1.688,.095);
  outline.holes.push(chamfered(new T.Path(),1.469,.065));
  const geometry=new T.ExtrudeGeometry(outline,{depth:.068,bevelSize:.018,bevelThickness:.018,bevelSegments:3,steps:1});
  geometry.translate(0,0,.018);
  const uv=geometry.attributes.uv,pos=geometry.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+pos.getX(i)/3.42,.5+pos.getY(i)/3.42);
  return geometry;
}
// Each contact is an extruded ribbon with two bends and a flat solder foot.
function pinGeometry(){
  const outline=new T.Shape();
  outline.moveTo(-1.77,.017);outline.lineTo(-1.917,.017);
  outline.bezierCurveTo(-1.979,.017,-1.939,-.112,-1.996,-.112);
  outline.lineTo(-2.055,-.112);outline.lineTo(-2.055,-.138);outline.lineTo(-1.987,-.138);
  outline.bezierCurveTo(-1.915,-.138,-1.954,-.01,-1.91,-.01);
  outline.lineTo(-1.77,-.01);outline.closePath();
  const geo=new T.ExtrudeGeometry(outline,{depth:.032,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:5});
  geo.translate(0,0,-.016);
  // Transform design coordinates (radial, elevation, width) into (x,y,z).
  return geo.applyMatrix4(new T.Matrix4().makeBasis(point(0,1,0),point(0,0,1),point(1,0,0)));
}

export const bonds=Array.from({length:4},(_,side)=>Array.from({length:30},(_,i)=>{
  const x=(i-14.5)*.062;
  const knots=[point(x,-.987,.274),point(x,-1.044,.367),
    point(x*1.23,-1.17,.302+(i%3)*.005),point(x*1.28,-1.243,.092)];
  return new T.CubicBezierCurve3(...knots.map(p=>p.applyAxisAngle(point(0,0,1),side*halfPi)));
})).flat();

function wireGeometry(){
  const positions=[],indices=[],normals=[];
  for(const curve of bonds){
    const tube=new T.TubeGeometry(curve,10,.0058,5,false);
    const start=positions.length/3;
    for(const ix of tube.index.array)indices.push(start+ix);
    positions.push(...tube.attributes.position.array);normals.push(...tube.attributes.normal.array);
    tube.dispose();
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setIndex(indices);return g;
}

// Occluded regions beneath the silicon, frame and individual capacitors.
export function cavities(){
  return paint(512,512,(c,n)=>{
    c.fillStyle='#fff';c.fillRect(0,0,n,n);
    for(let k=0;k<4;k++){
      const gradient=c.createLinearGradient(0,0,0,65);
      gradient.addColorStop(0,'#181818');gradient.addColorStop(.64,'#595959');gradient.addColorStop(1,'#ffffff');
      c.globalCompositeOperation='multiply';c.fillStyle=gradient;c.fillRect(0,0,n,65);
      for(let i=0;i<16;i++){
        if(i%5===4)continue;
        c.shadowColor='#000';c.shadowBlur=6;c.fillStyle='#777';c.fillRect(92+i*21,53,16,10);
      }
      c.shadowBlur=0;c.translate(n,0);c.rotate(halfPi);
    }
    c.fillStyle='#282828';c.shadowColor='#000';c.shadowOffsetX=3;c.shadowOffsetY=5;c.shadowBlur=26;c.fillRect(106,106,300,300);
  });
}

export function makePackage({scene,renderer,model,backing,substrate,frameGroup,core,pinSides,ao,wafer,span}){
  const envOK=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');
  if(envOK)scene.environment=studio();
  const key=new T.DirectionalLight(0xfff7ec,2.35);key.position.set(-3,5,4);
  const rim=new T.DirectionalLight(0x8ebaff,2.04);rim.position.set(4,3,-4);
  const silk=new T.DirectionalLight(0xf6faff,envOK?1.65:3.5);silk.position.set(.34,1,-.21);
  scene.add(new T.HemisphereLight(0xd4e6ff,0x7585b0,envOK? .52:1.75),key,rim,silk);
  const aoMap=new T.CanvasTexture(ao);
  const rough=new T.CanvasTexture(paint(256,256,(c,w,h)=>{
    for(let i=0;i<h;i++){
      const v=176+Math.round(rand()*58);
      c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(0,i,w,1);
    }
  }));
  const controls=[];
  const beam={value:-1},charge={value:0};
  function surface(type,params,part,shine=0){
    const mat=new type({transparent:true,alphaTest:.006,depthWrite:true,...params});
    if(shine>0){
      mat.onBeforeCompile=shader=>{
        shader.uniforms.uBeam=beam;shader.uniforms.uCharge=charge;
        shader.fragmentShader='uniform float uBeam;uniform float uCharge;\n'+shader.fragmentShader
          .replace('#include <opaque_fragment>',`
            float dist=abs(vMapUv.x+.32*(1.-vMapUv.y)-uBeam);
            float panel=.28*(1.-smoothstep(.0,.25,dist))+.95*(1.-smoothstep(.0,.052,dist));
            outgoingLight+=vec3(.48,.79,1.0)*panel*${shine.toFixed(3)};
            outgoingLight+=uCharge*max(vec3(0.),diffuseColor.rgb-.1)*vec3(.06,.4,1.22);
            #include <opaque_fragment>`);
      };
      mat.customProgramCacheKey=()=>'prism'+shine;
    }
    controls.push([part,mat]);return mat;
  }
  const standard=(part,color,metalness,roughness,other={})=>surface(T.MeshStandardMaterial,{color,metalness,roughness,...other},part);
  function add(parent,geo,mat,z=0,order=5){
    const mesh=new T.Mesh(geo,mat);mesh.position.z=z;mesh.renderOrder=order;parent.add(mesh);return mesh;
  }
  function instances(parent,geo,mat,transforms,order){
    const mesh=new T.InstancedMesh(geo,mat,transforms.length);
    const tmp=new T.Object3D();
    transforms.forEach(([x,y,z,angle=0],i)=>{
      tmp.position.set(x,y,z);tmp.rotation.set(0,0,angle);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);
    });
    mesh.renderOrder=order;parent.add(mesh);return mesh;
  }
  const leads=standard('legs',0xffb054,.94,.22,{envMapIntensity:.42});
  const pin=pinGeometry(),row=Array.from({length:48},(_,i)=>[(i-23.5)*.068,0,0]);
  for(const side of pinSides)instances(side,pin,leads,row,6);
  add(backing,box(3.63,3.63,.145,.037),standard('base',0x162439,.44,.32),.0725,7);
  add(backing,box(3.56,3.56,.034,.012),standard('base',0xf1b66b,.91,.28),.162,8);
  add(substrate,box(3.49,3.49,.124,.023),standard('socket',0x14243b,.44,.42),.062,9);
  const glint=surface(T.MeshStandardMaterial,{color:0xf1f6ff,map:texture(paint(512,512,(c,n)=>{
    const grad=c.createLinearGradient(0,n*.4,n,n*.59);
    ['#bac8dd','#4b556d','#d6e4f5','#fbffff','#9eaec6','#4c6086','#a6b8cd','#fbffff','#64728d'].forEach((col,i)=>grad.addColorStop(i/8,col));
    c.fillStyle=grad;c.fillRect(0,0,n,n);
  })),metalness:.91,roughness:.34,roughnessMap:rough,envMapIntensity:.37},'case',.66);
  add(frameGroup,bezelGeometry(),glint,0,19);
  const cornerPins=[],components=[],ends=[];
  for(let side=0;side<4;side++){
    const a=side*halfPi,cs=Math.cos(a),sn=Math.sin(a);
    const local=(x,y,z)=>[cs*x-sn*y,sn*x+cs*y,z,a];
    for(let i=0;i<16;i++){
      if(i%5===4)continue;
      const x=(i-7.5)*.141;
      components.push(local(x,-1.341,.147));
      ends.push(local(x-.046,-1.341,.147),local(x+.046,-1.341,.147));
    }
    cornerPins.push(local(1.574,-1.574,.104));
  }
  instances(substrate,box(.082,.066,.04,.006),standard('socket',0x373441,.35,.4),components,14);
  instances(substrate,box(.021,.067,.043,.005),standard('socket',0xd6b482,.89,.3),ends,15);
  const bolt=new T.CylinderGeometry(.034,.036,.012,16).rotateX(halfPi);
  instances(frameGroup,bolt,standard('case',0x27344b,.85,.37),cornerPins,20);
  const mark=add(frameGroup,box(.106,.1,.012,.004),standard('case',0xffb758,.78,.27),.106,21);
  mark.position.set(-1.567,1.567,.107);
  add(core,box(2.05,2.05,.055,.012),standard('die',0xd39d5c,.93,.29),-.0855,22);
  add(core,box(2.005,2.005,.056,.009),standard('die',0x95b2de,.83,.24),-.03,23);
  const wires=add(model,wireGeometry(),standard('wires',0xffb454,.91,.21,{envMapIntensity:.82}),0,29);
  const edge=new T.TorusGeometry(span*.496,.014,8,160);
  add(wafer,edge,standard('wafer',0xaccfff,.79,.2),-.005,1);
  const faceMaterial=(kind,map)=>{
    if(kind==='board'){
      const mat=surface(T.MeshStandardMaterial,{map,color:0xa2afd0,metalness:.49,roughness:.59,aoMap,aoMapIntensity:1,
        bumpMap:map,bumpScale:.004,envMapIntensity:.18},'socket');
      return mat;
    }
    const die=kind==='silicon';
    return surface(T.MeshPhysicalMaterial,{
      map,color:die?0xbbd4ff:0xf1f5ff,roughness:die? .33:.29,metalness:die? .21:.36,clearcoat:die? .19:.76,clearcoatRoughness:.17,
      iridescence:die? .22:.63,iridescenceIOR:1.52,iridescenceThicknessRange:[140,510],
      iridescenceThicknessMap:map,envMapIntensity:die? .18:.46,
      emissiveMap:map,emissive:die?0x327bff:0x334569,emissiveIntensity:die? .3:.24
    },die?'die':'wafer',die? .73:1.06);
  };
  return {faceMaterial,update(state,energize){
    beam.value=state.sweep;charge.value=energize;
    // Keep the fill light outside the camera reflection as the chip tilts.
    silk.position.x=.42-state.finish*.09;
    const fade=T.MathUtils.smoothstep;
    const op={base:fade(state.base,0,.4),legs:fade(state.legs,0,.4),socket:fade(state.socket,0,.4),
      case:fade(state.case,0,.4),die:state.wafer,wafer:state.wafer*(1-state.retreat),wires:fade(state.land,.85,1)};
    wires.visible=op.wires>.001;
    wires.scale.z=.45+.55*op.wires;
    for(const [part,mat] of controls){
      mat.opacity=op[part];if(mat.aoMap)mat.aoMapIntensity=.2+.8*state.land;
    }
  }};
}
