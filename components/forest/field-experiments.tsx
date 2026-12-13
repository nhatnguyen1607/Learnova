'use client';

import { useState,type ReactNode } from 'react';
import { Plane,Vector3 } from 'three';
import {
  assemblies,assemblyEvent,comparisonEvent,instruments,parityEvent,routeSelection,routeStudies,
  type AssemblyState,type FieldEvent,type InstrumentStyle,
} from '@/lib/forest/field-activity';
import { clamp } from '@/lib/forest/practical';
import { Block,DragHandle,Knob,Plaque,Target,type Point } from './practical-stage';

type StageProps={id:number;locked:boolean;respond:(event:FieldEvent)=>void};
const gold='#edbd7f', wood='#a58160', green='#688b75', ink='#294235', mist='#8dbfb0';
const colors=['#caa86c','#78ab9a','#8caabc','#ad8cbb'];
const tablePlane=new Plane(new Vector3(0,1,0),-.5);
const railStart=-2,railEnd=2,railZ=1.14;

function TimelineValue({value,style,unit}:{value:number;style:InstrumentStyle;unit:string}) {
  const text=style==='clock'?Math.floor(value/60)+':'+String(value%60).padStart(2,'0'):value.toLocaleString('vi-VN')+(unit?' '+unit:'');
  return <Plaque text={text} at={[0,.42,.11]} width={.86} height={.22}/>;
}
function Tank({at,level,color=mist,children}: {at:Point;level:number;color?:string;children?:ReactNode}) {
  return <group position={at}>
    <Block at={[0,.1,0]} size={[1.45,.15,1.05]} color={ink}/>
    <mesh position={[0,.7,0]}><cylinderGeometry args={[.66,.58,1.2,24,1,true]}/>
      <meshStandardMaterial color={mist} transparent opacity={.35} depthWrite={false} side={2}/></mesh>
    {level>0&&<mesh position={[0,.16+level*.5,0]}><cylinderGeometry args={[.57,.54,level,24]}/>
      <meshStandardMaterial color={color} transparent opacity={.75}/></mesh>}
    {children}
  </group>;
}

