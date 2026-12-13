'use client';

import { useLayoutEffect,useMemo,useRef } from 'react';
import {
  BoxGeometry,Color,Float32BufferAttribute,InstancedMesh,MeshStandardMaterial,Object3D,PlaneGeometry,
} from 'three';
import { heightAt,LANDMARKS,ROUTES, type ForestPoint } from '@/lib/forest/world';

const random=(n:number)=>{ const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f); };
const nearPath=(x:number,z:number)=>{
  let nearest=100;
  for (const [a,b] of ROUTES) {
    const first=LANDMARKS[a],second=LANDMARKS[b];
    const dx=second.x-first.x,dz=second.z-first.z;
    const t=Math.max(0,Math.min(1,((x-first.x)*dx+(z-first.z)*dz)/(dx*dx+dz*dz)));
    nearest=Math.min(nearest,Math.hypot(x-first.x-t*dx,z-first.z-t*dz));
  }
  return nearest;
};
export const riverCenter=(x:number)=>37+5*Math.sin(x*.068);

export function ForestTerrain({ day }: { day:number }) {
  const geography=useMemo(()=>{
    const geometry=new PlaneGeometry(142,142,82,82);
    geometry.rotateX(-Math.PI/2);
    const position=geometry.attributes.position;
    const colors:number[]=[];
    const grass=new Color(day===6?'#455f4b':'#65805a'), trail=new Color(day===6?'#927561':'#b59969');
    for (let i=0;i<position.count;i++) {
      const x=position.getX(i),z=position.getZ(i);
      position.setY(i,heightAt(x,z));
      const mix=Math.max(0,1-nearPath(x,z)/2.45);
      const shade=grass.clone().lerp(trail,mix).multiplyScalar(.75+.28*random(i)+.065*Math.sin(x*.15+z*.17));
      colors.push(shade.r,shade.g,shade.b);
    }
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    return geometry;
  },[day]);
  const river=useMemo(()=>{
    const geometry=new PlaneGeometry(136,day===6?8:5,64,3);
    geometry.rotateX(-Math.PI/2);
    const positions=geometry.attributes.position;
    for(let i=0;i<positions.count;i++) {
      const x=positions.getX(i);
      positions.setZ(i,positions.getZ(i)+riverCenter(x));
      positions.setY(i,heightAt(x,riverCenter(x))+.09);
    }
    geometry.computeVertexNormals();
    return geometry;
  },[day]);
  return <>
    <mesh geometry={geography} receiveShadow><meshStandardMaterial vertexColors roughness={.97}/></mesh>
    <mesh geometry={river}><meshStandardMaterial color={day===6?'#527881':'#73a7a1'} transparent opacity={.92} roughness={.35} metalness={.12}/></mesh>
    {Array.from({length:12},(_,i)=>{
      const angle=i*Math.PI*2/12;
      return <mesh key={i} position={[Math.sin(angle)*63,2,Math.cos(angle)*63]} rotation={[0,i,0]} scale={[1.2,1+random(i)*1.25,.79]}>
        <coneGeometry args={[17,12,5]}/><meshStandardMaterial color={i%2?'#657d6c':'#7b907e'} roughness={1}/>
      </mesh>;
    })}
  </>;
}

