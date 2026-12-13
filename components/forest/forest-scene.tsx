'use client';

import { useEffect,useRef,useState,type RefObject } from 'react';
import { Canvas,useFrame } from '@react-three/fiber';
import { Group,MathUtils,Vector3 } from 'three';
import { activityPoint,canWalkForest,dayInfo,heightAt,storiesFor,type ForestPoint } from '@/lib/forest/world';
import type { ForestProgress } from '@/lib/forest/progress';
import { ForestTerrain,Landmarks,Marker,riverCenter,Trees } from './world-art';
import { Avatar } from './character-art';
import { currentCharacter } from '@/lib/forest/characters';
import { PracticalStage } from './practical-stage';
import { fieldTools } from '@/lib/forest/practical';
import { activityGuides,type FieldEvent } from '@/lib/forest/field-activity';
import { FieldExperiments } from './field-experiments';

export type ForestInput={
  keys:Set<string>; stick:[number,number]; yaw:number; pitch:number;
};
export type SceneTrial={ id:number; values:number[]; started:number; reset?:number };
export type SceneSettings={ light:boolean; reduced:boolean; locked:boolean; top:boolean };
type Props={
  state:ForestProgress; preview:boolean; active:boolean; settings:SceneSettings; input:RefObject<ForestInput>;
  trial:SceneTrial|null; onStation:(id:number)=>void; onNearby:(id:number|null)=>void;
  onPosition:(point:ForestPoint)=>void; onControl:(index:number,value:number)=>void; onUnavailable:()=>void;
  workbenchLocked:boolean;onReadout:(text:string)=>void;onEvidence:(event:FieldEvent)=>void;
};

const styles={
  morning:{sky:'#a8bdad',fog:'#a8bdad',sun:'#f8d49b',ambient:'#dfebd3',intensity:2.65},
  rain:{sky:'#718e91',fog:'#718e91',sun:'#b7c9ce',ambient:'#d4e5df',intensity:1.6},
  sunrise:{sky:'#d0be96',fog:'#c8b896',sun:'#ffcf83',ambient:'#f6ebcf',intensity:3.1},
};

function CameraAndPlayer({ state,settings,input,active,preview,trial,onStation,onNearby,onPosition }:Props) {
  const character=useRef<Group>(null),ranger=useRef<Group>(null);
  const speed=useRef(0),still=useRef(0);
  const current=useRef<ForestPoint>(state.position);
  const fromState=useRef(state.position),found=useRef<number|null>(null),sent=useRef<ForestPoint>(state.position);
  const [near,setNear]=useState<number|null>(null);
  const cameraAt=useRef(new Vector3()),lookAt=useRef(new Vector3()),goal=useRef(new Vector3());
  const day=dayInfo(state.day);
  const stories=storiesFor(state.day);
  const watch=useRef(state.day);
  useFrame(({camera,clock},delta)=>{
    const { keys,stick,yaw,pitch }=input.current;
    if (watch.current!==state.day) {
      current.current=state.position;
      fromState.current=state.position;
      sent.current=state.position;
      watch.current=state.day;
    } else if (fromState.current!==state.position && Math.hypot(current.current[0]-state.position[0],current.current[1]-state.position[1])>1.55) {
      current.current=state.position;
      sent.current=state.position;
      fromState.current=state.position;
    } else fromState.current=state.position;
    let [x,z]=current.current;
    const dt=Math.min(.04,delta);
    const side=(keys.has('d')||keys.has('arrowright')?1:0) -(keys.has('a')||keys.has('arrowleft')?1:0)+stick[0];
    const forward=(keys.has('w')||keys.has('arrowup')?1:0) -(keys.has('s')||keys.has('arrowdown')?1:0)-stick[1];
    const magnitude=Math.hypot(side,forward);
    if (active&&!trial&&!preview&&magnitude>.02) {
      const velocity=(keys.has('shift')?8.4:5.45)*(.76+state.gear.stamina*.0024);
      const motionX=(Math.cos(yaw)*side+Math.sin(yaw)*forward)/Math.max(1,magnitude);
      const motionZ=(Math.sin(yaw)*side-Math.cos(yaw)*forward)/Math.max(1,magnitude);
      const nx=MathUtils.clamp(x+motionX*velocity*dt,-64,63),nz=MathUtils.clamp(z+motionZ*velocity*dt,-58,riverCenter(nx)-(state.day===6?4.6:3));
      if (canWalkForest(state.day,nx,nz)) { x=nx;z=nz; }
      current.current=[x,z];
      if(character.current) {
        const target=Math.atan2(-motionX,-motionZ),angle=character.current.rotation.y;
        character.current.rotation.y=angle+Math.atan2(Math.sin(target-angle),Math.cos(target-angle))*Math.min(1,12*dt);
      }
      speed.current=keys.has('shift')?1.23:1;
      still.current=0;
    } else {
      speed.current=0;
      still.current+=dt;
    }
    if (!preview&&active&&!trial) {
      const distance=Math.hypot(x-sent.current[0],z-sent.current[1]);
      if (distance>5 || (distance>.64&&still.current>.32)) {
        sent.current=[x,z];
        onPosition([Math.round(x*100)/100,Math.round(z*100)/100]);
      }
    }
    const y=heightAt(x,z);
    if(character.current) character.current.position.set(x,y+.045,z);
    if(ranger.current) {
      const [rx,rz]=activityPoint(10,50);
      ranger.current.position.set(rx+.8,heightAt(rx+.8,rz)+.06,rz);
      ranger.current.rotation.set(0,Math.atan2(rx+.8-x,rz-z),0);
    }
    if (!trial&&active) {
      let nearby:number|null=null,nearest=3.05;
      for(const story of stories) {
        const [sx,sz]=activityPoint(state.day,story.id);
        const d=Math.hypot(sx-x,sz-z);
        if(d<nearest){nearby=story.id;nearest=d;}
      }
      if (found.current!==nearby) {
        found.current=nearby;
        setNear(nearby);
        onNearby(nearby);
      }
    }
    const sprint=keys.has('shift')&&speed.current>1;
    if (trial) {
      const upright=[6,12,31].includes(trial.id);
      if(upright) cameraAt.current.set(settings.top?0:1.5,settings.top?1.9:2.95,6.6);
      else if(settings.top) cameraAt.current.set(0,7.7,.85);
      else cameraAt.current.set(4.4,3.9,6.45);
      goal.current.set(0,upright?1:.65,0);
    } else {
      const intro=preview&&!settings.reduced?Math.sin(clock.elapsedTime*.26)*.10:0;
      const angle=preview?(state.day===7?2.35:-.73)+intro:yaw;
      const distance=preview?14:sprint?8.5:6.6;
      const cx=x-Math.sin(angle)*distance+(preview?-2.6:.64),cz=z+Math.cos(angle)*distance;
      cameraAt.current.set(cx,Math.max(y+(preview?7.3:3.3)+pitch*3,heightAt(cx,cz)+1.75),cz);
      if(preview&&character.current) character.current.rotation.y=Math.atan2(x-cx,z-cz);
      if(preview&&state.day===7) goal.current.set(38,y+1.85,-15);
      else if(preview) goal.current.set(x-1.8,y+1.85,z-6);
      else goal.current.set(x+Math.sin(angle)*2.0,y+1.38+pitch,z-Math.cos(angle)*2.0);
    }
    const efficiency=settings.reduced?1:1-Math.exp(-delta*(trial?8:7));
    if (camera.position.lengthSq()<1 || camera.position.x===0&&camera.position.z===13) {
      camera.position.copy(cameraAt.current);lookAt.current.copy(goal.current);
    }
    camera.position.lerp(cameraAt.current,efficiency);
    lookAt.current.lerp(goal.current,efficiency);
    camera.lookAt(lookAt.current);
  });
  return <group visible={!trial}>
    <ForestTerrain day={state.day}/>
    <Trees light={settings.light}/>
    <Landmarks day={state.day} braced={Boolean(state.flags.braced)}/>
    <Avatar object={character} moving={speed} skin={state.skin} variant={currentCharacter(state)} reduced={settings.reduced} wet={state.gear.dry<65}/>
    {day.number===10 && <Avatar object={ranger} moving={still} skin={2} variant="linh" reduced={settings.reduced} ranger/>}
    {stories.map(item=><Marker key={item.id} point={activityPoint(state.day,item.id)} id={item.id} required={item.required}
      complete={Boolean(state.notes[item.id])} highlighted={near===item.id} onClick={()=>onStation(item.id)}/>)}
  </group>;
}