function InstrumentModel({style,fraction,value}:{style:InstrumentStyle;fraction:number;value:number}) {
  const x=-1.57+3.14*fraction;
  switch(style) {
    case 'throw':
      return <>
        <Block at={[-1.9,.23,-.45]} size={[.14,.45,.16]} color={wood}/>
        <Block at={[1.95,.73,-.55]} size={[.17,1.46,.18]} color={wood}/>
        <Block at={[1.7,1.43,-.55]} size={[.78,.13,.26]} color={wood}/>
        {Array.from({length:11},(_,i)=>{
          const t=i/10;return <Knob key={i} at={[-1.56+3.12*t,.44+1.95*t-1.45*t*t,-.36]} r={.033} color={green}/>;
        })}
        <Knob at={[x,.44+1.95*fraction-1.45*fraction*fraction,-.36]} r={.16} color={gold}/>
        <Plaque text="MỐC NGANG · 3 m" at={[1.71,.46,.28]} width={1.4}/>
      </>;
    case 'ruler':
      return <>
        <Block at={[0,.15,-.36]} size={[4.45,.17,1.22]} color="#839267"/>
        {[-2,.667].map((at,i)=><group key={at} position={[at,.23,-.45]}>
          <Block at={[0,.28,0]} size={[.12,.55,.12]} color={i?gold:wood}/>
          <Knob at={[0,.57,0]} r={.12} color={i?gold:'#dde3ca'}/>
        </group>)}
        {fraction>0&&<Block at={[-2+2*fraction,.31,-.15]} size={[4*fraction,.055,.21]} color={gold}/>}
      </>;
    case 'roof':
      return <>
        {[0,1].map(i=>{
          const folded=i<value?0:(i===0?.48:-.48);
          return <Block key={i} at={[i===0?-.92:.92,i<value?.3:.71,-.43]} size={[1.8,.09,1.55]} color={i<value?gold:colors[i]} rotation={folded}/>;
        })}
        <Block at={[0,.17,-.43]} size={[4.16,.14,1.74]} color={ink}/>
        <Plaque text="2,4 m × 1,5 m / mặt" at={[0,.32,.44]} width={1.75}/>
      </>;
    case 'shadow':{
      const shadowLength=[160,55,130][(value-8)/4]??160,side=value<12?-1:1;
      return <>
        <Block at={[0,.12,-.48]} size={[4.4,.17,1.25]} color="#849667"/>
        <Block at={[0,.65,-.46]} size={[.08,1,.09]} color={wood}/>
        <Block at={[side*shadowLength/170,.22,-.46]} size={[shadowLength/85,.025,.21]} color="#455a48"/>
        <Knob at={[-side*Math.min(1.75,shadowLength/90),value===12?1.98:1.32,-.62]} r={.21} color={gold}/>
        <Plaque text={shadowLength+' cm'} at={[side*1.39,.44,.21]} width={.96}/>
      </>;
    }
    case 'glass':
      return <>
        <Block at={[0,.64,-.4]} size={[2.65,.99,.18]} color={value<15?'#71a4ad':mist}/>
        {value<15&&Array.from({length:12},(_,i)=><Knob key={i}
          at={[(i%4-1.5)*.52,.39+Math.floor(i/4)*.24,-.286]} r={.07} color="#c8e9e5"/>)}
        <Plaque text="MẶT NGOÀI KÍNH" at={[0,1.38,-.39]} width={1.75}/>
      </>;
    case 'rail':
      return <>
        {[-.91,-.14].map(z=><Block key={z} at={[0,.19,z]} size={[4.45,.1,.1]} color="#b5c2a8"/>)}
        {Array.from({length:7},(_,i)=><Block key={i} at={[(i-3)*.65,.135,-.51]} size={[.1,.12,1.02]} color={wood}/>)}
        <Block at={[x,.48,-.51]} size={[.72,.49,.62]} color={gold}/>
        <Plaque text="35 N" at={[x,.93,-.54]} width={.68}/>
      </>;
    case 'lever':
      return <>
        <Block at={[-.75,.31,-.47]} size={[.31,.6,.61]} color={wood}/>
        <Block at={[0,.65,-.47]} size={[4.1,.12,.23]} color={green}/>
        <Block at={[-1.55,.87,-.47]} size={[.51,.3,.59]} color={wood}/>
        <Knob at={[-.75+3.1*value/90,.79,-.47]} r={.16} color={gold}/>
        <Plaque text="ĐIỂM TỰA" at={[-.75,.26,.12]} width={.95}/>
      </>;
    case 'pressure':
      return <>
        {[.02,.04,.06].map((size,i)=><group key={i} position={[(i-1)*1.54,.11,-.43]}>
          <Block at={[0,0,0]} size={[.57+i*.24,.15,.85]} color={size===value?gold:green}/>
          <Plaque text={size.toLocaleString('vi-VN')+' m²'} at={[0,.23,.52]} width={.78}/>
        </group>)}
        <Block at={[(value/.02-2)*1.54,.52,-.43]} size={[.58+value*5,.64-3*value,.66]} color={wood}/>
      </>;
    case 'wheel':
      return <>
        <Block at={[0,.12,-.43]} size={[4.45,.18,.79]} color="#718670"/>
        <Plaque text="Bán kính 0,25 m" at={[0,1.16,-.43]} width={1.68}/>
      </>;
    case 'water':
      return <>
        {[14,15,16].map((t,i)=><group key={t} position={[(i-1)*1.38,.13,-.43]}>
          <Block at={[0,[.48,.63,.8][i]/2,0]} size={[.79,[.48,.63,.8][i],.71]} color={t===value?mist:'#628e80'}/>
          <Plaque text={t+':00'} at={[0,.24,.46]} width={.76}/>
          {t===value&&<Knob at={[0,.96,0]} r={.12} color={gold}/>}
        </group>)}
      </>;
    case 'float':
      return <Tank at={[0,.11,-.41]} level={.44+fraction*.29}>
        <Block at={[0,.8-fraction*.39,0]} size={[.74,.38,.55]} color={wood}/>
      </Tank>;
    case 'battery':
      return <>
        <Block at={[0,.32,-.42]} size={[4.3,.57,.81]} color={ink}/>
        {Array.from({length:9},(_,i)=><Block key={i} at={[(i-4)*.41,.64,-.42]} size={[.31,.12,.42]}
          color={i<9-3*value?'#b9cf82':'#5d7468'}/>)}
        <Knob at={[x,.85,.16]} r={.12} color={value>0?gold:green}/>
        <Plaque text="PIN 9 Wh" at={[0,.4,.27]} width={.98}/>
      </>;
    case 'sign':
      return <>
        <Block at={[-1.26,.61,-.5]} size={[.075,1.11,.075]} color={wood}/>
        <Block at={[-1.26,1.11,-.5]} size={[1.08,.62,.1]} color={green}/>
        <Block at={[1.2,.72,-.55]} size={[.075,1.33,.075]} color={wood}/>
        <Block at={[1.2,1.06,-.55]} size={[1.12,value/70,.1]} color={value===60?'#d6d996':gold}/>
        <Plaque text="4 m" at={[-1.26,.33,.01]} width={.54}/><Plaque text="6 m" at={[1.2,.33,.01]} width={.54}/>
      </>;
    case 'radio':
      return <>
        <Block at={[0,.2,-.49]} size={[4.39,.28,.97]} color={ink}/>
        {Array.from({length:24},(_,i)=><Knob key={i} at={[(i%12-5.5)*.3,.41,Math.floor(i/12)*.38-.67]}
          r={.066} color={i<value?gold:'#6c8e7b'}/>)}
        <Plaque text="4 KÝ HIỆU / GIÂY" at={[0,.91,-.45]} width={1.51}/>
      </>;
    case 'grid':
      return <>
        <Block at={[0,.125,-.52]} size={[3.92,.17,1.63]} color={ink}/>
        <Block at={[0,.24,.2]} size={[3,.035,.041]} color={wood}/>
        {fraction>0&&<Block at={[1.5,.235,.2-fraction*.69]} size={[.04,.035,fraction*1.38]} color={green}/>}
        <mesh position={[0,.25,.2-fraction*.69]} rotation={[0,Math.atan2(fraction*1.38,3),0]}>
          <boxGeometry args={[Math.hypot(3,fraction*1.38),.036,.035]}/><meshStandardMaterial color={gold}/>
        </mesh>
        <Knob at={[1.5,.28,.2-fraction*1.38]} r={.10}/>
      </>;
    case 'clock':
      return <>
        <Block at={[0,.14,-.39]} size={[4.35,.2,1.04]} color={ink}/>
        <Block at={[x*.5,.29,-.34]} size={[1.42,.09,.53]} color={value+35<=980?green:'#a67664'}/>
        <Knob at={[x,.38,-.34]} r={.11}/>
        <Plaque text="27 PHÚT ĐI + 8 PHÚT ĐỆM" at={[0,.92,-.44]} width={2.1}/>
      </>;
  }
}

