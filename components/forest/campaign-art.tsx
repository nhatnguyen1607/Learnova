'use client';

import { campaignFormat } from '@/lib/forest/campaign';
import { forestStories } from '@/lib/forest/world';

type Point=[number,number,number];
type Props={id:number;values:number[];phase:number;running:boolean;apply:(index:number,value:number)=>void};
const palette=['#daae70','#7ea99b','#a999c9','#c48265'];
function Block({at,size,color,rotation=0}:{at:Point;size:Point;color:string;rotation?:number}) {
  return <mesh position={at} rotation={[0,0,rotation]}>
    <boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.85}/>
  </mesh>;
}
function Orb({at,r,color}:{at:Point;r:number;color:string}) {
  return <mesh position={at}><sphereGeometry args={[r,12,8]}/><meshStandardMaterial color={color}/></mesh>;
}
function Terrain({selected}:{selected:number}) {
  return <>
    {Array.from({length:15},(_,i)=>{
      const row=Math.floor(i/5),column=i%5;
      const height=[.16,.28,.53][row]+Math.max(0,column-1)*.08;
      return <Block key={i} at={[(column-2)*.71,height/2,(row-1)*.71]} size={[.68,height,.68]}
        color={['#5e785c','#77916f','#95a885'][row]}/>;
    })}
    {[-1,0,1].map((x,i)=><group key={x} position={[x*1.33,.57,0]}>
      <Block at={[0,.25,0]} size={[.045,.5,.045]} color="#e0c5a0"/>
      <Block at={[.13,.45,0]} size={[.25,.18,.048]} color={selected===i+1?'#ffe4a0':palette[i]}/>
    </group>)}
  </>;
}
function Lab() {
  return <>{[-1,0,1].map((x,i)=><group key={x} position={[x*1.35,0,0]}>
    <mesh position={[0,.53,0]}><cylinderGeometry args={[.40,.35,.95,24,1,true]}/>
      <meshStandardMaterial color="#aed1c0" transparent opacity={.45} side={2} depthWrite={false}/></mesh>
    <mesh position={[0,.27,0]}><cylinderGeometry args={[.365,.33,.46,22]}/>
      <meshStandardMaterial color={palette[i]} roughness={.38}/></mesh>
    <Block at={[0,.075,.31]} size={[.52,.1,.19]} color={'#ccb386'}/>
  </group>)}</>;
}
function Habitat() {
  return <>
    <Block at={[0,.12,0]} size={[4.7,.24,2.2]} color="#8a9664"/>
    {Array.from({length:13},(_,i)=>{
      const x=(i%5-2)*.83,z=(Math.floor(i/5)-1)*.69;
      return <group key={i} position={[x,.26,z]}>
        <Block at={[0,.23,0]} size={[.041,.45,.042]} color="#54724d"/>
        <Orb at={[.09,.37,0]} r={.16} color={i%3===0?'#a3bf77':'#719866'}/>
        <Orb at={[-.11,.23,0]} r={.12} color="#507f68"/>
      </group>;
    })}
  </>;
}
function beam(start:[number,number],end:[number,number],color:string,z=0) {
  const [x,y]=start,[ex,ey]=end;
  return <Block at={[(x+ex)/2,(y+ey)/2,z]} size={[Math.hypot(ex-x,ey-y),.035,.035]}
    color={color} rotation={Math.atan2(ey-y,ex-x)}/>;
}