export function Trees({ light }: { light:boolean }) {
  const trunks=useRef<InstancedMesh>(null), crowns=useRef<InstancedMesh>(null), stones=useRef<InstancedMesh>(null), fern=useRef<InstancedMesh>(null);
  const plants=useMemo(()=>{
    return Array.from({length:650},(_,i)=>({x:(random(i+190)-.5)*133,z:(random(i+2200)-.5)*133,h:3.4+4.5*random(i+21),a:random(i+32)*6.3,t:random(i+53)}))
      .filter(({x,z})=>nearPath(x,z)>2.9&&LANDMARKS.every(mark=>Math.hypot(x-mark.x,z-mark.z)>(mark.id==='hill'?12:8.7))&&Math.abs(z-riverCenter(x))>3)
      .slice(0,light?136:255);
  },[light]);
  useLayoutEffect(()=>{
    const t=trunks.current,c=crowns.current,s=stones.current,f=fern.current;
    if (!t||!c||!s||!f) return;
    const dummy=new Object3D(),leaf=new Color(),base=new Color('#324f3b'),green=new Color('#789462');
    plants.forEach(({x,z,h,a,t:shade},i)=>{
      const y=heightAt(x,z);
      dummy.rotation.set(.05,a,Math.sin(a)*.05);
      dummy.position.set(x,y+h*.37,z);
      dummy.scale.set(.15+h*.024,h*.80,.15+h*.025);
      dummy.updateMatrix(); t.setMatrixAt(i,dummy.matrix);
      for (let j=0;j<3;j++) {
        dummy.rotation.set(0,a+j,.12*Math.sin(a+j));
        dummy.position.set(x+Math.cos(a+j*2.2)*h*.16,y+h*(.69+j*.11),z+Math.sin(a+j*2.2)*h*.14);
        const spread=h*(.33-j*.045);
        dummy.scale.set(spread,spread*(.6+j*.12),spread*.84);
        dummy.updateMatrix(); c.setMatrixAt(i*3+j,dummy.matrix);
        leaf.copy(base).lerp(green,shade*.79+j*.07); c.setColorAt(i*3+j,leaf);
      }
      const dx=x+Math.cos(a)*1.6,dz=z+Math.sin(a)*1.3;
      dummy.rotation.set(.12,a,.18);
      dummy.position.set(dx,heightAt(dx,dz)+.13,dz); dummy.scale.set(.36+shade*.45,.22+shade*.45,.35+shade*.5);
      dummy.updateMatrix(); s.setMatrixAt(i,dummy.matrix);
    });
    for (let i=0;i<f.count;i++) {
      const {x,z,a,t:shade}=plants[i%plants.length];
      const xf=x+Math.sin(a+i)*1.7,zf=z+Math.cos(a+i)*1.7;
      dummy.position.set(xf,heightAt(xf,zf)+.37,zf);
      dummy.rotation.set(.64+shade,a+i*.35,.66);
      dummy.scale.set(.54,.19,.96+shade*.36);
      dummy.updateMatrix(); f.setMatrixAt(i,dummy.matrix); f.setColorAt(i,leaf.copy(base).lerp(green,.30+shade*.63));
    }
    for(const mesh of [t,c,s,f]) {
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
  },[plants]);
  return <>
    <instancedMesh ref={trunks} args={[undefined,undefined,plants.length]} castShadow={!light} receiveShadow>
      <cylinderGeometry args={[.64,1,1,7]}/><meshStandardMaterial color="#675447" roughness={.98}/>
    </instancedMesh>
    <instancedMesh ref={crowns} args={[undefined,undefined,plants.length*3]} castShadow={!light}>
      <icosahedronGeometry args={[1,1]}/><meshStandardMaterial roughness={.91} flatShading/>
    </instancedMesh>
    <instancedMesh ref={stones} args={[undefined,undefined,plants.length]}>
      <dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color="#86857a" roughness={1}/>
    </instancedMesh>
    <instancedMesh ref={fern} args={[undefined,undefined,plants.length*(light?2:5)]}>
      <icosahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={1} flatShading/>
    </instancedMesh>
  </>;
}

const cabinWall=new MeshStandardMaterial({color:'#b8a17a',roughness:.93});
const cabinRoof=new MeshStandardMaterial({color:'#ad5746',roughness:.88});
const wood=new MeshStandardMaterial({color:'#6c5542',roughness:1});
const pale=new MeshStandardMaterial({color:'#efcf8e',roughness:.95});
const timber=new BoxGeometry(1,1,1);

export function Block({ position,scale,material,ry=0,rz=0 }: {position:[number,number,number];scale:[number,number,number];material:MeshStandardMaterial;ry?:number;rz?:number}) {
  return <mesh geometry={timber} position={position} scale={scale} material={material} rotation={[0,ry,rz]} castShadow receiveShadow/>;
}

export function Landmarks({ day,braced }: {day:number;braced:boolean}) {
  return LANDMARKS.map(({id,x,z},i)=><group key={id} position={[x,heightAt(x,z),z]} rotation={[0,i*.23,0]}>
    {id==='fall' && <group position={[-8,.25,-1]}>
      <mesh rotation={[0,0,1.13]} position={[0,2.15,0]}><cylinderGeometry args={[.68,1.05,8,10]}/><meshStandardMaterial color="#866248"/></mesh>
      <mesh rotation={[.64,0,-.62]} position={[2.6,1.1,-.4]}><cylinderGeometry args={[.20,.39,3.1,9]}/><meshStandardMaterial color="#755d47"/></mesh>
      <mesh position={[-2.4,.7,.1]}><dodecahedronGeometry args={[1.15,0]}/><meshStandardMaterial color="#747d66"/></mesh>
    </group>}
    {id==='camp' && <group position={[0,0,-2.4]}>
      <mesh position={[-3,.4,-.6]} scale={[1.8,.66,1.3]}><dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color="#888b79" flatShading/></mesh>
      {(day>=2||braced) && <>
        <Block position={[-1.17,1.07,.1]} scale={[.14,2.1,.16]} material={wood}/><Block position={[1.17,1.07,.1]} scale={[.14,2.1,.16]} material={wood}/>
        <Block position={[-.66,1.96,-1.15]} scale={[1.5,.12,3.0]} material={pale} rz={.37}/><Block position={[.66,1.96,-1.15]} scale={[1.5,.12,3.0]} material={pale} rz={-.37}/>
        <Block position={[.3,.38,-.7]} scale={[1.1,.66,.75]} material={wood}/>
      </>}
    </group>}
    {id==='creek' && <group position={[-3,0,-6]}>
      {[[-1.4,.34,-.8],[.45,.5,.8],[1.25,.5,-.55]].map(([a,b,c],j)=><mesh key={j} position={[a,b,c]} scale={[1.25,.85,.89]}>
        <dodecahedronGeometry args={[1.25,0]}/><meshStandardMaterial color="#819196" flatShading/>
      </mesh>)}
      {day===6 && <group position={[1,0,1.4]}><Block position={[0,.76,0]} scale={[3.4,.17,.18]} material={cabinRoof}/><Block position={[1,.52,0]} scale={[.16,1,.17]} material={wood}/><Block position={[-1,.52,0]} scale={[.16,1,.17]} material={wood}/></group>}
    </group>}
    {id==='fern' && <group position={[2,0,-3]}>
      <Block position={[-1,.16,0]} scale={[2.8,.25,1]} material={wood} ry={.2}/><Block position={[1,.38,-.45]} scale={[2.8,.36,1.2]} material={wood} ry={.22}/>
      <mesh rotation={[0,0,.37]} position={[-3,1.2,-1]}><cylinderGeometry args={[.26,.62,4.5,8]}/><meshStandardMaterial color="#806747"/></mesh>
    </group>}
    {id==='hill' && <group position={[1,0,-4]}>
      <Block position={[0,1.05,0]} scale={[.1,2.1,.1]} material={wood}/>
      <mesh position={[.57,1.93,0]} rotation={[0,0,-.13]}><planeGeometry args={[1.03,.28]}/><meshStandardMaterial color="#fff2d9" side={2}/></mesh>
      <Block position={[0,.18,2]} scale={[2.6,.31,1.3]} material={wood}/>
    </group>}
    {id==='station' && <group position={[2,0,-4]}>
      <Block position={[0,1.12,0]} scale={[5.8,2.25,4.2]} material={cabinWall}/>
      <Block position={[-1.38,2.57,0]} scale={[3.35,.22,4.85]} material={cabinRoof} rz={.36}/>
      <Block position={[1.38,2.57,0]} scale={[3.35,.22,4.85]} material={cabinRoof} rz={-.36}/>
      <Block position={[.55,.84,2.105]} scale={[1.08,1.68,.12]} material={wood}/>
      <Block position={[-1.65,1.28,2.135]} scale={[1.15,.7,.08]} material={pale}/>
      <Block position={[3,1.07,2.9]} scale={[.13,2.1,.14]} material={wood}/>
      <Block position={[3,1.91,2.9]} scale={[.84,.59,.14]} material={pale}/>
      <Block position={[2.82,1.91,2.987]} scale={[.067,.41,.04]} material={wood}/>
      <Block position={[3.18,1.91,2.987]} scale={[.067,.41,.04]} material={wood}/>
      <Block position={[3,1.93,2.987]} scale={[.36,.067,.04]} material={wood}/>
    </group>}
  </group>);
}

export function Marker({ point,id,required,complete,highlighted,onClick }: {
  point:ForestPoint;id:number;required:boolean;complete:boolean;highlighted:boolean;onClick:()=>void;
}) {
  const [x,z]=point;
  const y=heightAt(x,z),color=complete?'#a5cc86':required?'#f5b962':'#a3c7ce';
  const badge=useMemo(()=>{
    const texture=document.createElement('canvas');
    texture.width=80;texture.height=80;
    const context=texture.getContext('2d');
    if (context) {
      context.fillStyle='#20382c';context.beginPath();
      if (context.roundRect) context.roundRect(3,3,74,74,16); else context.rect(3,3,74,74);
      context.fill();
      context.strokeStyle=color;context.lineWidth=5;context.stroke();
      context.fillStyle='#fff6df';context.font='700 30px sans-serif';context.textAlign='center';context.textBaseline='middle';context.fillText(String(id).padStart(2,'0'),40,42);
    }
    return texture;
  },[color,id]);
  return <group position={[x,y,z]} onClick={event=>{event.stopPropagation();onClick();}}>
    <mesh position={[0,.43,0]} scale={highlighted?1.17:1}><boxGeometry args={[.78,.73,.73]}/><meshStandardMaterial color={color} roughness={.83}/></mesh>
    <mesh position={[0,.76,0]}><boxGeometry args={[.87,.14,.82]}/><meshStandardMaterial color="#435748"/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.045,0]}><ringGeometry args={[.69,.76,30]}/><meshBasicMaterial color={color} transparent opacity={highlighted?1:.67} side={2}/></mesh>
    <sprite position={[0,1.25,0]} scale={[.59,.59,.59]}>
      <spriteMaterial depthTest={false}><canvasTexture attach="map" image={badge}/></spriteMaterial>
    </sprite>
  </group>;
}