function InstrumentBench({id,locked,respond}:StageProps) {
  const spec=instruments[id]!;
  const [value,setValue]=useState(spec.start);
  const [rotation,setRotation]=useState(0);
  const fraction=(value-spec.min)/(spec.max-spec.min);
  const x=railStart+(railEnd-railStart)*fraction;
  function update(px:number,final:boolean) {
    const raw=clamp((px-railStart)/(railEnd-railStart),0,1);
    const next=Math.min(spec.max,spec.min+Math.round(raw*(spec.max-spec.min)/spec.step)*spec.step);
    setValue(next);
    if(spec.style==='wheel')setRotation(raw*4*Math.PI*2);
    if(final)respond(spec.observe(next));
  }
  function moveObject(point:Vector3,final:boolean) {
    const leverMin=-.75+3.1*spec.min/90;
    const travel=3.1*(spec.max-spec.min)/90;
    const position=spec.style==='lever'?railStart+(point.x-leverMin)/travel*(railEnd-railStart):point.x/1.57*2;
    update(position,final);
  }
  return <>
    <InstrumentModel style={spec.style} fraction={fraction} value={value}/>
    {spec.style==='wheel'&&<mesh position={[-1.57+3.14*fraction,.61,-.425]} rotation={[Math.PI/2,rotation,0]}>
      <cylinderGeometry args={[.45,.45,.2,24]}/><meshStandardMaterial color={ink}/>
    </mesh>}
    {spec.style==='wheel'&&<Knob at={[-1.57+3.14*fraction+.36*Math.sin(rotation),.61+.36*Math.cos(rotation),-.30]} r={.081} color={gold}/>}
    <Block at={[0,.15,railZ]} size={[4.5,.23,.48]} color={ink}/>
    <Block at={[0,.28,railZ]} size={[4.04,.05,.083]} color="#88a995"/>
    {(spec.marks??[]).map(mark=>{const at=railStart+(railEnd-railStart)*(mark-spec.min)/(spec.max-spec.min);
      const commit=()=>{setValue(mark);if(spec.style==='wheel')setRotation(mark*2*Math.PI);respond(spec.observe(mark));};
      return <Target key={mark} name={'mark-'+mark} at={[at,.33,railZ]} locked={locked} action={commit}>
        <Block at={[0,0,0]} size={[.085,.075,.32]} color={green}/>
        <TimelineValue value={mark} style={spec.style} unit={spec.unit}/>
      </Target>;
    })}
    <DragHandle name="instrument-slider" at={[x,.49,railZ]} plane={tablePlane} locked={locked}
      onSlide={point=>update(point.x,false)} onDrop={point=>update(point.x,true)}>
      <Knob at={[0,0,0]} r={.18}/>
    </DragHandle>
    {(spec.style==='rail'||spec.style==='lever'||spec.style==='wheel')&&
      <DragHandle name="instrument-object" at={[spec.style==='lever'?-.75+3.1*value/90:-1.57+3.14*fraction,.65,-.43]}
        plane={tablePlane} locked={locked} onSlide={p=>moveObject(p,false)} onDrop={p=>moveObject(p,true)}>
        <mesh><boxGeometry args={[.81,.81,.62]}/><meshBasicMaterial opacity={0} transparent depthWrite={false}/></mesh>
      </DragHandle>}
    <Plaque text={spec.label} at={[0,.3,1.62]} width={2} height={.26}/>
  </>;
}

