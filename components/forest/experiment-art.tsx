'use client';

import { useMemo } from 'react';
import { Quaternion,Vector3 } from 'three';
import { BOX_SIDES,deflection,flight,forestExperiment,remainingParticles,SHOT,sunDirection,WATER_HEIGHTS } from '@/lib/forest/experiments';

type V=[number,number,number];
export type TrialView={ id:number; values:number[]; previous?:number[]; phase:number; rope:number };
type Apply=(index:number,value:number)=>void;
const log='#805d46', gold='#ecb76d', moss='#6f9971', blue='#78b1bd', clay='#ce7857', light='#f5e1a9';

function Beam({ from,to,color=log,width=.085 }: {from:V;to:V;color?:string;width?:number}) {
  const shape=useMemo(()=>{
    const a=new Vector3(...from),b=new Vector3(...to),d=b.clone().sub(a);
    return { midpoint:a.lerp(b,.5),rotation:new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize()), length:d.length() };
  },[from,to]);
  return <mesh position={shape.midpoint} quaternion={shape.rotation}><cylinderGeometry args={[width,width,shape.length,7]}/><meshStandardMaterial color={color}/></mesh>;
}
function Cube({ position,size,color=log,tilt=0,pick }: {position:V;size:V;color?:string;tilt?:number;pick?:()=>void}) {
  return <mesh onClick={pick?(event)=>{event.stopPropagation();pick();}:undefined} position={position} rotation={[0,0,tilt]} castShadow>
    <boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.85}/>
  </mesh>;
}
function Point({ position,color=gold,r=.12 }: {position:V;color?:string;r?:number}) {
  return <mesh position={position}><sphereGeometry args={[r,12,8]}/><meshStandardMaterial color={color}/></mesh>;
}

export function shotPoints(values:number[],steps=32) {
  return Array.from({length:steps+1},(_,i)=>{
    const x=i*SHOT.x/steps;return [x-SHOT.x/2,SHOT.start+flight(values[0],values[1],x),0] as V;
  }).filter(point=>point[1]>=0);
}

function Trajectory({ view }: { view:TrialView }) {
  const points=shotPoints(view.values);
  const previous=view.previous ? shotPoints(view.previous) : [];
  const reached=Math.min(points.length-1,Math.floor(view.phase*32));
  const targetX=SHOT.x/2,targetY=SHOT.start+SHOT.y;
  return <>
    <Cube position={[targetX+.12,(targetY+.23)/2,.33]} size={[.26,targetY+.23,.27]}/>
    <Beam from={[targetX+.12,targetY+.22,.33]} to={[targetX,targetY+.22,-.66]} color={log} width={.13}/>
    <Point position={[targetX,targetY,0]} r={.15} color={clay}/>
    {points.slice(1).map((point,i)=>point[1]>=.1&&points[i][1]>=.1?<Beam key={i} from={points[i]} to={point} color={gold} width={.026}/>:null)}
    {previous.slice(1).map((point,i)=>i%2===0&&point[1]>=.08&&previous[i][1]>=.08?<Beam key={i} from={previous[i]} to={point} color={blue} width={.025}/>:null)}
    <Point position={points[reached]} r={.14} color={light}/>
    <Beam from={[-4,.08,.8]} to={[4,.08,.8]} width={.019} color={light}/>
  </>;
}

