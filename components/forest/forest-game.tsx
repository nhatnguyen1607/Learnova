'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Component,useCallback,useEffect,useRef,useState,type PointerEvent,type ReactNode } from 'react';
import { Mark } from '@/components/visuals';
import { canRender3d } from '@/lib/webgl';
import type { Outcome } from '@/lib/forest/experiments';
import { campaignControls,campaignEffect,campaignLabel,campaignReadout,measureCampaign } from '@/lib/forest/campaign';
import { fieldSources } from '@/lib/forest/field';
import { fieldTools } from '@/lib/forest/practical';
import { activityGuides,type FieldEvent } from '@/lib/forest/field-activity';
import { CHARACTERS,currentCharacter,type CharacterId } from '@/lib/forest/characters';
import { advanceForest,completeActivity,completedDay,drinkSealedWater,forestAwards,replayForestDay,
  type ForestNote,type ForestProgress,type ForestRun,type ForestSave,type Gear } from '@/lib/forest/progress';
import { activityPoint,dayInfo,forestStories,journalStory,storiesFor,type ForestPoint } from '@/lib/forest/world';
import { chapterNumber,FieldControl,FieldObservation,ForestDrawer,ForestIcon,ForestMap,forestTime,TrialDiagram } from './forest-ui';
import type { ForestInput,SceneSettings,SceneTrial } from './forest-scene';
import { useForestSave } from './use-forest-save';
import { CharacterCards } from './character-cards';

const Scene = dynamic(()=>import('./forest-scene'),{ssr:false,loading:()=> <div className="forest-loading" role="status">Đang mở khu rừng…</div> });
const gearItems=[
  ['water','drop','Chai niêm phong'],['dry','cloth','Độ khô'],['battery','power','Pin'],
  ['rope','rope','Dây'],['cloth','cloth','Vải'],['parts','parts','Vật liệu'],
] as const;
const setup={light:false,reduced:false,locked:false,top:false,sound:false,toad:true};
type Settings=typeof setup;
type Panel='map'|'journal'|'settings'|'help'|null;
type Attempt={ values:number[]; result:Outcome };
type Trial=SceneTrial & { first?:Attempt; last?:Attempt };
const movementKeys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift']);

class RenderBoundary extends Component<{onFailure:()=>void;children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed?null:this.props.children;}
}

function useAmbience(enabled:boolean,wet:boolean) {
  useEffect(()=>{
    if(!enabled||typeof AudioContext==='undefined') return;
    const audio=new AudioContext();
    const data=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const samples=data.getChannelData(0);
    let previous=0;
    for(let i=0;i<samples.length;i++){
      previous=previous*.87+(Math.random()*2-1)*.13;
      samples[i]=previous*.48;
    }
    const noise=audio.createBufferSource();noise.buffer=data;noise.loop=true;
    const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=wet?1180:460;
    const volume=audio.createGain();volume.gain.value=wet?.105:.063;
    noise.connect(filter).connect(volume).connect(audio.destination);
    noise.start();
    void audio.resume().catch(()=>{});
    return ()=>{noise.stop();void audio.close().catch(()=>{});};
  },[enabled,wet]);
}