function RouteDecor({style,index,z,seen,value}:{style:string;index:number;z:number;seen:boolean;value:number}) {
  if(style==='rain'||style==='habitat')return <>
    {Array.from({length:9},(_,i)=>{
      const wet=seen&&i<value;
      return <Block key={i} at={[-1.7+i*.35,.18,z-.06]} size={[.28,.07,.47]} color={wet?(style==='rain'?mist:gold):green}/>;
    })}
  </>;
  if(style==='slope'||style==='signal'||style==='contour')return <>
    {Array.from({length:6},(_,i)=>{
      const height=style==='signal'?[.14,.23,.54,.54,.25,.14][i]:.16+i*.075;
      return <Block key={i} at={[-1.72+i*.54,height/2,z]} size={[.5,height,.59]} color={i%2?green:'#839873'}/>;
    })}
    {seen&&<Block at={[0,style==='signal'?(index===0?.45:.65):.7,z]} size={[3.53,.036,.035]} color={style==='signal'&&index===0?'#bf806b':gold}/>}
  </>;
  return <>
    {Array.from({length:style==='network'&&index===1?2:3},(_,i)=><Block key={i} at={[-1.43+i, .125,z]}
      size={[.87,.11,.47]} color={style==='pull'&&index===1?'#a68769':i%2?green:'#84a38a'}/>)}
  </>;
}

function RouteBench({id,locked,respond}:StageProps) {
  const spec=routeStudies[id]!,count=spec.routes.length;
  const getZ=(i:number)=>(i-(count-1)/2)*(.77);
  const [distance,setDistance]=useState(()=>spec.routes.map(()=>0));
  const [observed,setObserved]=useState<number[]>([]);
  const [flag,setFlag]=useState<Point|null>(null);
  const [selected,setSelected]=useState<number|null>(null);
  function sweep(index:number,px:number,final:boolean){
    const along=clamp((px+1.91)/3.5,0,1);
    setDistance(old=>old.map((v,i)=>i===index?along:v));
    if(final&&along>=.87){
      setObserved(old=>[...new Set([...old,index])]);
      respond({reading:spec.routes[index].reading});
    }
  }
  const flagOrigin:Point=selected===null?[2.18,.49,1.25]:[2.04,.51,getZ(selected)];
  return <>
    {spec.routes.map((route,i)=>{
      const z=getZ(i),seen=observed.includes(i);
      return <group key={route.label}>
        <Block at={[0,.05,z]} size={[4.15,.1,.65]} color={selected===i?'#9f9570':ink}/>
        <RouteDecor style={spec.style} index={i} z={z} seen={seen} value={route.value}/>
        <DragHandle name={'route-probe-'+i} at={[-1.91+distance[i]*3.5,.35,z]} plane={tablePlane} locked={locked}
          onSlide={p=>sweep(i,p.x,false)} onDrop={p=>sweep(i,p.x,true)}>
          <Knob at={[0,0,0]} r={.16} color={seen?gold:colors[i]}/>
        </DragHandle>
        <Plaque text={route.label} at={[-2.04,.27,z+.22]} width={1.2}/>
        <Knob at={[1.64,.28,z]} r={.081} color={seen?gold:green}/>
      </group>;
    })}
    <DragHandle name="route-flag" at={flag??flagOrigin} plane={tablePlane} locked={locked}
      onSlide={p=>setFlag([clamp(p.x,-2.7,2.7),.58,clamp(p.z,-1.35,1.42)])} onCancel={()=>setFlag(null)} onDrop={p=>{
        setFlag(null);
        const index=spec.routes.findIndex((_,i)=>Math.abs(p.z-getZ(i))<.35);
        if(index<0||p.x<1.22){respond({reading:'Kéo cờ qua đầu nhận ở mép phải của lối.'});return;}
        if(observed.length<count){respond({reading:'Đã đo '+observed.length+'/'+count+' lối. Đo đủ rồi mới đặt cờ.'});return;}
        setSelected(index);respond(routeSelection(id,index));
      }}>
      <Block at={[0,-.12,0]} size={[.053,.61,.05]} color={wood}/>
      <Block at={[.13,.14,0]} size={[.25,.19,.061]} color={gold}/>
      <Plaque text="CỜ CHỌN" at={[0,.39,.08]} width={.79} height={.2}/>
    </DragHandle>
  </>;
}

