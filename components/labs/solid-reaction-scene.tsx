'use client';

import { Color, Vector3 } from 'three';
import { solidVisual, type SolidReaction } from '@/lib/solid-reactions';

export function SolidReactionScene({ sample, progress, converted }: { sample: SolidReaction; progress: number; converted: number }) {
  const { activity, solidColor, surface } = solidVisual(sample, progress, converted);
  const glow = sample.emission === 'glow' || sample.emission === 'sparks';
  const residueVisible = !sample.vanishes || converted < 1;
  const transient = progress > 0 && progress < 1;
  return <group>
    <mesh position={[0,.16,0]}><boxGeometry args={[3.85,.26,2]}/><meshStandardMaterial color="#a68b73" roughness={.93}/></mesh>
    <mesh position={[0,.3,0]}><boxGeometry args={[3.77,.03,1.93]}/><meshStandardMaterial color="#d4bea3" roughness={1}/></mesh>
    {[[-1.65,-.76],[1.65,-.76],[-1.65,.76],[1.65,.76]].map(([x,z])=><mesh position={[x,.03,z]} key={x+','+z}>
      <boxGeometry args={[.3,.13,.32]}/><meshStandardMaterial color="#756559" roughness={.9}/>
    </mesh>)}
    {sample.shape === 'strip' ? <group position={[0,.37,0]}>
      <mesh><boxGeometry args={[2.6,.12,.69]}/><meshStandardMaterial color={sample.base} metalness={.49} roughness={.35}/></mesh>
      {converted > 0 && <mesh position={[1.299*(1-converted),.063,0]}>
        <boxGeometry args={[2.6*converted,.008,.69]}/><meshStandardMaterial color={solidColor} metalness={.16} roughness={.87}/>
      </mesh>}
      {glow && activity > .01 && <mesh position={[.98,.068,0]}>
        <boxGeometry args={[.63,.007,.686]}/><meshStandardMaterial color={sample.heat} emissive={sample.heat}
          emissiveIntensity={activity} transparent opacity={activity*.9}/>
      </mesh>}
    </group> : residueVisible && <group position={[0,.44,0]} scale={sample.vanishes ? Math.cbrt(1-converted) : 1}>
      {Array.from({length:sample.shape==='powder'?23:9},(_,i)=>{
        const x = (((i*37)%43)/43-.5)*2.05;
        const z = (((i*17)%29)/29-.5)*1.04;
        const r = sample.shape==='powder'? .13+(i%4)*.025 : .17+(i%5)*.045;
        return <mesh key={i} position={[x,0,z]} rotation={[i*.8,i*1.6,i*.36]} scale={[1.15,.68,.91]}>
          <dodecahedronGeometry args={[r,0]}/><meshStandardMaterial color={surface} roughness={.9}
            emissive={glow?sample.heat:'#000000'} emissiveIntensity={glow?activity*.63:0}/>
        </mesh>;
      })}
    </group>}
    {transient && sample.emission==='sparks' && Array.from({length:24},(_,i)=>{
      const phase = (progress*4.2+i*.37)%1;
      const spin = i*2.39;
      const spread = .2 + phase*1.13;
      const rotation = new Vector3(Math.cos(spin),1.2,Math.sin(spin)).normalize();
      const position = new Vector3(.94+Math.cos(spin)*spread,.48+Math.sin(phase*Math.PI*.88)*(1+i%6*.22),Math.sin(spin)*spread*.65);
      const trail = position.clone().addScaledVector(rotation,-.14-i%2*.06);
      return <lineSegments key={i}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array([...trail.toArray(),...position.toArray()]),3]}/></bufferGeometry>
        <lineBasicMaterial color={sample.heat} transparent opacity={activity*(1-.35*phase)}/>
      </lineSegments>;
    })}
    {transient && sample.emission==='flame' && <group position={[.84,.55,0]} scale={[.61+activity*.35,.38+activity*.76,.58+activity*.35]}>
      {Array.from({length:5},(_,i)=><mesh key={i} position={[(i%3-1)*.16,.23+(i%3)*.22,(i%2-.5)*.17]} rotation={[0,0,i%2?.16:-.15]} scale={[.7,1+(i%3)*.22,.7]}>
        <sphereGeometry args={[.23,16,12]}/><meshBasicMaterial color={i%2?sample.heat:'#fff5d3'} transparent opacity={activity*.72} depthWrite={false}/>
      </mesh>)}
    </group>}
    {transient && sample.emission==='vapor' && Array.from({length:15},(_,i)=>{
      const phase = (progress*3.2+i*.17)%1;
      const x = ((i*17)%23)/14-.8;
      return <mesh key={i} position={[x+(.4-phase)*.25,.46+phase*1.71,(i%5-2)*.18]}>
        <sphereGeometry args={[.036+i%4*.007,9,8]}/><meshBasicMaterial color={new Color('#74998a')} transparent opacity={activity*(1-phase)*.65}/>
      </mesh>;
    })}
    {glow && activity>.08 && <pointLight position={[1.05,.65,.18]} color={sample.heat} distance={2.6} intensity={activity*4}/>}
  </group>;
}