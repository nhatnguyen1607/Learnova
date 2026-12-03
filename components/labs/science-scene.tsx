'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowHelper, Color, Group, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LeftHand, RightHand } from './hand-model';
import type { SolidReaction } from '@/lib/solid-reactions';
import { SolidReactionScene } from './solid-reaction-scene';
import type { ReactionEffect } from '@/lib/chemistry-reactions';

export type XYZ = [number, number, number];
export type Atom = { position: XYZ; element: 'C' | 'O' | 'H' };
export type Bond = [number, number, number?];
export type Model =
  | { kind:'solid'; shape:number; radius:number; height:number; transparent:boolean; section:boolean }
  | { kind:'circuit'; parallel:boolean; current:number; power:number }
  | { kind:'magnetic'; field:number; current:number; grip:boolean; coil:boolean }
  | { kind:'reaction'; effect:ReactionEffect; color:string; progress:number; flame:boolean; base:string }
  | { kind:'solid-reaction'; sample:SolidReaction; progress:number; converted:number }
  | { kind:'molecule'; atoms:Atom[]; bonds:Bond[] };

function CameraControls() {
  const { camera,gl,invalidate }=useThree();
  useEffect(()=>{
    const control=new OrbitControls(camera,gl.domElement);
    control.enablePan=false;
    control.minDistance=3;
    control.maxDistance=14;
    control.target.set(0,.75,0);
    const redraw=()=>invalidate();
    control.addEventListener('change',redraw);
    control.update();
    redraw();
    return ()=>{control.removeEventListener('change',redraw);control.dispose();};
  },[camera,gl,invalidate]);
  return null;
}

function Rod({ a,b,color,r=.035 }: { a:XYZ; b:XYZ; color:string; r?:number }) {
  const start=new Vector3(...a),finish=new Vector3(...b),axis=finish.clone().sub(start);
  const center=start.addScaledVector(axis,.5);
  const quaternion=useMemo(()=>{
    const direction=new Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    return new Group().quaternion.setFromUnitVectors(new Vector3(0,1,0),direction);
  },[a,b]);
  return <mesh position={center} quaternion={quaternion}><cylinderGeometry args={[r,r,axis.length(),8]}/><meshStandardMaterial color={color}/></mesh>;
}

function Solid({ model }: { model:Extract<Model,{kind:'solid'}> }) {
  const {shape,radius:r,height:h,transparent,section}=model;
  const crossRadius=shape===0||shape===2?r*.5:r;
  return <group>
    <mesh position={[0,shape===4?r:h/2,0]} rotation={[0,shape===0?Math.PI/4:0,0]}>
      {shape===4?<sphereGeometry args={[r,32,24]}/>:<cylinderGeometry args={[shape===0||shape===2?0:r,r,h,[4,3,36,36][shape]]}/>}
      <meshStandardMaterial color="#8055b5" transparent={transparent||section} opacity={transparent||section?.35:1} wireframe={transparent} roughness={.75}/>
    </mesh>
    {transparent&&<Rod a={[0,0,0]} b={[0,shape===4?2*r:h,0]} color="#314d42" r={.025}/>}
    {section&&<mesh position={[0,shape===4?r:h/2,0]} rotation={[0,shape===0?Math.PI/4:0,0]}>
      <cylinderGeometry args={[crossRadius,crossRadius,.018,[4,3,36,36,36][shape]]}/><meshStandardMaterial color="#bd6d45" transparent opacity={.78}/>
    </mesh>}
  </group>;
}