function Bench({id,values,phase,running}:{id:number;values:number[];phase:number;running:boolean}) {
  if(id===38) {
    const code='1011';
    return <>{Array.from(code).map((bit,i)=><group key={i} position={[(i-(code.length-1)/2)*.9,0,0]}>
      <Block at={[0,.25,0]} size={[.68,.5,.66]} color="#293f3c"/>
      <Orb at={[0,.58,0]} r={.23} color={bit==='1'?'#f9dda0':'#647c69'}/>
    </group>)}</>;
  }
  if(id===1) {
    const observed=running?phase:0;
    const sample=(t:number)=>[t*3-1.5,.42+1.5*t-.85*t*t] as [number,number];
    return <>
      {Array.from({length:14},(_,i)=><group key={i}>{beam(sample(i/14),sample((i+1)/14),'#d9b979')}</group>)}
      {[-1.5,1.5].map(x=><Block key={x} at={[x,.15,0]} size={[.07,.3,.38]} color="#a1c1ac"/>)}
      <Orb at={[...sample(observed),0]} r={.14} color="#f1d18a"/>
    </>;
  }
  if(id===50) return <>
    <Block at={[-1.33,.76,0]} size={[.15,1.5,.15]} color="#a17a5e"/>
    <Block at={[1.33,.76,0]} size={[.15,1.5,.15]} color="#a17a5e"/>
    <Block at={[0,1.5,0]} size={[2.8,.15,.15]} color="#a17a5e"/>
    <Block at={[0,.15,0]} size={[2.8,.15,.15]} color="#a17a5e"/>
    {values[0]===2&&<Block at={[0,.8,.04]} size={[3,.13,.11]} color="#e1b675" rotation={.48}/>}
  </>;
  if(id===44) return <>{[0,1].map(i=><group key={i} position={[(i-.5)*2.1,0,0]}>
    <Block at={[0,.11,0]} size={[1.55,.2,1.32]} color="#566e5a"/>
    <Block at={[0,.48,0]} size={[.7,.63,.47]} color={i===1&&values[0]===1?'#c18b63':'#93b1a0'}/>
    {(i===0||values[0]!==4)&&<Block at={[.24,.48,.24]} size={[.105,.58,.05]} color="#f2ce86" rotation={i===1?-.42:.16}/>}
  </group>)}</>;
  return <>
    <Block at={[0,.36,0]} size={[3.8,.65,2]} color="#496659"/>
    <Block at={[0,.73,0]} size={[3.98,.13,2.12]} color="#87a391"/>
    {[-1,0,1].map((x,i)=><Block key={x} at={[x*1.07,1+phase*.06,-.02]} size={[.83,.46,.92]} color={palette[i]}/>)}
  </>;
}

function Records({values,sequence}:{values:number[];sequence:boolean}) {
  return <>
    <Block at={[0,.1,0]} size={[4.9,.2,2.1]} color="#7c624c"/>
    {[-1,0,1].map((x,i)=>{
      const token=sequence?values[i]-1:i;
      return <group key={x} position={[x*1.4,.25,0]} rotation={[0,x*.045,0]}>
        <Block at={[0,0,0]} size={[1.18,.08,1.62]} color={values[0]===i+1&&!sequence?'#f1d597':'#ded7bd'}/>
        <Block at={[0,.048,-.48]} size={[.89,.025,.29]} color={palette[token]??palette[i]}/>
        {[0,1,2].map(line=><Block key={line} at={[0,.054,-.13+line*.24]} size={[.8-line*.07,.019,.031]} color="#8d977d"/>)}
      </group>;
    })}
  </>;
}
function Gauge({fraction}:{fraction:number}) {
  const scale=4.2;
  return <group position={[0,.12,1.15]}>
    <Block at={[0,0,0]} size={[scale+.4,.18,.52]} color="#273f35"/>
    {Array.from({length:11},(_,i)=><Block key={i} at={[scale*(i/10-.5),.103,0]} size={[.023,.028,.29]} color="#809b87"/>)}
    <Orb at={[scale*(fraction-.5),.18,0]} r={.12} color="#edbd7f"/>
  </group>;
}
export function CampaignStage({id,values,phase,running,apply}:Props) {
  const story=forestStories[id-1];
  const format=[2,5,8,24,29,36,41,46,47,49].includes(id)?'terrain'
    :[12,13,14,15,27,45].includes(id)?'lab'
    :[21,22,23,25].includes(id)?'habitat'
    :campaignFormat(story.subject);
  const field=story.task.fields[0];
  const options=story.task.fields.length===1?field.options?.slice(1)??[]:[];
  const measurement=!field.options&&!field.input?field:null;
  return <group>
    <Block at={[0,-.17,0]} size={[6,.25,3.55]} color="#496455"/>
    {format==='terrain'&&<Terrain selected={values[0]}/>}
    {format==='lab'&&<Lab/>}
    {format==='habitat'&&<Habitat/>}
    {format==='bench'&&<Bench id={id} values={values} phase={phase} running={running}/>}
    {format==='records'&&<Records values={values} sequence={false}/>}
    {measurement&&<Gauge
      fraction={(values[0]-measurement.min)/(measurement.max-measurement.min)}
    />}
    {options.map((option,i)=><group key={option} position={[(i-(options.length-1)/2)*1.55,.04,1.42]} onClick={event=>{event.stopPropagation();apply(0,i+1);}}>
      <Block at={[0,.08,0]} size={[1.23,.16,.44]} color={values[0]===i+1?'#ebbe7a':'#6b8b77'}/>
      <Orb at={[0,.21,0]} r={.07} color={palette[i]}/>
    </group>)}
  </group>;
}