function Plant({type}:{type:number}) {
  if(type===0) return <>{[[-.17,.05],[0,-.12],[.20,.07],[-.03,.21]].map(([x,z])=><Knob key={x}
    at={[x,.095,z]} r={.14} color="#89ad71"/>)}</>;
  const leaf=type===1?'#a0bc7d':green;
  return <>
    <Block at={[0,.27,0]} size={[.046,.48,.044]} color={green}/>
    <Block at={[-.12,.28,0]} size={[.29,.052,.21]} color={leaf} rotation={-.48}/>
    <Block at={[.12,.37,0]} size={[.29,.061,.21]} color={leaf} rotation={.48}/>
    {type===1&&[0,1,2].map(i=><Knob key={i} at={[-.065-i*.055,.20-i*.024,0]} r={.046} color={wood}/>)}
    {type===2&&<Knob at={[0,.58,0]} r={.13} color={wood}/>}
    {type===3&&<><Knob at={[0,.57,0]} r={.13} color="#d7abbe"/><Knob at={[.08,.34,.17]} r={.10} color="#cb8b65"/></>}
  </>;
}

function Parcel({shape,index,grey,net}:{shape:string;index:number;grey:boolean;net:boolean}) {
  const color=colors[index%colors.length];
  if(shape==='plant')return <Plant type={index}/>;
  if(shape==='cup'||shape==='bottle'||shape==='funnel'){
    return <mesh position={[0,.15,0]}>
      <cylinderGeometry args={shape==='funnel'?[.23,.06,.37,18]:[.22,.19,.36,18]}/>
      <meshStandardMaterial color={color}/>
    </mesh>;
  }
  if(shape==='insect')return <><Knob at={[0,.07,0]} r={.105} color={gold}/>
    <Knob at={[-.13,.08,0]} r={.105} color={mist}/><Knob at={[.13,.08,0]} r={.105} color={mist}/></>;
  if(shape==='frame')return <>{[-1,1].map(side=><group key={side}>
    <Block at={[side*.27,.05,0]} size={[.055,.056,.55]} color={gold}/>
    <Block at={[0,.05,side*.27]} size={[.55,.056,.055]} color={gold}/>
  </group>)}</>;
  if(shape==='board'&&net){
    const layouts=[[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]],[[0,0],[1,0],[2,0],[3,0],[1,1],[1,-1]],
      [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[2,0],[1,1],[1,-1]]];
    return <>{layouts[index].map(([x,z],i)=><Block key={i} at={[(x-(index===0?2.5:index===1?1.5:1))*.18,.065,z*.18]}
      size={[.171,.067,.171]} color={color}/>)}</>;
  }
  if(shape==='board'){
    const backgrounds=grey?['#d7d7d7','#787878','#252525','#252525']:['#d7d7cc','#b7443a','#252525','#252525'];
    const glyphs=grey?['#b6b6b6','#787878','#f5f1dd','#242424']:['#b6b6b6','#53a069','#f5f1dd','#242424'];
    return <>
      <Block at={[0,.22,0]} size={[.6,.45,.12]} color={backgrounds[index]}/>
      <Block at={[0,.23,.07]} size={[.27,.056,.035]} color={glyphs[index]}/>
      <Block at={[.125,.28,.07]} size={[.11,.057,.04]} color={glyphs[index]} rotation={-.7}/>
      <Block at={[.125,.18,.07]} size={[.11,.057,.04]} color={glyphs[index]} rotation={.7}/>
    </>;
  }
  return <Block at={[0,.05,0]} size={shape==='beam'?[.92,.13,.18]:shape==='note'?[.66,.057,.5]:[.63,.1,.51]} color={color}/>;
}