const series:XYZ[]=[[-2,.15,1.25],[2,.15,1.25],[2,.15,-1.25],[-2,.15,-1.25],[-2,.15,1.25]];
const branch:XYZ[]=[[-2,.15,0],[2,.15,0]];
function Circuit({ model }: { model:Extract<Model,{kind:'circuit'}> }) {
  const flow=useRef<Group>(null);
  useFrame(({clock})=>{
    if (!flow.current || model.current===0) return;
    flow.current.children.forEach((dot,i)=>{
      const pos=(i/10+clock.elapsedTime*Math.min(.6,model.current*.1))%1*4;
      const a=series[Math.floor(pos)],b=series[Math.floor(pos)+1];
      dot.position.set(...a).lerp(new Vector3(...b),pos%1);
      dot.position.y=.29;
    });
  });
  return <group>
    {series.slice(1).map((end,index)=><Rod key={index} a={series[index]} b={end} color="#ad7551"/>)}
    {model.parallel&&<Rod a={branch[0]} b={branch[1]} color="#ad7551"/>}
    <mesh position={[-2,.31,0]}><boxGeometry args={[.65,.52,.78]}/><meshStandardMaterial color="#395c51"/></mesh>
    <mesh position={[0,.22,1.25]}><boxGeometry args={[.62,.18,.32]}/><meshStandardMaterial color={model.current?'#467a59':'#9f574f'}/></mesh>
    <Rod a={[-.3,.38,1.25]} b={[.3,model.current?.38:.7,1.25]} color="#bc813e" r={.055}/>
    {[-.9,.9].map((x,i)=><mesh key={x} position={[x,.23,model.parallel&&i===1?0:-1.25]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.14,.14,.66,16]}/><meshStandardMaterial color="#b7896c"/></mesh>)}
    <mesh position={[0,.58,-1.25]}><sphereGeometry args={[.28,24,16]}/><meshStandardMaterial color="#f2d080" emissive="#ff9835" emissiveIntensity={Math.min(4,model.power*.13)}/></mesh>
    {model.current>0&&<group ref={flow}>{Array.from({length:10},(_,i)=><mesh key={i}><sphereGeometry args={[.052,9,8]}/><meshBasicMaterial color="#d4fb9b"/></mesh>)}</group>}
  </group>;
}

function AxisArrow({ origin, direction, color, size=1.5 }: { origin:XYZ; direction:XYZ; color:string; size?:number }) {
  const arrow=useMemo(()=>new ArrowHelper(new Vector3(...direction),new Vector3(...origin),size,color,.25,.16),[origin,direction,size,color]);
  useEffect(()=>()=>arrow.dispose(),[arrow]);
  return <primitive object={arrow}/>;
}
function Magnetic({ model }: { model:Extract<Model,{kind:'magnetic'}> }) {
  const {current,field,grip,coil}=model;
  const origin:XYZ=[0,1.05,0];
  return grip ? <group>
    <RightHand current={current} coil={coil}/>
    {!coil&&<Rod a={[0,0,0]} b={[0,2.5,0]} color="#c08d59" r={.085}/>}
    {(coil?[.65,1.05,1.45,1.85]:[.7,1.65]).map((y,i)=><group key={y}>
      <mesh position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[coil?.8:.8+i*.07,coil?.047:.023,8,40]}/><meshStandardMaterial color={coil?'#b86f39':'#5574a7'}/></mesh>
      <AxisArrow origin={[coil?.8:.8+i*.07,y,0]} direction={[0,0,-current]} color={coil?"#bb631d":"#5574a7"} size={.43}/>
    </group>)}
    <AxisArrow origin={[0,1.15,0]} direction={[0,current,0]} color={coil?"#5574a7":"#c5793b"} size={.8}/>
  </group>:<group>
    <LeftHand field={field} current={current}/>
    {[-1,1].map(side=><mesh key={side} position={[side*1.85,.65,0]}><boxGeometry args={[.65,1.2,1.4]}/><meshStandardMaterial color={side===field?'#5878b0':'#b95060'}/></mesh>)}
    <Rod a={[0,1.05,-1.6]} b={[0,1.05,1.6]} color="#b86f39" r={.06}/>
    <AxisArrow origin={origin} direction={[field,0,0]} color="#355fb2"/>
    <AxisArrow origin={origin} direction={[0,0,current]} color="#bb631d"/>
    <AxisArrow origin={origin} direction={[0,field*current,0]} color="#2c9961"/>
  </group>;
}