function MapBoard({ view,apply }: {view:TrialView;apply:Apply}) {
  const [a,b]=view.values;
  const plotted=view.id===46 ? [a-1,b-1] : [Math.max(0,Math.min(4,Math.floor(a)%5)),2];
  const path:V[]=[[-2,.29,1.8],[-.2,.29,.8],[1.8,.29,-1.4]];
  return <>
    <Cube position={[0,.05,0]} size={[5.8,.13,4.8]} color="#526c51"/>
    {Array.from({length:25},(_,index)=>{
      const x=index%5,z=Math.floor(index/5);
      return <Cube key={index} position={[(x-2)*.97,.16,(z-2)*.78]} size={[.85,.075,.69]}
        color={plotted[0]===x&&plotted[1]===z?gold:(x+z)%2===0?'#81966a':'#a6a173'}
        pick={()=>{ const control=forestExperiment(view.id).controls[0]; apply(0,view.id===46?x+1:Math.min(control.max,control.min+((x+z)%5)*control.step)); if(view.id===46) apply(1,z+1); }}/>;
    })}
    {path.slice(1).map((p,i)=><Beam key={i} from={path[i]} to={p} width={.035} color={a===0?clay:blue}/>)}
    {path.map((p,i)=><Point key={i} position={p} r={.19} color={i===2?clay:light}/>)}
    {view.id===34 && <Cube position={[.9,.66,-1.1]} size={[Math.min(2.3,a/32),.65,.12]} color={gold}/>}
    {view.id===2 && <Beam from={[-2,.41,.72]} to={[-2+Math.min(4,a*.7),.41,.72]} color={light}/>}
  </>;
}

function Frame({view,apply}: {view:TrialView;apply:Apply}) {
  const [a,b,c]=view.values;
  if (view.id===9 || view.id===43) {
    const [long,wide,high]=view.id===9?view.values:BOX_SIDES[a];
    const length=long*.54,depth=wide*.54,height=high*.36;
    return <>
      <Cube position={[0,.16,0]} size={[length,.19,depth]} color={log}/>
      {[-1,1].map(side=><group key={side}>
        <Cube position={[side*length/2,height/2+.19,0]} size={[.09,height,depth]} color={moss}/>
        <Cube position={[0,height/2+.19,side*depth/2]} size={[length,height,.09]} color={moss}/>
      </group>)}
      {view.id===9 ? Array.from({length:a*b*c},(_,i)=><Cube key={i} position={[(i%a-a/2+.5)*.52,.4+Math.floor(i/(a*b))*.46,(Math.floor(i/a)%b-b/2+.5)*.56]} size={[.46,.41,.5]} color={i%2?gold:'#d2905d'}/>)
      : <group position={[0,.3+(1-view.phase)*height,0]} rotation={[0,b?0:Math.PI/2,0]}><Cube position={[0,0,0]} size={[3.24,.67,1.08]} color={clay} pick={()=>apply(1,b?0:1)}/></group>}
    </>;
  }
  const bent=view.id===6?deflection(a,b,view.rope)*.045*view.phase:0;
  const braced=a===1||a===2&&view.rope>0;
  const topLeft:V=[-1.8+bent,2.4,0],topRight:V=[1.8+bent,2.4,0];
  return <>
    <Beam from={[-1.8,.05,0]} to={topLeft}/><Beam from={[1.8,.05,0]} to={topRight}/><Beam from={topLeft} to={topRight}/>
    <Beam from={[-1.8,.09,0]} to={[1.8,.09,0]}/>
    {view.id===6&&braced && <Beam from={[-1.8,.13,0]} to={topRight} color={gold}/>}
    {view.id===7 && <group rotation={[0,c?0:Math.PI/2,0]}>
      <Cube position={[-.49,2.62,0]} size={[a*.38,.065,b]} color={gold} tilt={.33}/><Cube position={[.49,2.62,0]} size={[a*.38,.065,b]} color={gold} tilt={-.33}/>
    </group>}
    {view.id===28 && <>
      <Cube position={[0,.64,0]} size={[1.65,.23,1.37]} color={b&&a?moss:clay}/>
      <Cube position={[0,.89,0]} size={[b?1.72:1.14,.14,1.48]} color={a===0?'#d69969':blue} pick={()=>apply(1,b?0:1)}/>
      {Array.from({length:Math.round(c)*7},(_,i)=><Point key={i} position={[(i%7-3)*.29,.25+(i*.39+view.phase*2)%2.6,Math.sin(i)*.63]} color={blue} r={.044}/>)}
    </>}
    {view.id===6 && <Cube position={[0,.06,.96]} size={[1.2,.18,.34]} color={a?moss:gold} pick={()=>apply(0,a?0:1)}/>}
  </>;
}

