'use client';

import { useMemo } from 'react';
import { Matrix4, Quaternion, Vector3 } from 'three';

type Point = [number, number, number];
const skin = '#dba27d';
const palm = '#ecc096';
const thumb = '#f0bc87';

function Joint({ at, radius, color }: { at: Point; radius: number; color: string }) {
  return <mesh position={at}>
    <sphereGeometry args={[radius, 12, 10]}/>
    <meshStandardMaterial color={color} roughness={.84}/>
  </mesh>;
}

function Finger({ joints, size, color = skin }: { joints: Point[]; size: number; color?: string }) {
  return <>
    {joints.map((at, index) => <Joint key={index} at={at} radius={size*(1-index*.065)} color={color}/>)}
    {joints.slice(1).map((to, index) => {
      const from = new Vector3(...joints[index]);
      const end = new Vector3(...to);
      const direction = end.clone().sub(from);
      const angle = new Quaternion().setFromUnitVectors(new Vector3(0,1,0), direction.clone().normalize());
      return <mesh key={index} position={from.lerp(end,.5)} quaternion={angle}>
        <cylinderGeometry args={[size*(1-(index+1)*.065),size*(1-index*.065),direction.length(),12]}/>
        <meshStandardMaterial color={color} roughness={.84}/>
      </mesh>;
    })}
  </>;
}

export function LeftHand({ field, current }: { field: number; current: number }) {
  const orientation = useMemo(() => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(
    new Vector3(0,-field*current,0), new Vector3(0,0,current), new Vector3(-field,0,0),
  )), [field,current]);
  return <group position={[-field*.35,1.14,-current*.15]} quaternion={orientation} scale={.8}>
    <mesh scale={[.44,.53,.17]}>
      <sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={palm} roughness={.84}/>
    </mesh>
    <Finger joints={[[.05,-.8,0],[.04,-.46,0]]} size={.25}/>
    <Finger joints={[[-.29,-.13,.03],[-.57,-.03,.08],[-.84,.04,.1]]} size={.132} color={thumb}/>
    {[[-.29,.91],[-.09,1.07],[.11,.99],[.31,.76]].map(([x,tip], i) => <Finger key={x}
      joints={[[x,.27,0],[x,.48,.025],[x,tip-.16,.05],[x,tip,.065]]} size={i===3?.088:.1}/>)}
    <mesh position={[0,.07,.16]} scale={[.18,.24,.024]}>
      <sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#f4cba1"/>
    </mesh>
  </group>;
}

export function RightHand({ current, coil }: { current: number; coil: boolean }) {
  const radius = coil ? .97 : .65;
  const curl = [0,.33,.72,1.12,1.47];
  return <group position={[0,1.26,0]} rotation={[current < 0 ? Math.PI : 0,0,0]}>
    <mesh position={[radius+.13,-.13,.11]} scale={[.24,.44,.3]}>
      <sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={palm} roughness={.84}/>
    </mesh>
    <Finger joints={[[radius+.23,-.74,.2],[radius+.18,-.39,.18]]} size={.2}/>
    <Finger joints={[[radius+.07,.11,.23],[radius+.07,.44,.28],[radius+.04,.71,.3]]} size={.125} color={thumb}/>
    {[.17,-.015,-.19,-.36].map((height,index) => <Finger key={height} size={.085-index*.005}
      joints={curl.map((angle) => [radius*Math.cos(angle)+.02,height,-radius*Math.sin(angle)])}/>)}
  </group>;
}