function AssemblyModel({id,state,bayX}:{id:number;state:AssemblyState;bayX:(index:number)=>number}) {
  const [a,b]=state.slots;
  switch(id) {
    case 9: {
      const pattern=state.slots.findIndex(slot=>slot===0);
      if(!state.tested||pattern<0)return null;
      return <group position={[0,.26,-.98]}>
        <Block at={[0,.02,0]} size={[.67,.045,.62]} color={colors[pattern]}/>
        <Block at={[-.32,.33,0]} size={[.045,.65,.62]} color={gold}/>
        <Block at={[.32,.33,0]} size={[.045,.65,.62]} color={gold}/>
        <Block at={[0,.33,-.3]} size={[.67,.65,.045]} color={gold}/>
        {pattern!==3&&<Block at={[0,.33,.3]} size={[.67,.65,.045]} color={colors[pattern]}/>}
        {pattern===1&&<Block at={[0,.66,0]} size={[.67,.045,.62]} color={gold}/>}
        {(pattern===0||pattern===2)&&<Block at={[.27,.46,-.08]} size={[.067,.42,.62]} color="#c47c65" rotation={-.58}/>}
      </group>;
    }
    case 11: {
      const volume=a!==0?2500:b!==1?2000:1500;
      return <Tank at={[0,.08,-1.3]} level={.84*volume/2500}>
        <Plaque text={volume.toLocaleString('vi-VN')+' mL'} at={[0,.69,.68]}/>
      </Tank>;
    }
    case 13: {
      const filtered=a===0&&b===1&&state.tested;
      return <Tank at={[.08,.08,-1.33]} level={filtered?.39:0} color="#b8a2c6">
        <mesh position={[0,1.08,0]}><cylinderGeometry args={[.52,.16,.23,20]}/><meshStandardMaterial color={wood}/></mesh>
        {filtered&&Array.from({length:9},(_,i)=><Knob key={i} at={[.28*Math.cos(i*2.4),1.22,.26*Math.sin(i*2.4)]} r={.043} color={gold}/>)}
      </Tank>;
    }
    case 22:
      return <>{[3,5,2,6].map((count,index)=><group key={index} position={[bayX(index),.23,-.6]}>
        {Array.from({length:count},(_,i)=><Knob key={i} at={[.35*Math.cos(i*2.4),.045,.27*Math.sin(i*2.4)]}
          r={.075} color={state.handled.includes(index)?gold:green}/>)}
      </group>)}</>;
    case 23:
      return <>{[0,1].map(index=><group key={index} position={[bayX(index),.19,-.9]}>
        <Plant type={3}/><Knob at={[0,.58,.15]} r={.063} color={state.handled.includes(index)?gold:mist}/>
      </group>)}</>;
    case 25:
      return <>{[0,1].map(i=><Tank key={i} at={[-.95+i*1.9,.06,-1.34]}
        level={state.tested?(i===0||a!==0?.62:.35):0}>
        <Plaque text={i===0?'Đối chứng A':'Khay B'} at={[0,.75,.65]}/>
      </Tank>)}</>;
    case 28:
      return <group position={[0,.21,-1.22]}>
        <Block at={[0,.2,0]} size={[1.46,.44,.75]} color={wood}/>
        <Block at={[0,.35,.38]} size={[1.3,.15,.055]} color={a===0?green:ink}/>
        {state.tested&&a!==0&&<Block at={[0,.16,.58]} size={[.94,.025,.43]} color={mist}/>}
      </group>;
    case 30:
      return <group position={[0,.10,-.60]}>
        <Block at={[0,.08,0]} size={[1.23,.22,1]} color={ink}/>
        <Plaque text={a===0?'85 g':b===0?'117 g':'0 g'} at={[0,.19,.58]} width={.8}/>
      </group>;
    case 39:
    case 42:
      return <Block at={[0,.10,-.6]} size={[id===39?2.5:3.7,.11,1.05]} color={wood}/>;
    case 45:
      return <Tank at={[0,.08,-1.25]} level={b===0?.61:a===0?.05:0} color={a===0?'#9482ab':mist}/>;
    case 50: {
      const angle=state.tested?(a===0?-.045:-.2):0;
      return <group position={[0,.21,-1.3]} rotation={[0,0,angle]}>
        <Block at={[-.88,.57,0]} size={[.12,1.15,.17]} color={wood}/>
        <Block at={[.88,.57,0]} size={[.12,1.15,.17]} color={wood}/>
        <Block at={[0,1.14,0]} size={[1.89,.13,.17]} color={wood}/>
        {a===0&&<Block at={[0,.57,.025]} size={[2.08,.09,.12]} color={gold} rotation={.55}/>}
      </group>;
    }
    default:return null;
  }
}