function Balance({ view,apply }: {view:TrialView;apply:Apply}) {
  const [a,b,c,d]=view.values;
  if(view.id===4||view.id===11) {
    const count=view.id===4?4:6;
    return <>
      <Cube position={[0,.17,0]} size={[4.6,.24,2.2]} color={log}/>
      {Array.from({length:count},(_,i)=>{
        const enabled=view.id===4?Boolean([a,b,c,d][i]):i<a+b;
        return <Cube key={i} position={[(i-(count-1)/2)*.63,enabled?.55:.28,0]} size={[.43,.56,.51]}
          color={enabled?(view.id===11&&i>=a?blue:gold):'#686d57'}
          pick={()=>apply(view.id===4?i:1,view.id===4?Number(![a,b,c,d][i]):Math.max(0,i+1-a))}/>;
      })}
    </>;
  }
  const imbalance=view.id===3?b*.6-a*.4:b-a;
  const tilt=view.id===19?(c??0)*Math.PI/180:Math.max(-.34,Math.min(.34,-imbalance*.18));
  return <>
    <Cube position={[0,.27,0]} size={[2.34,.2,1.6]}/><Cube position={[0,.62,0]} size={[.3,.61,.3]} color={moss}/>
    <group position={[0,1.02,0]} rotation={[0,0,tilt]}>
      <Cube position={[0,0,0]} size={[4.2,.17,.87]} color={gold}/>
      <Cube position={[view.id===3?-.96:-1.35,.24,0]} size={[.62,.3+Math.min(1,a*.1),.63]} color={moss}/>
      <Cube position={[view.id===3?1.44:1.3,.26,0]} size={[.79,.3+Math.min(1,b*.1),.5]} color={clay}/>
      <Beam from={[view.id===19?b*.21:0,1.14,0]} to={[0,.14,0]} color={light} width={.019}/>
    </group>
  </>;
}

function TerrainTest({ view,apply }: {view:TrialView;apply:Apply}) {
  const [a,b]=view.values;
  const colors=['#867153','#938369','#a59a70','#737e52','#4f7658'];
  return <>
    {Array.from({length:12},(_,i)=>{
      const x=i%4,z=Math.floor(i/4);
      const height=.12+(x*.16+z*.105+a*.057)%(a===0?.44:.88);
      const selected=view.id===8?a===z:a===x%3;
      return <group key={i}>
        <Cube position={[(x-1.5)*.95,height/2,(z-1)*.86]} size={[.91,height,.84]} color={colors[(x+z)%colors.length]}
          pick={()=>apply(0,Math.min(forestExperiment(view.id).controls[0].max,z))}/>
        {selected && <Cube position={[(x-1.5)*.95,height+.035,(z-1)*.86]} size={[.79,.082,.62]} color={blue}/>}
      </group>;
    })}
    {view.id===8 && <Cube position={[.48,.78,(a-1)*.86]} size={[.86,.54,.66]} color={gold}/>}
    {view.id!==8 && b!==0 && <Beam from={[-1.4,.3,1.44]} to={[1.4,.87,1.44]} color={gold} width={.042}/>}
  </>;
}

