'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo,useRef,type RefObject } from 'react';
import { CatmullRomCurve3,Vector3,type Group } from 'three';
import { CHARACTERS,skinTones,type CharacterId } from '@/lib/forest/characters';

type Triplet=[number,number,number];
function Soft({at,size,color,turn=0,shadow=false}:{at:Triplet;size:Triplet;color:string;turn?:number;shadow?:boolean}) {
  return <mesh position={at} scale={size} rotation={[0,0,turn]} castShadow={shadow}>
    <sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={color} roughness={.82}/>
  </mesh>;
}

function Stitch({points,color,radius=.018}:{points:Triplet[];color:string;radius?:number}) {
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(point=>new Vector3(...point))),[points]);
  return <mesh><tubeGeometry args={[curve,10,radius,6,false]}/><meshStandardMaterial color={color} roughness={.7}/></mesh>;
}

export function Avatar({object,moving,skin,variant,reduced,wet=false,ranger=false}:{
  object:RefObject<Group|null>;moving:RefObject<number>;skin:number;variant:CharacterId;
  reduced:boolean;wet?:boolean;ranger?:boolean;
}) {
  const body=useRef<Group>(null),head=useRef<Group>(null),pack=useRef<Group>(null);
  const legs=useRef<Group>(null),arms=useRef<Group>(null),braids=useRef<Group>(null);
  const elapsed=useRef(0),pace=useRef(0);
  useFrame((_,dt)=>{
    if(!body.current||!head.current||!pack.current||!legs.current||!arms.current) return;
    const delta=Math.min(dt,.05);
    const target=reduced||ranger?0:moving.current;
    pace.current=reduced?0:pace.current+(target-pace.current)*Math.min(1,delta*13);
    elapsed.current+=delta;
    const t=elapsed.current;
    const stride=reduced?0:Math.sin(t*11)*pace.current;
    const bounce=reduced?0:Math.abs(Math.sin(t*11))*pace.current;
    body.current.position.y=bounce*.042+(reduced?0:Math.sin(t*2.5)*.013*(1-Math.min(1,pace.current)));
    body.current.rotation.x=-.17*Math.max(0,pace.current-.65);
    head.current.rotation.z=reduced?0:Math.sin(t*1.35)*.043*(1-Math.min(1,pace.current))+stride*.052;
    pack.current.rotation.x=-bounce*.09;
    if(braids.current) braids.current.rotation.x=-stride*.16;
    legs.current.children[0].rotation.x=stride*.56;
    legs.current.children[1].rotation.x=-stride*.56;
    arms.current.children[0].rotation.x=-stride*.54;
    arms.current.children[1].rotation.x=stride*.54;
  });

  const design=CHARACTERS[variant],tone=skinTones[skin];
  const hair=ranger?'#494234':design.hair;
  const jacket=ranger?'#748753':wet&&variant==='an'?'#286559':design.jacket;
  const trim=ranger?'#e9c884':design.trim;
  const bag=ranger?'#576147':design.pack;
  const shoes=ranger?'#645549':design.shoes;
  const braiding=!ranger&&variant==='vy';
  const goggles=!ranger&&variant==='bao';
  const bob=!ranger&&variant==='linh';
  const bucket=bob||ranger;

  return <group ref={object} scale={ranger?1.13:1} name={ranger?'forest-ranger':'forest-avatar-'+variant}>
    <group ref={body}>
      <group ref={legs} position={[0,.61,0]}>
        {[-1,1].map(side=><group key={side} position={[side*.148,0,0]}>
          <Soft at={[0,-.21,0]} size={[.117,.283,.124]} color={braiding?tone:'#344746'} shadow/>
          {braiding&&<Soft at={[0,-.09,0]} size={[.13,.17,.136]} color="#436c66"/>}
          <Soft at={[0,-.545,-.072]} size={[.128,.067,.211]} color={braiding?'#f5f2df':'#3c3731'}/>
          <Soft at={[0,-.483,-.069]} size={[.124,.106,.201]} color={shoes} shadow/>
          <Soft at={[0,-.472,-.204]} size={[.102,.064,.063]} color={braiding?'#f5f2df':trim}/>
        </group>)}
      </group>
      <Soft at={[0,.89,0]} size={[.304,.357,.223]} color={jacket} shadow/>
      {braiding&&<Soft at={[0,.91,-.084]} size={[.27,.27,.168]} color={trim}/>}
      <Soft at={[0,1.181,0]} size={[.223,.095,.20]} color={trim}/>
      {!goggles&&<Soft at={[.082,1.087,-.21]} size={[.086,.131,.049]} turn={.34} color={trim}/>}
      <group ref={arms} position={[0,1.083,0]}>
        {[-1,1].map(side=><group key={side} position={[side*.277,0,0]} rotation={[0,0,side*.24]}>
          <Soft at={[0,-.146,0]} size={[.099,.204,.107]} color={jacket} shadow/>
          <Soft at={[0,-.305,-.006]} size={[.082,.114,.088]} color={tone}/>
        </group>)}
      </group>
      <group ref={pack} position={[goggles?.15:0,.916,.21]}>
        <Soft at={[0,0,.11]} size={[goggles?.20:.235,bob?.232:.292,.182]} color={bag} shadow/>
        <Soft at={[0,.128,.213]} size={[.195,.094,.084]} color={trim}/>
        <Soft at={[0,-.014,.284]} size={[.123,.108,.034]} color={bag}/>
        <Soft at={[.033,.102,.29]} size={[.037,.04,.022]} color="#f1cd86"/>
        {variant==='an'&&!ranger&&<>
          <Soft at={[.235,-.088,.11]} size={[.068,.122,.075]} color="#89babb"/>
          <Soft at={[.235,.027,.11]} size={[.039,.032,.045]} color="#e1eadb"/>
        </>}
      </group>
      {goggles
        ? <Stitch points={[[-.21,1.13,-.13],[-.09,1.03,-.22],[.061,.88,-.234],[.246,.73,-.139]]} color={bag} radius={.031}/>
        : [-1,1].map(side=><Stitch key={side} points={[[side*.171,.82,-.192],[side*.198,1.04,-.184],[side*.174,1.187,-.061],[side*.17,1.14,.245]]} color={bag} radius={.027}/>)}

      <group ref={head} position={[0,1.577,0]}>
        {bob&&<Soft at={[0,-.032,.075]} size={[.398,.355,.3]} color={hair}/>}
        <Soft at={[0,0,0]} size={[.386,.352,.33]} color={tone} shadow/>
        {[-1,1].map(side=><Soft key={side} at={[side*.365,-.016,.004]} size={[.077,.093,.061]} color={tone}/>)}
        <Soft at={[0,.123,.061]} size={[.392,.271,.312]} color={hair} shadow/>
        {goggles ? <>
          <Soft at={[.105,.224,-.168]} size={[.226,.117,.156]} color={hair} turn={-.38}/>
          <Soft at={[-.181,.211,-.161]} size={[.128,.103,.142]} color={hair} turn={.38}/>
        </> : <>
          <Soft at={[-.11,.213,-.203]} size={[.237,.115,.139]} color={hair} turn={.28}/>
          <Soft at={[.123,.213,-.186]} size={[.181,.096,.151]} color={hair} turn={-.43}/>
          {variant==='an'&&!ranger&&<Soft at={[.029,.32,-.07]} size={[.12,.115,.104]} color={hair} turn={-.58}/>}
        </>}
        {braiding&&<group ref={braids}>
          {[-1,1].map(side=><group key={side} position={[side*.313,-.035,.102]} rotation={[.16,0,side*.24]}>
            <Soft at={[0,-.099,.007]} size={[.112,.179,.095]} color={hair}/>
            <Soft at={[0,-.212,.011]} size={[.082,.127,.074]} color={hair}/>
            <Soft at={[0,-.26,.009]} size={[.079,.037,.072]} color="#97be78"/>
          </group>)}
          <Soft at={[-.252,.173,-.243]} size={[.095,.031,.031]} color="#aed88c" turn={.54}/>
        </group>}
        {bucket&&<>
          <Soft at={[0,.285,.006]} size={[.446,.056,.399]} color={ranger?'#667449':'#a19c6c'} shadow/>
          <Soft at={[0,.344,.025]} size={[.331,.133,.307]} color={ranger?'#8a9868':'#ded09b'}/>
          <Stitch points={[[-.323,.24,-.12],[-.286,-.14,-.22],[0,-.313,-.177],[.286,-.14,-.22],[.323,.24,-.12]]} color="#666446" radius={.012}/>
          <Soft at={[0,-.301,-.19]} size={[.036,.031,.021]} color="#d7b875"/>
        </>}
        {goggles&&[-1,1].map(side=><Soft key={side} at={[side*.225,-.383,-.025]} size={[.071,.094,.073]} color={bag}/>)}
        {[-1,1].map(side=><group key={side} position={[side*.136,.015,-.308]}>
          <Soft at={[0,0,0]} size={[.05,.066,.023]} color="#382827"/>
          <Soft at={[-.015,.02,-.021]} size={[.015,.019,.009]} color="#fff8e9"/>
          <Soft at={[.021,-.023,-.018]} size={[.008,.009,.006]} color="#e8b884"/>
          <Stitch points={[[-.048,.087,.007],[0,.103,.0],[.043,.093,.007]]} color={hair} radius={.011}/>
          <Soft at={[side*.067,-.082,.027]} size={[.047,.022,.023]} color="#d98072"/>
          {goggles&&<mesh position={[0,-.003,-.024]}><torusGeometry args={[.086,.012,8,22]}/><meshStandardMaterial color="#4c3f48"/></mesh>}
        </group>)}
        {goggles&&<Stitch points={[[-.052,.029,-.333],[0,.044,-.35],[.052,.029,-.333]]} color="#4c3f48" radius={.01}/>}
        <Soft at={[0,-.05,-.33]} size={[.04,.043,.042]} color={tone}/>
        <Stitch points={[[-.059,-.128,-.307],[0,-.154,-.306],[.059,-.128,-.307]]} color="#874e43" radius={.011}/>
      </group>
    </group>
  </group>;
}