function AssemblyBench({id,locked,respond}:StageProps) {
  const spec=assemblies[id]!;
  const [state,setState]=useState<AssemblyState>(()=>({
    slots:spec.pieces.map(()=>-1),handled:[],baseline:false,tested:false,monochrome:false,
  }));
  const [drag,setDrag]=useState<{piece:number;at:Point}|null>(null);
  const bayX=(index:number)=>(index-(spec.bays.length-1)/2)*1.21;
  const supplyX=(index:number)=>(index-(spec.pieces.length-1)/2)*1.26;
  const bayZ=-.55;
  function drop(piece:number,p:Vector3) {
    setDrag(null);
    const bay=spec.bays.findIndex((_,index)=>Math.abs(p.x-bayX(index))<.56&&Math.abs(p.z-bayZ)<.51);
    if(bay<0&&p.z<.43){respond({reading:'Thả vật vào ô có viền vàng hoặc đưa về hàng dụng cụ.'});return;}
    if(id===11&&bay>=0&&(bay!==piece||(piece===1&&state.slots[0]!==0))){
      respond({reading:bay!==piece?'Đưa lượt cấp nước vào khay đúng ngày.':'Cần cấp nước ngày 1 trước.'});return;
    }
    const slots=state.slots.map((previous,index)=>{
      if(index===piece)return bay;
      if(id===11&&piece===0&&bay<0)return -1;
      return spec.exclusive&&bay>=0&&previous===bay?-1:previous;
    });
    const visit=id===22||id===23?bay:piece;
    const observed=bay>=0&&(id!==33||state.monochrome);
    const handled=observed?[...new Set([...state.handled,visit])]:state.handled;
    const next={...state,slots,handled,tested:false};
    setState(next);
    if(bay<0){respond({reading:'Đã đưa vật về hàng dụng cụ.'});return;}
    respond(assemblyEvent(id,next,'drop',piece));
  }
  function run() {
    const compare=[25,28,50].includes(id);
    const enablingGrey=id===33&&!state.monochrome;
    const example=state.slots.indexOf(0);
    const next={...state,tested:true,baseline:state.baseline||(compare&&state.slots[0]!==0),
      monochrome:id===33?!state.monochrome:state.monochrome,
      handled:enablingGrey&&example>=0?[...new Set([...state.handled,example])]:state.handled};
    setState(next);
    respond(assemblyEvent(id,next,'run'));
  }
  return <>
    <AssemblyModel id={id} state={state} bayX={bayX}/>
    {spec.bays.map((label,index)=>{
      const x=bayX(index), used=state.slots.includes(index)||((id===22||id===23)&&state.handled.includes(index));
      return <group key={label} name={'assembly-bay-'+index} position={[x,.205,bayZ]}>
        <Block at={[0,0,0]} size={[1.11,.085,.97]} color={used?green:ink}/>
        {[-1,1].map(side=><group key={side}>
          <Block at={[side*.54,.052,0]} size={[.045,.052,.94]} color={gold}/>
          <Block at={[0,.052,side*.46]} size={[1.08,.052,.045]} color={gold}/>
        </group>)}
        <Plaque text={label} at={[0,.16,.50]} width={1.12} height={.22}/>
      </group>;
    })}
    {spec.pieces.map(({label,shape},index)=>{
      const destination=state.slots[index];
      const shared=destination>=0&&state.slots.filter(slot=>slot===destination).length>1;
      const spread=shared?.37*(state.slots.slice(0,index).filter(slot=>slot===destination).length-.5):0;
      const home:Point=destination<0?[supplyX(index),.31,1.06]:[bayX(destination)+spread,.31,bayZ];
      return <DragHandle key={label} name={'assembly-part-'+index} at={drag?.piece===index?drag.at:home} plane={tablePlane} locked={locked}
        onSlide={p=>setDrag({piece:index,at:[clamp(p.x,-2.7,2.7),.45,clamp(p.z,-1.45,1.48)]})}
        onCancel={()=>setDrag(null)} onDrop={p=>drop(index,p)}>
        <Block at={[0,-.07,0]} size={[.81,.075,.61]} color={ink}/>
        <Parcel shape={shape} index={index} grey={state.monochrome} net={id===9}/>
        {(destination<0||drag?.piece===index||shape==='note')&&
          <Plaque text={label} at={shape==='note'&&destination>=0?[0,.18,.04]:[0,.10,.36]} width={1.18} height={.22}/>}
      </DragHandle>;
    })}
    {spec.run&&<Target name="assembly-run" at={[2.08,.31,-.24]} locked={locked} action={run}>
      <Block at={[0,0,0]} size={[.98,.2,.62]} color={ink}/>
      <Knob at={[0,.14,0]} r={.16} color={state.tested?green:gold}/>
      <Plaque text={spec.run} at={[0,.30,.23]} width={1.04} height={.22}/>
    </Target>}
  </>;
}