function Liquid({view}: {view:TrialView}) {
  const [a,b,c]=view.values;
  const samples=view.id===13||view.id===45?2:1;
  return <>
    {Array.from({length:samples},(_,i)=>{
      const level=view.id===12?a/1000:view.id===15?(a+40*view.phase)/300:view.id===27?.68:view.id===45?(i?c:b)/400:Math.min(1,.30+view.phase*.4);
      return <group key={i} position={[(i-(samples-1)/2)*1.9,0,0]}>
      <mesh position={[0,.89,0]} renderOrder={3}><cylinderGeometry args={[.69,.64,1.6,28,1,true]}/>
        <meshStandardMaterial color="#a5c6bb" transparent opacity={.33} depthWrite={false} side={2}/></mesh>
      <mesh position={[0,.16+level*.7,0]}><cylinderGeometry args={[.63,.6,Math.max(.05,level*1.35),28]}/>
        <meshStandardMaterial color={view.id===45?'#a75a87':blue} transparent opacity={view.id===45?Math.min(.92,.18+4*a/(i?c:b)):.75}/></mesh>
      {Array.from({length:5},(_,j)=><Cube key={j} position={[.34,.35+j*.25,.57]} size={[.16,.019,.023]} color={light}/>)}
      {view.id===13 && <Cube position={[0,1.73,0]} size={[1.13,.09,1.11]} color={a?moss:log}/>}
      {view.id===27 && <Cube position={[(b?0:.19),Math.max(.25,1.36-a*.00066),0]} size={[.66,.44,.67]} color={gold} tilt={b?0:.43}/>}
      {view.id===15 && <Cube position={[0,.45,0]} size={[.42,.49,.4]} color={clay}/>}
      {view.id===14 && <>
        <Cube position={[0,1.78,0]} size={[1.24,.08,1.23]} color={light}/>
        {a<17&&b>=4&&Array.from({length:Math.floor(Math.min(10,b)*view.phase)},(_,j)=><Point key={j} position={[(j%5-2)*.17,1.66,Math.sin(j)*.49]} r={.047} color={blue}/>)}
      </>}
      {view.id===13 && Array.from({length:!i||b?12:remainingParticles(a,Math.floor(c*view.phase))},(_,j)=><Point key={j} position={[Math.cos(j*2.4)*.46,.39+((j*.24+view.phase)% .84),Math.sin(j*2.4)*.4]} r={.048} color={b?'#a8738d':clay}/>)}
    </group>;
    })}
  </>;
}

function Cart({view}: {view:TrialView}) {
  const [a,b,c]=view.values;
  const comparison=view.id===44;
  const angle=view.id===16?a*Math.PI/180:view.id===17?(a?.24:.53):0;
  const carY=view.id===18?(c*(a+1)>=80?Math.min(1.8,b/(a+1)*.55)*view.phase:.12):.38;
  const carX=(view.phase-.5)*1.6;
  return <>
    {view.id===17 && <Cube position={[0,.31,0]} size={[5.2,.25,1.7]} color={log} tilt={angle}/>}
    {view.id===18 && <>
      <Beam from={[-1.4,0,0]} to={[-1.4,2.9,0]}/><Beam from={[1.5,0,0]} to={[1.5,2.9,0]}/><Beam from={[-1.4,2.9,0]} to={[1.5,2.9,0]}/>
      {[0,1].slice(0,a===1?2:1).map(i=><Beam key={i} from={[i*.36-.15,2.89,0]} to={[i*.38+carX,carY+.55,0]} color={gold} width={.03}/>)}
    </>}
    {[0,1].slice(0,comparison?2:1).map(i=><group key={i} position={[comparison?i*2-1:carX,carY,0]}>
      <Cube position={[0,0,0]} size={[1.41,.17,.77]} color={log}/>
      <Cube position={[i&&a?.05:.22,.31,.02]} size={[.83,b&&comparison?.69:.54,.68]} color={i&&a?moss:clay} tilt={comparison&&!a?.16:0}/>
      {[-.46,.46].map(x=><mesh key={x} position={[x,-.07,.49]} rotation={[Math.PI/2,0,0]}>
        <cylinderGeometry args={[view.id===20?a/70:.29,view.id===20?a/70:.29,.15,20]}/><meshStandardMaterial color="#41564e"/>
      </mesh>)}
      {view.id===16 && <>
        <Beam from={[.68,.13,.15]} to={[.68+Math.cos(angle)*b/28,.13+Math.sin(angle)*b/28,.15]} color={gold} width={.037}/>
        {!c && <Beam from={[.68,.105,.15]} to={[.68+Math.cos(angle)*b/28,.105,.15]} color={blue} width={.025}/>}
      </>}
    </group>)}
  </>;
}