function ContextLoss({onUnavailable}: {onUnavailable:()=>void}) {
  useEffect(()=>{
    const canvas=document.querySelector('.forest-three canvas');
    if (!canvas) return;
    function lose(event:Event){event.preventDefault();onUnavailable();}
    canvas.addEventListener('webglcontextlost',lose);
    return ()=>canvas.removeEventListener('webglcontextlost',lose);
  },[onUnavailable]);
  return null;
}

export default function ForestScene(props:Props) {
  const { state,settings,trial,onControl,onUnavailable,workbenchLocked,onReadout,onEvidence }=props;
  const tone=state.day===6?styles.rain:state.day===7||state.day===10?styles.sunrise:styles.morning;
  return <div className="forest-three" aria-hidden="true">
    <Canvas camera={{position:[0,4,13],fov:54,near:.1,far:175}} dpr={settings.light?1:[1,1.35]}
      shadows={!settings.light&&!trial} gl={{antialias:!settings.light,powerPreference:settings.light?'low-power':'high-performance'}}
      fallback={<div className="forest-render-failure">Trình duyệt đang mở cảnh bằng bản đồ 2D.</div>}>
      <color attach="background" args={[trial?'#486459':tone.sky]}/>
      {!trial && <fog attach="fog" args={[tone.fog,state.day===6?12:21,state.day===6?49:81]}/>}
      <hemisphereLight args={[tone.ambient,'#3c5343',2.0]}/>
      <directionalLight position={[-15,19,-4]} intensity={tone.intensity} color={tone.sun}
        castShadow={!settings.light&&!trial} shadow-mapSize={[1024,1024]}
        shadow-camera-left={-50} shadow-camera-right={50} shadow-camera-top={57} shadow-camera-bottom={-54} shadow-bias={-.00014}/>
      <CameraAndPlayer {...props}/>
      {trial && (fieldTools[trial.id]
        ? <PracticalStage key={trial.id+'-'+(trial.reset??0)} id={trial.id} values={trial.values} locked={workbenchLocked}
          apply={onControl} report={onReadout}/>
        : activityGuides[trial.id]&&<FieldExperiments key={trial.id+'-'+(trial.reset??0)} id={trial.id}
          locked={workbenchLocked} respond={onEvidence}/>)}
      <ContextLoss onUnavailable={onUnavailable}/>
    </Canvas>
  </div>;
}