function ParityBench({locked,respond}:StageProps) {
  const [code,setCode]=useState(11);
  const [prior,setPrior]=useState<number|null>(null);
  const [checked,setChecked]=useState(false);
  const width=[-1.67,-.56,.56,1.67];
  const even=[...code.toString(2)].filter(bit=>bit==='1').length%2===0;
  return <>
    <Block at={[0,.25,-.44]} size={[4.62,.25,1.46]} color={ink}/>
    {width.map((x,index)=>{
      const bit=1<<(3-index), on=Boolean(code&bit);
      return <Target key={x} name={'switch-bit-'+index} at={[x,.49,-.5]} locked={locked} action={()=>{
        const next=code^bit;setCode(next);setChecked(false);
        respond({reading:'Dãy đang gửi · '+next.toString(2).padStart(4,'0')});
      }}>
        <Block at={[0,0,0]} size={[.79,.17,.74]} color={wood}/>
        <Block at={[0,.17,0]} size={[.15,.36,.14]} color={on?gold:green} rotation={on?-.5:.5}/>
        <Plaque text={on?'1':'0'} at={[0,.09,.43]} width={.45}/>
      </Target>;
    })}
    <Target name="switch-run" at={[1.84,.34,1]} locked={locked} action={()=>{
      respond(parityEvent(code,prior));
      setChecked(true);
      if(prior===null&&code===11)setPrior(code);
    }}>
      <Block at={[0,0,0]} size={[1.03,.2,.65]} color={ink}/>
      <Knob at={[0,.15,0]} r={.16} color={checked?(even?mist:'#d29370'):gold}/>
      <Plaque text="ĐỌC MÃ" at={[0,.28,.28]} width={.87}/>
    </Target>
    {prior!==null&&<Plaque text="Mẫu A · 1011" at={[-1.44,.44,.93]} width={1.29}/>}
  </>;
}

function FairTestBench({locked,respond}:StageProps) {
  const [variables,setVariables]=useState([false,false,false,false]);
  const [baseline,setBaseline]=useState(false);
  const [tested,setTested]=useState(false);
  const [strap,load,person,ground]=variables;
  function run() {
    const changed=variables.filter(Boolean).length;
    if(!baseline&&changed>0){respond({reading:'Đưa cả bốn biến về mẫu A rồi chạy lần đầu.'});return;}
    if(!baseline){
      setBaseline(true);setTested(true);
      respond({reading:'Đã ghi đối chứng A. Mở khóa quai và giữ người, tải, nền như cũ.'});return;
    }
    setTested(true);
    if(!strap&&changed>0){respond({reading:'Đặt lại tải, người và nền để chỉ thay đổi cách đeo.'});return;}
    respond(comparisonEvent(variables));
  }
  return <>
    <Block at={[0,.2,-.73]} size={[2.8,.23,1.38]} color={ground?wood:green}/>
    {ground&&[-1,0,1].map(i=><Knob key={i} at={[i*.64,.34,-.52]} r={.10} color={ink}/>)}
    <group position={[0,.34,-.81]} scale={person?1.18:1}>
      <Block at={[0,.5,0]} size={[.44,.58,.36]} color={green}/>
      <Knob at={[0,.98,0]} r={.18} color={gold}/>
      <Block at={[0,.5,.21]} size={[.40,load?.53:.39,.24]} color={wood}/>
      <Block at={[-.17,.55,.35]} size={[.045,.48,.044]} color={gold} rotation={strap?.52:0}/>
      {!strap&&<Block at={[.17,.55,.35]} size={[.045,.48,.044]} color={gold}/>}
    </group>
    {['Quai','Tải','Người','Nền'].map((label,index)=><Target key={label} name={'comparison-variable-'+index}
      at={[-1.91+index*1.07,.33,1.03]} locked={locked} action={()=>{
        setVariables(variables.map((value,i)=>i===index?!value:value));setTested(false);
        respond({reading:label+(variables[index]?' · về mẫu A.':' · đã đổi cho lượt B.')});
      }}>
      <Block at={[0,0,0]} size={[.83,.17,.63]} color={variables[index]?wood:ink}/>
      <Knob at={[0,.10,0]} r={.12} color={variables[index]?mist:gold}/>
      <Plaque text={label+' · '+(variables[index]?'B':'A')} at={[0,.26,.10]} width={.81}/>
    </Target>)}
    <Target name="comparison-run" at={[2.05,.34,-.33]} locked={locked} action={run}>
      <Block at={[0,0,0]} size={[.99,.2,.64]} color={ink}/>
      <Knob at={[0,.14,0]} r={.16} color={tested?green:gold}/>
      <Plaque text="ĐI THỬ" at={[0,.3,.27]} width={.81}/>
    </Target>
  </>;
}

export function FieldExperiments(props:StageProps) {
  const {id}=props;
  return <>
    <Block at={[0,-.105,0]} size={[5.75,.26,3.63]} color="#3b5547"/>
    {instruments[id]?<InstrumentBench {...props}/>
      :routeStudies[id]?<RouteBench {...props}/>
      :assemblies[id]?<AssemblyBench {...props}/>
      :id===38?<ParityBench {...props}/>:<FairTestBench {...props}/>}
  </>;
}