function Leaves({ view,apply }: {view:TrialView;apply:Apply}) {
  const [a,,phase]=view.values;
  if(view.id===22) return <>
    {Array.from({length:a},(_,i)=><group key={i} position={[(i%2-.5)*1.6,0,(Math.floor(i/2)-.5)*1.5]}>
      <Cube position={[0,.1,0]} size={[1.45,.12,1.32]} color="#8c956b"/>
      {Array.from({length:[3,5,4,3][i]},(_,j)=><Point key={j} position={[Math.cos(j*2.4)*.48,.25+((j+2)%3)*.06,Math.sin(j*2.4)*.47]} color="#53875e" r={.17}/>)}
    </group>)}
  </>;
  return <>
    {Array.from({length:3},(_,i)=><group key={i} position={[(i-1)*1.74,0,0]} onClick={()=>apply(0,i)}>
      <Cube position={[0,.13,0]} size={[.82,.23,.83]} color={a===i?gold:log}/>
      <Beam from={[0,.22,0]} to={[0,1.48,0]} width={.045} color={moss}/>
      {view.id===23 ? <Point position={[0,1.48,0]} r={.23} color={i===phase-1?gold:clay}/>
        : Array.from({length:i===0?6:5},(_,j)=><mesh key={j} position={[Math.cos(j*2)*.25,.49+(i===0?Math.floor(j/2)*.28:j*.18),Math.sin(j*2)*.29]}
          rotation={[.42,j*1.26,.71]} scale={[.31,.07,.48]}><icosahedronGeometry args={[1,i===1?1:0]}/><meshStandardMaterial color={j%2?moss:'#54855b'} flatShading/></mesh>)}
    </group>)}
    {view.id===23 && <Point position={[(phase-2)*1.74,1.86,0]} r={.085} color={light}/>}
  </>;
}

function Plot({ view }: {view:TrialView}) {
  const [a,b]=view.values;
  const chart=view.id===26?WATER_HEIGHTS:[42,19,21].slice(0,a);
  return <>
    <Cube position={[0,1.18,-.3]} size={[4.8,2.4,.12]} color="#405b4c"/>
    {[0,1,2,3,4].map(i=><Cube key={i} position={[0,.31+i*.44,-.22]} size={[4.4,.012,.012]} color="#779186"/>)}
    {chart.map((value,i)=><Cube key={i} position={[-1.85+i*.73,.26+value*.016,-.065]} size={[.38,value*.032,.17]}
      color={view.id===26?(i+6===a||i+6===b?gold:blue):(value===b?gold:moss)}/>)}
  </>;
}

function LightTest({view,apply}: {view:TrialView;apply:Apply}) {
  const [a,b]=view.values;
  const angle=a*Math.PI/180;
  const scene=view.id===31;
  return <>
    <Cube position={[0,.23,0]} size={[4.6,.2,1.9]} color="#516c59"/>
    <group position={[0,1.0,0]} rotation={[0,scene?0:-(view.id===10?b*Math.PI/180:angle),scene?angle:0]}>
      <Cube position={[0,0,0]} size={[.19,1.45,1.53]} color={scene?'#8db0b3':a===1?'#4a577e':gold}/>
    </group>
    {scene ? <>
      <Beam from={[-2.7,.65,0]} to={[0,1,0]} color={gold} width={.026}/>
      <Beam from={[0,1,0]} to={[2.45*Math.cos(angle*2),1+2.45*Math.sin(angle*2),0]} color={light} width={.026}/>
      {b===1&&<Beam from={[-.7*Math.cos(angle),1-.7*Math.sin(angle),0]} to={[.74*Math.cos(angle),1+.74*Math.sin(angle),0]} color={blue} width={.019}/>}
      <Cube position={[2.1,2.65,.17]} size={[.44,.45,.12]} color={moss} tilt={.3}/>
    </> : <Point position={[-1.6,1.6,.15]} color={light} r={.17}/>}
    {view.id===10&&<Beam from={[-2.2*Math.cos(sunDirection(a)*Math.PI/180),1,-2.2*Math.sin(sunDirection(a)*Math.PI/180)]} to={[0,1,0]} width={.027} color={gold}/>}
    {!scene&&view.id===33&&<Cube position={[.35,1.08,.05]} size={[.45,.34,.08]} color={a===1?'#fff7df':b?'#b6b29d':clay} pick={()=>apply(0,(a+1)%3)}/>}
  </>;
}