export function ForestGame({owner,initial,cloudReady}: {owner:string;initial:ForestSave|null;cloudReady:boolean}) {
  const save=useForestSave(owner,initial,cloudReady);
  const [playing,setPlaying]=useState(false);
  const [panel,setPanel]=useState<Panel>(null);
  const [trial,setTrial]=useState<Trial|null>(null);
  const [nearby,setNearby]=useState<number|null>(null);
  const [outro,setOutro]=useState(false);
  const [arrivalView,setArrivalView]=useState(false);
  const [fullscreen,setFullscreen]=useState(false);
  const [render,setRender]=useState<'loading'|'3d'|'2d'>('loading');
  const [settings,setSettings]=useState<Settings>(setup);
  const [systemReduced,setSystemReduced]=useState(false);
  const [toast,setToast]=useState('');
  const [hint,setHint]=useState(0);
  const [readout,setReadout]=useState('');
  const [journal,setJournal]=useState<number|null>(null);
  const [busyTrial,setBusyTrial]=useState(false);
  const shell=useRef<HTMLElement>(null);
  const input=useRef<ForestInput>({keys:new Set(),stick:[0,0],yaw:.18,pitch:0});
  const drag=useRef<{id:number;x:number;y:number;move:boolean}|null>(null);
  const stick=useRef<{id:number;x:number;y:number}|null>(null);
  const justDragged=useRef(0);
  const attemptTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const replay=save.progress.replay;
  const state=replay??save.progress;
  const character=currentCharacter(state);
  const name=CHARACTERS[character].name;
  const day=dayInfo(state.day);
  const stages=storiesFor(state.day);
  const task=trial?forestStories[trial.id-1]:null;
  const controls=task?campaignControls(task.task):null;
  const active=playing&&!panel&&!trial&&!outro&&!arrivalView&&!state.finished;
  const canAdvance=completedDay(state);
  const reduce=settings.reduced||systemReduced;
  const sceneSettings:SceneSettings={light:settings.light,reduced:reduce,locked:settings.locked,top:settings.top};
  const done=Object.keys(state.notes).length;

  function mutate(change:(previous:ForestProgress)=>ForestProgress) {
    save.setProgress(previous=>previous.replay?{...previous,replay:change(previous.replay)}:change(previous));
  }
  function customize(preference:{character:CharacterId}|{skin:number}) {
    save.setProgress(previous=>({...previous,...preference,
      ...(previous.replay&&{replay:{...previous.replay,...preference}})}));
  }
  function setReplay(value:ForestRun|undefined) {
    save.setProgress(previous=>({...previous,replay:value}));
  }

  useEffect(()=>{
    setRender(canRender3d()?'3d':'2d');
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion=()=>setSystemReduced(media.matches);
    onMotion();media.addEventListener('change',onMotion);
    try {
      const stored=JSON.parse(localStorage.getItem('learnova-forest-settings')??'null');
      if(stored) setSettings({...setup,...Object.fromEntries(Object.entries(stored).filter(([key,value])=>Object.hasOwn(setup,key)&&typeof value==='boolean'))});
      else if(matchMedia('(max-width: 740px)').matches) setSettings({...setup,light:true});
    } catch { /* a fresh game still runs when settings storage is unavailable */ }
    function onFullscreen(){setFullscreen(document.fullscreenElement===shell.current);}
    document.addEventListener('fullscreenchange',onFullscreen);
    return ()=>{media.removeEventListener('change',onMotion);document.removeEventListener('fullscreenchange',onFullscreen);};
  },[]);
  useEffect(()=>{
    if(!toast) return;
    const timeout=setTimeout(()=>setToast(''),4200);
    return ()=>clearTimeout(timeout);
  },[toast]);
  useEffect(()=>()=>{if(attemptTimer.current) clearTimeout(attemptTimer.current);},[]);
  useEffect(()=>{
    if(!arrivalView) return;
    const timer=setTimeout(()=>setArrivalView(false),2600);
    return ()=>clearTimeout(timer);
  },[arrivalView]);
  useAmbience(playing&&settings.sound&&render!=='loading',state.day===6);

  function setting(key:keyof Settings,value:boolean){
    const next={...settings,[key]:value};setSettings(next);
    try {localStorage.setItem('learnova-forest-settings',JSON.stringify(next));} catch { /* defaults are available next visit */ }
  }
  const unavailable=useCallback(()=>setRender('2d'),[]);
  const storePosition=useCallback((position:ForestPoint)=>{
    const change=(previous:ForestProgress)=>previous.finished?previous:{...previous,position};
    save.setProgress(previous=>previous.replay?{...previous,replay:change(previous.replay)}:change(previous));
  },[save.setProgress]);

  function closeTrial(){
    if(attemptTimer.current) clearTimeout(attemptTimer.current);
    setBusyTrial(false);setTrial(null);setHint(0);input.current.keys.clear();
  }
  function openTask(id:number){
    if(!active && !panel || justDragged.current>performance.now()-280) return;
    const item=forestStories[id-1];
    if(item?.day!==state.day || state.finished) return;
    if(!panel && render==='3d' && nearby!==id) {
      setToast('Đi tới thùng mốc '+chapterNumber(id)+' để thao tác. Bản đồ có thể đưa bạn tới mốc.');
      return;
    }
    const fields=campaignControls(item.task);
    const note=state.notes[id]?.rules===4?state.notes[id]:undefined;
    setReadout('');
    setPanel(null);setHint(0);setBusyTrial(false);
    input.current.keys.clear();input.current.stick=[0,0];
    setTrial({id,values:note?.after.length===fields.length?[...note.after]:fields.map(field=>field.initial),started:0});
  }
  function goTo(id:number){
    const [x,z]=activityPoint(state.day,id);
    storePosition([x,z+2.35]);setPanel(null);setNearby(id);setToast('Đã tới mốc '+chapterNumber(id)+'.');
  }
  function toggleFullscreen(){
    if(document.fullscreenElement===shell.current) void document.exitFullscreen().catch(()=>setToast('Trình duyệt chưa thoát được toàn màn hình.'));
    else if(shell.current?.requestFullscreen) void shell.current.requestFullscreen().catch(()=>setToast('Trình duyệt đang dùng chế độ vừa khung.'));
    else setToast('Trình duyệt đang dùng chế độ vừa khung.');
  }

  useEffect(()=>{
    const reset=()=>{input.current.keys.clear();input.current.stick=[0,0];};
    function onDown(event:KeyboardEvent) {
      const key=event.key.toLowerCase();
      if (key==='escape'&&!panel&&trial&&!document.fullscreenElement) {closeTrial();return;}
      if (event.altKey||event.ctrlKey||event.metaKey||!active) return;
      if (event.target instanceof HTMLElement && event.target.closest('input,select,textarea,[contenteditable=true]')) return;
      if (movementKeys.has(key)) {event.preventDefault();input.current.keys.add(key);}
      if(key==='e'&&nearby&& !event.repeat) openTask(nearby);
      if(key==='m'&&!event.repeat) setPanel('map');
      if(key==='j'&&!event.repeat) setPanel('journal');
      if(key==='q'&&!settings.locked) input.current.yaw-=.2;
      if(key==='r'&&!settings.locked) input.current.yaw+=.2;
    }
    function onUp(event:KeyboardEvent){input.current.keys.delete(event.key.toLowerCase());}
    if(!active) reset();
    window.addEventListener('keydown',onDown);window.addEventListener('keyup',onUp);window.addEventListener('blur',reset);
    return ()=>{window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',reset);};
  },[active,nearby,panel,Boolean(trial),settings.locked,render,state.day]);

  function sceneDown(event:PointerEvent<HTMLDivElement>){
    if(!active||settings.locked||event.button!==0) return;
    drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,move:false};
  }
  function sceneMove(event:PointerEvent<HTMLDivElement>){
    const current=drag.current;
    if(!current||current.id!==event.pointerId||!active) return;
    const x=event.clientX-current.x,y=event.clientY-current.y;
    if(!current.move && Math.abs(x)+Math.abs(y)<4) return;
    if(!current.move) event.currentTarget.setPointerCapture(event.pointerId);
    drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,move:true};
    input.current.yaw-=x*.008;
    input.current.pitch=Math.max(-.46,Math.min(.62,input.current.pitch+y*.004));
  }
  function sceneRelease(){
    if(drag.current?.move) justDragged.current=performance.now();
    drag.current=null;
  }
  function stickStart(event:PointerEvent<HTMLButtonElement>){
    if(!active||render==='2d') return;
    const rect=event.currentTarget.getBoundingClientRect();
    stick.current={id:event.pointerId,x:rect.left+rect.width/2,y:rect.top+rect.height/2};
    event.currentTarget.setPointerCapture(event.pointerId);
    stickMove(event);
  }
  function stickMove(event:PointerEvent<HTMLButtonElement>){
    const origin=stick.current;
    if(!origin||origin.id!==event.pointerId) return;
    const dx=event.clientX-origin.x,dy=event.clientY-origin.y;
    const length=Math.max(28,Math.hypot(dx,dy));
    input.current.stick=[dx/length,dy/length];
    event.currentTarget.style.setProperty('--stick-x',dx/length*19+'px');
    event.currentTarget.style.setProperty('--stick-y',dy/length*19+'px');
  }
  function stickRelease(event:PointerEvent<HTMLButtonElement>){
    stick.current=null;input.current.stick=[0,0];
    event.currentTarget.style.setProperty('--stick-x','0px');event.currentTarget.style.setProperty('--stick-y','0px');
  }
  function modify(index:number,value:number){
    if(busyTrial||!trial||!controls) return;
    const control=controls[index];
    if(!control||!Number.isFinite(value)) return;
    const snapped=control.min+Math.round((value-control.min)/control.step)*control.step;
    const next=Math.max(control.min,Math.min(control.max,snapped));
    setTrial(previous=>previous?{...previous,started:0,values:previous.values.map((old,key)=>key===index?next:old)}:previous);
  }
  function captureEvidence(event:FieldEvent){
    if(!task||!controls||busyTrial) return;
    setReadout(event.reading);
    setTrial(previous=>{
      if(!previous||previous.id!==task.id) return previous;
      const values=previous.values.map((value,index)=>event.fields?.[index]??value);
      const observation={values:[...previous.values],result:{ok:false,reading:event.reading,feedback:''}};
      if(!event.verify) return {...previous,started:0,first:previous.first??observation,last:undefined};
      const outcome=measureCampaign(task,values);
      const result={...outcome,reading:event.reading};
      const initial=controls.map(field=>field.initial);
      const baseline={values:initial,result:measureCampaign(task,initial)};
      return {...previous,started:0,values,first:previous.first??baseline,last:{values,result}};
    });
  }
  function runTrial(){
    if(!trial||busyTrial||!task||!controls) return;
    const defaults=controls.map(field=>field.initial);
    const baseline={values:defaults,result:measureCampaign(task,defaults)};
    const current:Attempt={values:[...trial.values],result:measureCampaign(task,trial.values)};
    const started=performance.now();
    setBusyTrial(true);
    setTrial({...trial,started});
    attemptTimer.current=setTimeout(()=>{
      setTrial(previous=>previous?.id===trial.id?{...previous,first:trial.first??trial.last??baseline,last:current}:previous);
      setBusyTrial(false);
    },reduce?20:render==='2d'?500:1450);
  }
  function recordTrial(alternative?:'rope'|'meeting'){
    if(!task||!controls||!trial||busyTrial) return;
    const {id,first,last}=trial;
    const useRope=alternative==='rope',backup=alternative==='meeting';
    if(useRope) {
      if(id!==1||state.gear.rope<1||state.notes[id]) return;
    } else if(backup) {
      if(id!==48||!last||last.values[0]<=15*60+45||last.values[0]!==trial.values[0]||state.notes[id]) return;
    } else if(!last?.result.ok||trial.values.some((value,i)=>value!==last.values[i])) return;
    const defaults=controls.map(field=>field.initial);
    const after=useRope?defaults:trial.values;
    const reading=useRope?'Đã hạ ba lô bằng dây dự trữ.'
      :backup?'Đã báo trạm và chuyển sang điểm hẹn phụ.'
        :task.explanation;
    const note:ForestNote={
      rules:4,
      ...(alternative&&{alternative}),
      before:first?.values??defaults,after,
      firstReading:first?.result.reading??'Chưa kiểm chứng.',reading,
      tried:!useRope&&!!first&&after.some((value,i)=>value!==first.values[i]),
      designed:/Công nghệ|Tin học/i.test(task.subject)||[25,28,44].includes(id),
      navigated:/Địa lí/i.test(task.subject)||[5,41,47,48].includes(id),
    };
    if(!state.notes[id]) {
      const effect=campaignEffect(id);
      mutate(previous=>completeActivity(previous,id,note,useRope
        ? {...effect,gear:{...effect.gear,rope:-1},flags:{...effect.flags,spentRope:true}}
        : backup?{...effect,minutes:35,flags:{...effect.flags,missedMeeting:true}}:effect));
      setToast('Đã ghi vào sổ tay. '+(task?.required?'Mốc chính hoàn tất.':'Mốc khám phá hoàn tất.'));
    }
    closeTrial();
  }
  function nextDay(){
    if(!canAdvance) return;
    if(replay){
      setReplay(undefined);setOutro(false);setPlaying(true);setPanel(null);return;
    }
    mutate(advanceForest);setOutro(false);setNearby(null);input.current.yaw=.18;input.current.pitch=0;
    if(state.day===6&&!reduce) setArrivalView(true);
  }
  function begin(){
    setPlaying(true);
    requestAnimationFrame(()=>shell.current?.focus({preventScroll:true}));
  }
  function replayDay(index:number){
    const alternate=replayForestDay(save.progress,index);
    if(!alternate) return;
    setReplay(alternate);setNearby(null);setPlaying(true);input.current.yaw=.18;setOutro(false);setPanel(null);
  }
  function drink(){
    if(!state.gear.water) {setToast('Đồ tiếp tế chỉ dùng chai niêm phong.');return;}
    mutate(drinkSealedWater);setToast('Đã dùng một chai tiếp tế niêm phong.');
  }

  const journalIds=Object.keys(state.notes).map(Number).sort((a,b)=>a-b);
  const selectedNote=journal??journalIds.at(-1);
  const entry=selectedNote?state.notes[selectedNote]:null;
  const selectedStory=selectedNote?journalStory(selectedNote,entry?.rules):null;
  const last=trial?.last;
  const matchesLast=last&&trial?.values.every((value,i)=>value===last.values[i]);
  const tool=task&&render==='3d'?(fieldTools[task.id]??activityGuides[task.id]):undefined;
  const automatic=Boolean(task&&render==='3d'&&activityGuides[task.id]);
  const fieldEntry=(index:number)=>{
    if(!task||!trial) return null;
    const field=task.task.fields[index];
    return <FieldControl key={field.label+'-'+(trial.reset??0)}
      field={field} index={index} value={trial.values[index]} apply={modify}/>;
  };
  const syncText=save.conflict?'Có hai bản tiến độ':save.status==='saving'?'Đang đồng bộ':save.status==='cloud'?(save.pending?'Chờ đồng bộ':done?'Tiến độ đã lưu':'Lưu trên tài khoản'):
    save.status==='signed-out'?'Phiên đăng nhập hết hạn':save.status==='blocked'?'Chưa lưu được':save.status==='device'?'Đã lưu trên máy':'Lưu trên máy · Chờ máy chủ';
  const selectedDayCount=stages.filter(story=>story.required&&state.notes[story.id]).length;
  const forestStage=state.finished?'finished':playing?'playing':'preview';

  return <main id="noi-dung" ref={shell} tabIndex={-1} className="forest-game" data-mode={forestStage} data-trial={Boolean(trial)} data-workbench={Boolean(tool)} data-reduced={reduce}>
    <div className="forest-scene" onPointerDown={sceneDown} onPointerMove={sceneMove} onPointerUp={sceneRelease} onPointerCancel={sceneRelease}>
      {render==='loading'&&<div className="forest-loading" role="status">Đang mở khu rừng…</div>}
      {render==='3d'&&<RenderBoundary onFailure={unavailable}><Scene state={state} active={active} preview={!playing||arrivalView} settings={sceneSettings}
        input={input} trial={trial} onStation={openTask} onNearby={setNearby} onPosition={storePosition} onControl={modify} onUnavailable={unavailable}
        workbenchLocked={busyTrial||Boolean(panel)} onReadout={setReadout} onEvidence={captureEvidence}/></RenderBoundary>}
      {tool&&<output className="forest-scene-readout" aria-live="polite">{readout}</output>}
      {render==='2d'&&<div className="forest-fallback">
        {trial&&task
          ? <div className="forest-mission-board">
            <strong><ForestIcon name="book"/>{task.topic}</strong>
            {[1,31].includes(task.id)
              ? <FieldObservation id={task.id} values={trial.values} choose={modify}/>
              : <ol>{campaignReadout(task.task,trial.values).map((value,i)=><li key={i}>{value}</li>)}</ol>}
          </div>
          : <ForestMap state={state} showStations={playing} pick={playing?openTask:undefined}/>}
      </div>}
    </div>
    <div className="forest-vignette" aria-hidden="true"/>
    <header className="forest-bar">
      <Link className="forest-back" href="/home" prefetch={false}><ForestIcon name="back"/><span>Về phòng học</span></Link>
      <div className="forest-actions">
        <button type="button" className="forest-square" title="Hướng dẫn" aria-label="Hướng dẫn" onClick={()=>setPanel('help')}><ForestIcon name="info"/></button>
        <button type="button" className="forest-square" title="Tùy chọn" aria-label="Tùy chọn" onClick={()=>setPanel('settings')}><ForestIcon name="settings"/></button>
        <button type="button" className="forest-square" title={fullscreen?'Thoát toàn màn hình':'Toàn màn hình'} aria-label={fullscreen?'Thoát toàn màn hình':'Toàn màn hình'}
          aria-pressed={fullscreen} onClick={toggleFullscreen}><ForestIcon name="full"/></button>
      </div>
    </header>

    {!playing && <section className="forest-intro" aria-labelledby="forest-title">
      <div className="forest-brand"><Mark/>Learnova</div>
      <h1 id="forest-title">10 ngày<br/>trong rừng<span>.</span></h1>
      <p>Sau cơn mưa, đường về trạm biến mất. Tìm đường tới điểm hẹn mái đỏ.</p>
      <CharacterCards value={character} skin={state.skin} disabled={!save.ready} change={id=>customize({character:id})}/>
      <button type="button" className="forest-primary" disabled={!save.ready} onClick={begin}>
        {!save.ready?'Đang tải tiến độ…':replay?'Tiếp tục chơi lại · Ngày '+state.day:state.finished?'Xem lại hành trình':done?'Tiếp tục · Ngày '+state.day:'Bắt đầu hành trình'}<ForestIcon name="arrow"/>
      </button>
      <div className="forest-intro-meta"><span><ForestIcon name="compass"/>{done?day.zoneLabel:'10 ngày · 6 khu rừng'}</span><span><ForestIcon name="cloud"/>{syncText}</span></div>
      {save.conflict&&<div className="forest-conflict"><p>Tiến độ trên thiết bị khác đã thay đổi.</p><button type="button" onClick={()=>save.resolve(true)}>Dùng bản tài khoản</button><button type="button" onClick={()=>save.resolve(false)}>Giữ bản máy này</button></div>}
    </section>}

    {arrivalView&&<div className="forest-arrival"><h1>Đồi Gió</h1><p>Ngày 7 · Qua khỏi tán rừng</p><button className="forest-small" type="button" onClick={()=>setArrivalView(false)}>Tiếp tục</button></div>}
    {playing&&!trial&&!state.finished&&!arrivalView&&<>
      <div className="forest-day">
        <div className="forest-day-number">{chapterNumber(state.day)}<span> / 10</span></div>
        <div><strong>{day.zoneLabel}</strong><small><ForestIcon name="clock"/>{forestTime(state.time)}{state.day===6?' · Sau mưa':''}</small></div>
      </div>
      <section className="forest-objective" aria-label="Mục tiêu ngày">
        <label>Ngày {state.day}{replay?' · Chơi lại':''}</label><h1>{day.title}</h1><p>{day.objective}</p>
        <div className="forest-objective-foot"><span>{selectedDayCount}/3 mốc chính</span>
          <button type="button" className="forest-small" onClick={()=>setPanel('map')}><ForestIcon name="map"/>Bản đồ</button></div>
        {canAdvance && <button type="button" className="forest-primary forest-day-end" onClick={()=>setOutro(true)}>{state.day===10?'Hội quân':'Kết thúc ngày'}<ForestIcon name="arrow"/></button>}
      </section>
      <div className="forest-hud-bottom">
        <div className="forest-stamina"><label htmlFor="forest-stamina-meter">Thể lực <strong>{state.gear.stamina}</strong></label>
          <progress id="forest-stamina-meter" value={state.gear.stamina} max={100}/></div>
        <div className="forest-gear" aria-label="Đồ trong ba lô">
          {gearItems.map(([key,icon,label])=>key==='water'?
            <button type="button" key={key} className="forest-slot" aria-label={'Dùng chai tiếp tế · còn '+state.gear.water} title="Chai tiếp tế niêm phong" onClick={drink}>
              <ForestIcon name={icon}/><strong>{state.gear[key]}</strong><small>{label}</small></button>
            :<div key={key} className="forest-slot" title={label}><ForestIcon name={icon}/><strong>{state.gear[key as keyof Gear]}{key==='dry'?'%':key==='battery'?' Wh':''}</strong><small>{label}</small></div>)}
        </div>
        <button type="button" className="forest-small forest-journal-button" onClick={()=>{setJournal(null);setPanel('journal');}}><ForestIcon name="book"/>Sổ tay</button>
      </div>
      {active&&render==='3d'&&<button className="forest-stick" type="button" aria-label="Kéo để di chuyển" onPointerDown={stickStart} onPointerMove={stickMove}
        onPointerUp={stickRelease} onPointerCancel={stickRelease} onLostPointerCapture={stickRelease}><span/></button>}
      {active&&nearby&&render==='3d'&&<button type="button" className="forest-interact" onClick={()=>openTask(nearby)}><kbd>E</kbd>{forestStories[nearby-1].title}</button>}
      {active&&render==='2d'&&<button type="button" className="forest-interact" onClick={()=>setPanel('map')}><ForestIcon name="map"/>Chọn mốc trong bản đồ 2D</button>}
      {active&&render==='3d'&&!nearby&&<p className="forest-controls-hint"><span>WASD</span> di chuyển <span>Chuột</span> kéo để nhìn <span>E</span> tương tác</p>}
      <div className="forest-sync" role="status"><ForestIcon name="cloud"/>{replay?'Lượt riêng · '+syncText:syncText}
        {save.pending&&!save.conflict&&!['cloud','saving'].includes(save.status)&&<button type="button" onClick={save.retry}>Thử lại</button>}
        {save.conflict&&<button type="button" onClick={()=>setPanel('settings')}>Chọn bản lưu</button>}
      </div>
    </>}

    {trial&&task&&controls&&<>
      {render==='3d'&&<div className="forest-trial-view-label"><span>{day.zoneLabel}</span><button type="button" className="forest-small" onClick={()=>setting('top',!settings.top)}
        aria-pressed={settings.top}><ForestIcon name="top"/>{settings.top?'Góc nhìn xiên':[6,12,31].includes(task.id)?'Nhìn chính diện':'Nhìn từ trên'}</button></div>}
      <section className="forest-trial" aria-labelledby="trial-title">
        <header>
          <div><span>Mốc {chapterNumber(task.id)} · {task.required?'Chính':'Khám phá'} · {campaignLabel(task)}</span>
            <h1 id="trial-title">{task.title}</h1></div>
          <button type="button" className="forest-square" onClick={closeTrial} aria-label="Về đường mòn"><ForestIcon name="close"/></button>
        </header>
        {tool&&<p className="forest-workbench-instruction"><ForestIcon name="info"/>{tool.instruction}</p>}
        <section className="forest-paper" aria-labelledby="forest-paper-title">
          <p className="forest-mission-story">{task.story}</p>
          <h2 id="forest-paper-title"><ForestIcon name="book"/>Nhiệm vụ</h2>
          <p className="forest-mission-question">{task.question}</p>
          {task.evidence.length>0&&<ul className="forest-evidence" aria-label="Dữ kiện và manh mối">
            {task.evidence.map(value=><li key={value}>{value}</li>)}
          </ul>}
          {task.id===46&&!tool&&<FieldObservation id={task.id} values={trial.values} choose={modify}/>}
        </section>
        <button type="button" className="forest-small forest-hint-button" onClick={()=>setHint(level=>level===2?0:level+1)}
          aria-expanded={hint>0} aria-controls={hint>0?'forest-hints':undefined}>{hint===2?'Ẩn gợi ý':'Gợi ý '+(hint+1)}</button>
        {hint>0&&<ol className="forest-hints" id="forest-hints" aria-live="polite">
          {task.hints.slice(0,hint).map((message,index)=><li key={message} className="forest-reading">
            <strong>{settings.toad?'Cóc lá · ':''}Gợi ý {index+1} · {index===0?'Cách tiếp cận':'Áp dụng'}</strong><p>{message}</p>
          </li>)}
        </ol>}
        <fieldset disabled={busyTrial}>
          {tool
            ? <><legend className="sr-only">Thao tác với mô hình</legend>
              {task.task.fields.map((_,index)=>!tool.inputs.includes(index)&&fieldEntry(index))}
              {tool.inputs.length>0&&<details className="forest-manual">
                <summary>Điều khiển bằng bàn phím hoặc nhập số</summary>
                <div>{tool.inputs.map(fieldEntry)}
                  {automatic&&<button type="button" className="forest-small" onClick={runTrial}>
                    {busyTrial?'Đang kiểm chứng…':'Kiểm chứng bằng bàn phím'}
                  </button>}
                </div>
              </details>}
            </>
            : task.task.fields.length===1&&task.task.fields[0].options
            ? <><legend>{task.task.fields[0].label}</legend>
              <div className="forest-decision-grid">{task.task.fields[0].options.slice(1).map((option,i)=>
                <button key={option} type="button" onClick={()=>modify(0,i+1)} aria-pressed={trial.values[0]===i+1}>
                  <span>{String.fromCharCode(65+i)}</span>{option}
                </button>)}
              </div></>
            : <><legend className="sr-only">Thao tác nhiệm vụ</legend>
              {task.task.fields.map((_,index)=>fieldEntry(index))}
            </>}
        </fieldset>
        {last && matchesLast && <div className="forest-reading" data-accepted={last.result.ok} role="status">
          <strong>{last.result.reading}</strong><p>{last.result.feedback}</p>
        </div>}
        <div className="forest-trial-buttons" data-ready={Boolean(matchesLast&&last?.result.ok)}>
          {matchesLast&&last?.result.ok ? <button type="button" className="forest-primary" onClick={()=>recordTrial()}>
            {state.notes[task.id]?'Về đường mòn':'Ghi vào sổ tay'}<ForestIcon name="check"/></button>
            : !automatic&&<button type="button" className="forest-primary" disabled={busyTrial} onClick={runTrial}>{busyTrial?'Đang kiểm chứng…':'Kiểm chứng'}<ForestIcon name="arrow"/></button>}
          <button type="button" className="forest-small" disabled={busyTrial} onClick={()=>{
            setReadout('');setTrial({...trial,started:0,values:controls.map(field=>field.initial),last:undefined,reset:(trial.reset??0)+1});
          }}>Đặt lại</button>
          {task.id===1&&state.gear.rope>0&&!state.notes[1]&&<button type="button" className="forest-small" disabled={busyTrial}
            onClick={()=>recordTrial('rope')}>Dùng một dây dự trữ</button>}
          {task.id===48&&matchesLast&&trial.values[0]>15*60+45&&!state.notes[48]&&
            <button type="button" className="forest-small" disabled={busyTrial}
              onClick={()=>recordTrial('meeting')}>Báo trạm để dùng điểm hẹn phụ</button>}
        </div>
      </section>
    </>}

    {state.finished&&playing&&<section className="forest-finish" aria-labelledby="forest-finish-title">
      <ForestIcon name="badge"/><h1 id="forest-finish-title">10 ngày vững bước</h1>
      <p>Cô Linh đón {name} ở sân mái đỏ. Bạn đã đi qua {done} tình huống và ghi lại những lần thử đáng nhớ.</p>
      <div className="forest-awards">{forestAwards(state).filter(([,earned])=>earned).map(([badge])=><span key={badge}>{badge}</span>)}</div>
      <ForestMap state={state} summary/>
      <ul className="forest-final-decisions">{[26,39,50].filter(id=>state.notes[id]).map(id=><li key={id}>
        <strong>{journalStory(id,state.notes[id]?.rules).title}</strong><span>{state.notes[id]?.reading}</span></li>)}</ul>
      <label className="forest-control"><span>Chơi lại một ngày trong lượt riêng</span><select value="" onChange={event=>{if(event.target.value)replayDay(Number(event.target.value));}}>
        <option value="">Chọn ngày</option>{Array.from({length:10},(_,i)=><option key={i} value={i+1}>Ngày {i+1} · {dayInfo(i+1).zoneLabel}</option>)}</select></label>
      <button type="button" className="forest-small" onClick={()=>{setJournal(null);setPanel('journal');}}><ForestIcon name="book"/>Mở sổ tay</button>
    </section>}

    {toast&&<p className="forest-toast" role="status">{toast}</p>}

    {outro&&<ForestDrawer title={replay?'Kết thúc lượt chơi lại':state.day===10?'Điểm hẹn mái đỏ':'Ngã rẽ cuối ngày'} close={()=>setOutro(false)} kind="center">
      <p className="forest-outro-line">{day.ending.replace(/\bAn\b/g,name)}</p>
      <ul className="forest-log-list">{stages.filter(item=>state.notes[item.id]).map(item=><li key={item.id}><ForestIcon name="check"/><span>{item.title}</span></li>)}</ul>
      <button type="button" className="forest-primary" onClick={nextDay}>{replay?'Về hành trình đã lưu':state.day===10?'Gặp cô Linh':'Sang ngày '+(state.day+1)}<ForestIcon name="arrow"/></button>
    </ForestDrawer>}

    {panel==='map'&&<ForestDrawer title={'Bản đồ · '+day.zoneLabel} close={()=>setPanel(null)}>
      <ForestMap state={state} showStations pick={render==='2d'?openTask:goTo}/>
      <p>{day.story.replace(/\bAn\b/g,name)}</p>
      {state.day===6&&<p>Lối thấp đóng. Lối cao vẫn mở.</p>}
      {state.day===7&&<p>Hãy xoay về phía đồi thoáng để tìm mái đỏ.</p>}
      <ol className="forest-map-list">{stages.map(item=><li key={item.id}><span><i>{chapterNumber(item.id)}</i>
        <strong>{item.title}</strong><small>{item.subject} · {state.notes[item.id]?'Đã ghi sổ':item.required?'Mốc chính':'Mốc khám phá'}</small></span>
        <button type="button" className="forest-small" onClick={()=>render==='2d'?openTask(item.id):goTo(item.id)}>{render==='2d'?'Mở nhiệm vụ':'Đi tới'}</button>
      </li>)}</ol>
    </ForestDrawer>}
    {panel==='journal'&&<ForestDrawer title={'Sổ tay của '+name} close={()=>setPanel(null)}>
      {journalIds.length>0?<label className="forest-control"><span>Trang đã ghi</span>
        <select value={selectedNote} onChange={event=>setJournal(Number(event.target.value))}>
          {journalIds.map(id=><option key={id} value={id}>{chapterNumber(id)} · {journalStory(id,state.notes[id]?.rules).title}</option>)}
        </select></label>:<p>Sổ sẽ giữ lại lựa chọn và kết quả khi bạn hoàn thành nhiệm vụ đầu tiên.</p>}
      {entry&&selectedStory&&selectedNote&&<>
        <h3>{selectedStory.title}</h3>
        <div className="forest-journal-pair">
          {entry.rules===3||entry.rules===4
            ? <><figure><figcaption>Trước · {entry.firstReading}</figcaption></figure><figure><figcaption>Sau · {entry.reading}</figcaption></figure></>
            : <><figure>{(entry.rules===2||selectedNote===1)&&<TrialDiagram id={selectedNote} values={entry.before} legacy={entry.rules!==2} small/>}<figcaption>Trước · {entry.firstReading}</figcaption></figure>
              <figure>{(entry.rules===2||selectedNote===1)&&<TrialDiagram id={selectedNote} values={entry.after} previous={entry.before} legacy={entry.rules!==2} small/>}<figcaption>Sau · {entry.reading}</figcaption></figure></>}
        </div>
        {'explanation' in selectedStory
          ? <details className="forest-why"><summary>Vì sao có kết quả này?</summary><strong>{selectedStory.topic}</strong>
            <p>{selectedStory.explanation}</p>
            {entry.alternative!=='rope'&&<ul>{campaignReadout(selectedStory.task,entry.after).map((value,i)=><li key={i}>{value}</li>)}</ul>}
            {'sourceLocator' in selectedStory&&<details>
              <summary>Kiểu đề trên lớp</summary>
              <p>{selectedStory.question}</p>
              <p>{selectedStory.sourceLocator}</p>
            </details>}
            {selectedStory.source&&<a href={selectedStory.source} target="_blank" rel="noreferrer">Nguồn tư liệu</a>}
          </details>
          : <p>Phép đo được lưu từ phiên bản trước.</p>}
        {selectedStory.day===state.day&&!state.finished&&<button type="button" className="forest-small" onClick={()=>openTask(selectedNote)}>Mở nhiệm vụ tại mốc</button>}
      </>}
    </ForestDrawer>}
    {panel==='settings'&&<ForestDrawer title="Tùy chọn game" close={()=>setPanel(null)}>
      <label className="forest-switch"><span>Đồ họa nhẹ</span><input type="checkbox" checked={settings.light} onChange={event=>setting('light',event.target.checked)}/></label>
      <label className="forest-switch"><span>Giảm chuyển động</span><input type="checkbox" checked={settings.reduced} onChange={event=>setting('reduced',event.target.checked)}/></label>
      <label className="forest-switch"><span>Khóa xoay camera</span><input type="checkbox" checked={settings.locked} onChange={event=>setting('locked',event.target.checked)}/></label>
      <label className="forest-switch"><span>Âm thanh môi trường</span><input type="checkbox" checked={settings.sound} onChange={event=>setting('sound',event.target.checked)}/></label>
      <label className="forest-switch"><span>Gợi ý của Cóc lá</span><input type="checkbox" checked={settings.toad} onChange={event=>setting('toad',event.target.checked)}/></label>
      <label className="forest-control"><span>Cách hiển thị</span><select value={render==='2d'?'2d':'3d'} onChange={event=>setRender(event.target.value==='3d'&&canRender3d()?'3d':'2d')}>
        <option value="3d">Cảnh 3D</option><option value="2d">Bản đồ 2D</option></select></label>
      <CharacterCards value={character} skin={state.skin} disabled={!save.ready} change={id=>customize({character:id})}/>
      <label className="forest-control"><span>Tông da</span><select value={state.skin} onChange={event=>customize({skin:Number(event.target.value)})}>
        <option value={0}>Sáng</option><option value={1}>Ấm</option><option value={2}>Nâu</option></select></label>
      <p className="forest-settings-sync" role="status">{syncText}</p>
      {save.pending&&!save.conflict&&<button type="button" className="forest-small" onClick={save.retry}>Đồng bộ ngay</button>}
      {save.conflict&&<div className="forest-conflict">
        <p>Máy chủ có một bản khác. Chọn bản sẽ dùng cho tài khoản.</p>
        <button type="button" onClick={()=>save.resolve(true)}>Dùng bản tài khoản</button><button type="button" onClick={()=>save.resolve(false)}>Giữ bản máy này</button>
      </div>}
      {replay&&<button type="button" className="forest-small" onClick={()=>{setReplay(undefined);closeTrial();setPanel(null);}}>Kết thúc chơi lại</button>}
    </ForestDrawer>}
    {panel==='help'&&<ForestDrawer title="Cách chơi" close={()=>setPanel(null)}>
      <p>Đi theo biển mốc để đọc manh mối, sắp thẻ, chọn phương án hoặc đo đạc. Ghi kết quả có căn cứ vào sổ tay.</p>
      <ul className="forest-help-list"><li><kbd>WASD</kbd> hoặc mũi tên để đi. Giữ Shift để chạy.</li>
        <li>Kéo chuột hoặc vuốt bên phải để nhìn. Dùng Q và R để xoay bằng bàn phím.</li>
        <li>Đến gần thùng mốc rồi nhấn <kbd>E</kbd>. Trên điện thoại, dùng cần bên trái và nút tương tác.</li>
        <li><kbd>M</kbd> mở bản đồ. <kbd>J</kbd> mở sổ tay. Ba mốc chính mở chặng kế tiếp.</li></ul>
      <p>Các chai tiếp tế niêm phong mới dùng được. Nước thử, nguồn điện và các thiết bị trong game là mô hình hư cấu.</p>
      <details className="forest-why">
        <summary>Chương trình tham chiếu</summary>
        <p>Khối lớp là mức gợi ý để chọn độ khó. Bối cảnh khu rừng và số đo tại các mốc dùng cho mô phỏng.</p>
        <ul>{fieldSources.map(({label,url})=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
      </details>
      {settings.sound&&<p>Âm thanh nền hiện tại {state.day===6?'tiếng mưa trong rừng':'tiếng gió nhẹ qua tán cây'}.</p>}
    </ForestDrawer>}
  </main>;
}