function Reaction({ model }: { model: Extract<Model,{kind:'reaction'}> }) {
  const { effect, color, progress, flame, base } = model;
  const activity = Math.sin(Math.PI * progress);
  const transient = progress > 0 && progress < 1;
  const liquid = effect === 'color-change' ? new Color(base).lerp(new Color(color), progress) : base;
  const thermal = effect === 'flame-heat';
  return <group>
    <mesh position={[0,.7,0]}><cylinderGeometry args={[.92,.92,1.35,48,1,true]}/><meshStandardMaterial color="#9bc1b4" transparent opacity={.36} side={2}/></mesh>
    <mesh position={[0,1.37,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.92,.034,12,48]}/><meshStandardMaterial color="#769f8f"/></mesh>
    <mesh position={[0,.33,0]}><cylinderGeometry args={[.87,.87,.61,40]}/><meshStandardMaterial color={liquid} transparent opacity={.74}/></mesh>
    {effect === 'precipitate' && progress > 0 && <mesh position={[0,.052 + .072*progress,0]} scale={[1,progress,1]}>
      <cylinderGeometry args={[.76,.84,.15,40]}/><meshStandardMaterial color={color}/>
    </mesh>}
    {transient && effect !== 'color-change' && Array.from({ length: 22 }, (_, i) => {
      const phase = (progress * (effect === 'gas' ? 5 : 1.5) + i*.091) % 1;
      const angle = i*2.4, radius = .12+(i%5)*.14;
      const y = effect === 'gas' ? .19 + phase*1.16 : effect === 'precipitate' ? .09 + .68*(1-phase)**2 : 1.3 + phase*.8;
      return <mesh key={i} position={[Math.cos(angle)*radius,y,Math.sin(angle)*radius]} scale={Math.max(.1,thermal?.3+(1-phase)*.8:1)}>
        <sphereGeometry args={[thermal&&flame?.13:.045+(i%4)*.012,12,8]}/>
        <meshStandardMaterial color={color} transparent opacity={activity*(thermal&&!flame?.34:.9)}
          emissive={thermal&&flame?color:'#000'} emissiveIntensity={thermal&&flame?.55:0}/>
      </mesh>;
    })}
  </group>;
}

function Molecule({ model }: { model:Extract<Model,{kind:'molecule'}> }) {
  const colors={C:'#424c51',O:'#d75256',H:'#fbfff6'};
  return <group position={[0,.95,0]}>
    {model.atoms.map(({position,element},i)=><mesh key={i} position={position}><sphereGeometry args={[element==='H'?.12:.21,20,16]}/><meshStandardMaterial color={colors[element]}/></mesh>)}
    {model.bonds.flatMap(([a,b,count=1])=>{
      const start=model.atoms[a].position,end=model.atoms[b].position;
      const offset=new Vector3(1,0,0).cross(new Vector3(end[0]-start[0],end[1]-start[1],end[2]-start[2]));
      if(offset.length()<.01)offset.set(0,1,0);
      offset.normalize();
      return Array.from({length:count},(_,i)=>{
        const shift=(i-(count-1)/2)*.095;
        return <Rod key={a+'-'+b+'-'+i} a={start.map((v,k)=>v+offset.getComponent(k)*shift) as XYZ} b={end.map((v,k)=>v+offset.getComponent(k)*shift) as XYZ} color="#798980"/>;
      });
    })}
  </group>;
}

export default function ScienceScene({ model,fallback }: { model:Model; fallback:ReactNode }) {
  const animated = useMotionPreference();
  const plays=animated&&model.kind==='circuit'&&model.current>0;
  const isHotSample = model.kind === 'solid-reaction';
  return <Canvas frameloop={plays?'always':'demand'} camera={{position:model.kind==='magnetic'?[-3.4,3.4,5.4]:[4,3.2,5.6],fov:42}} dpr={[1,1.35]} fallback={fallback}>
    <color attach="background" args={[isHotSample ? '#223129' : '#eff5eb']}/><ambientLight intensity={1.45}/><directionalLight position={[5,7,3]} intensity={2}/>
    <CameraControls/><gridHelper args={isHotSample ? [10,16,'#62776a','#3b5042'] : [10,16,'#a7bcad','#d9e5da']}/>
    {model.kind==='solid'&&<Solid model={model}/>}
    {model.kind==='circuit'&&<Circuit model={model}/>}
    {model.kind==='magnetic'&&<Magnetic model={model}/>}
    {model.kind==='reaction'&&<Reaction model={model}/>}
    {model.kind==='solid-reaction'&&<SolidReactionScene sample={model.sample} progress={model.progress} converted={model.converted}/>}
    {model.kind==='molecule'&&<Molecule model={model}/>}
  </Canvas>;
}

function useMotionPreference() {
  const [animate,setAnimate]=useState(false);
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setAnimate(!media.matches);
    update(); media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  return animate;
}