function Signals({view,apply}: {view:TrialView;apply:Apply}) {
  const [a,b,c]=view.values;
  if(view.id===36) return <>
    <Cube position={[0,[8,5,9][a]*.11,0]} size={[.4,[8,5,9][a]*.22,1.58]} color={moss} pick={()=>apply(0,(a+1)%3)}/>
    {b===1&&<Beam from={[-2,.44,0]} to={[2,2.2,0]} width={.034} color={a===1?gold:clay}/>}
    <Beam from={[2,.15,0]} to={[2,2.2,0]} width={.057} color={log}/>
    <Point position={[-2,.44,0]} color={blue}/>
  </>;
  const circuit=forestExperiment(view.id).visual==='circuit';
  const lit=view.id===35?[!b,Boolean(a||!b)]:circuit?[true,true]:[Boolean(a),Boolean(b),Boolean(c),Boolean(view.values[3])];
  return <>
    <Cube position={[0,.19,0]} size={[4.2,.28,2.25]} color="#4a6455"/>
    <Cube position={[-1.6,.51,0]} size={[.44,.4,.64]} color={clay}/>
    {lit.slice(0,circuit ? lit.length : forestExperiment(view.id).controls.length).map((active,i)=>{
      const x=i*.72-1.1;
      return <group key={i} position={[x,.4,0]} onClick={()=>apply(i,active?0:1)}>
        <Beam from={[-1.58-x,0,.52]} to={[0,0,.52]} color={log} width={.031}/>
        <Beam from={[0,0,.52]} to={[0,.13,0]} color={log} width={.031}/>
        <Cube position={[0,.015,0]} size={[.37,.21,.41]} color={active?moss:'#6a7773'}/>
        <Point position={[0,.24,0]} r={.119} color={active?light:'#54716c'}/>
      </group>;
    })}
  </>;
}

function Evidence({view}: {view:TrialView}) {
  const [a,b]=view.values;
  return <>
    <Cube position={[0,.16,0]} size={[4,.18,2.15]} color={log}/>
    {[-1,1].map((side,i)=><group key={side} position={[side*.89,.35,0]} rotation={[0,side*.11,0]}>
      <Cube position={[0,0,0]} size={[1.55,.055,1.73]} color={i&&b?'#fff0ca':light}/>
      {Array.from({length:4},(_,row)=><Cube key={row} position={[-.18,.041,(row-1)*.23]} size={[.91-(row===3?.31:0),.014,.027]} color={row===0?clay:log}/>)}
      <Point position={[.41,.055,.55]} r={.1} color={a===0?clay:a===1?moss:blue}/>
    </group>)}
  </>;
}

export function ExperimentStage({view,apply}: {view:TrialView;apply:Apply}) {
  const mode=forestExperiment(view.id).visual;
  return <group>
    <Cube position={[0,-.25,0]} size={[11,.34,6.5]} color="#4e6a59"/>
    {mode==='throw' && <Trajectory view={view}/>}
    {mode==='map' && <MapBoard view={view} apply={apply}/>}
    {mode==='frame' && <Frame view={view} apply={apply}/>}
    {mode==='balance' && <Balance view={view} apply={apply}/>}
    {mode==='ground' && <TerrainTest view={view} apply={apply}/>}
    {mode==='liquid' && <Liquid view={view}/>}
    {mode==='cart' && <Cart view={view}/>}
    {mode==='leaves' && <Leaves view={view} apply={apply}/>}
    {mode==='chart' && <Plot view={view}/>}
    {mode==='light' && <LightTest view={view} apply={apply}/>}
    {(mode==='signal'||mode==='circuit') && <Signals view={view} apply={apply}/>}
    {mode==='notebook' && <Evidence view={view}/>}
  </group>;
}
