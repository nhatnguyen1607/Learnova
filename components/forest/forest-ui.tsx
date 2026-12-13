'use client';

import { useEffect,useRef,useState,type ReactNode } from 'react';
import { deflection,forestExperiment,flight,SHOT,type Control } from '@/lib/forest/experiments';
import { fieldReadout,type Field } from '@/lib/forest/field';
import { activityPoint,LANDMARKS,ROUTES,storiesFor } from '@/lib/forest/world';
import type { ForestProgress } from '@/lib/forest/progress';

const region=(x:number,z:number):[number,number]=>[210+x*3.3,153+z*3.13];
export function ForestMap({ state,showStations,summary,pick }: {state:ForestProgress;showStations?:boolean;summary?:boolean;pick?:(id:number)=>void}) {
  const routes=ROUTES.filter(([a,b])=>Math.max(LANDMARKS[a].unlock,LANDMARKS[b].unlock)<=state.day);
  const [px,py]=region(...state.position);
  const visible=LANDMARKS.filter(mark=>mark.unlock<=state.day);
  return <svg className="forest-map" viewBox="0 0 420 300" role={pick?'group':'img'} aria-label="Bản đồ khu rừng. Bắc ở phía trên.">
    <rect width="420" height="300" rx="8" fill="#273f35"/>
    {[20,45,70,95,120,145,170,195,220,245,270].map(n=><path key={n} d={'M0 '+n+'H420M'+n+' 0V300M'+(n+175)+' 0V300'} stroke="#9eb09a" strokeOpacity=".14"/>)}
    <path d="M-10 244Q76 202 153 242T327 256T440 240" fill="none" stroke="#59828b" strokeWidth={state.day===6?15:7} strokeOpacity=".78"/>
    <path d="M10 100Q62 31 98 67T188 80T264 48T394 53M5 115Q56 52 105 88T190 93T264 67T403 68M12 129Q57 75 113 104T202 113T269 87T408 88" stroke="#839a77" opacity=".46" fill="none"/>
    {routes.map(([a,b])=>{
      const [x,y]=region(LANDMARKS[a].x,LANDMARKS[a].z),[tx,ty]=region(LANDMARKS[b].x,LANDMARKS[b].z);
      const closed=state.day===6&&a===1&&b===2;
      return <line key={a+':'+b} x1={x} y1={y} x2={tx} y2={ty} stroke={closed?'#e3947c':'#d7bc87'} strokeWidth={closed?2:2.5} strokeDasharray={closed?'4 4':undefined}/>;
    })}
    {summary&&<polyline points={[0,1,2,1,3,1,2,4,state.flags.shortRoute?5:1,5].map(index=>region(LANDMARKS[index].x,LANDMARKS[index].z).join(',')).join(' ')}
      fill="none" stroke="#f5c484" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round"/>}
    {visible.map(mark=>{
      const [x,y]=region(mark.x,mark.z);
      return <g key={mark.id}><circle cx={x} cy={y} r="5.5" fill={mark.color} stroke="#193229" strokeWidth="2"/>
        <text x={x+8} y={y-9} fill="#fff6df" fontSize="11" paintOrder="stroke" stroke="#21362d" strokeWidth="3">{mark.label}</text></g>;
    })}
    <path d="M391 52V24l-4 8m4-8 4 8" stroke="#fff4da" strokeWidth="1.4" fill="none"/><text x="391" y="18" textAnchor="middle" fill="#fff4da" fontSize="10">B</text>
    {showStations&&storiesFor(state.day).map(story=>{
      const [x,y]=region(...activityPoint(state.day,story.id));
      return <g key={story.id} onClick={pick?()=>pick(story.id):undefined} className={pick?'forest-map-pin':undefined}>
        <circle cx={x} cy={y} r="9" fill={state.notes[story.id]?'#a6c788':story.required?'#efb974':'#93b7bf'} stroke="#1d352c" strokeWidth="1.7"/>
        <text x={x} y={y+3.2} fill="#1c342b" textAnchor="middle" fontSize="9.4" fontWeight="850">{story.id}</text>
      </g>;
    })}
    <circle cx={px} cy={py} r="8" fill="#f6f1d4" opacity=".22"/><circle cx={px} cy={py} r="3.8" fill="#fffae3" stroke="#29493b" strokeWidth="1"/>
  </svg>;
}

export function TrialDiagram({ id,values,previous,small=false,legacy=false,rope=1 }: {id:number;values:number[];previous?:number[];small?:boolean;legacy?:boolean;rope?:number}) {
  const {visual,controls}=forestExperiment(id);
  const x0=28,y0=151,sx=35,sy=23;
  const target=legacy?3:SHOT.y;
  const targetX=x0+SHOT.x*sx,targetY=y0-target*sy;
  function path(shot:number[]) {
    return Array.from({length:61},(_,i)=>{
      const x=i*(SHOT.x+.3)/60;
      return [x,flight(shot[0],shot[1],x,legacy?9.8:SHOT.g)];
    }).filter(([,y])=>y>=-SHOT.start).map(([x,y],i)=>(i?'L':'M')+(x0+x*sx)+' '+(y0-y*sy)).join(' ');
  }
  const a=values[0],b=values[1]??0;
  const bend=id===6?deflection(a,b,rope)*3.5:0;
  return <svg className={'forest-diagram'+(small?' forest-diagram-small':'')} viewBox="0 0 348 184" role="img" aria-label={id===1?'Sơ đồ các vệt bay':'Sơ đồ mô phỏng và mức điều khiển'}>
    <rect width="348" height="184" fill="#294b3d" rx="9"/>
    {[27,53,79,105,131,157].map(y=><path key={y} d={'M14 '+y+'H334'} stroke="#c3c5a4" opacity=".28"/>)}
    {visual==='throw' ? <>
      <path d="M28 23V151H326" stroke="#d3e2cd" fill="none"/>
      <path d={'M'+targetX+' '+y0+'V'+targetY} stroke="#aabcb0" strokeDasharray="4 4"/>
      {previous&&<path d={path(previous)} fill="none" stroke="#8fc1c9" strokeWidth="2" strokeDasharray="5 5"/>}
      <path d={path(values)} fill="none" stroke="#ffd098" strokeWidth="2.6"/>
      <circle cx={targetX} cy={targetY} r="7" fill="#d9856a" opacity=".9"/>
      <text x={targetX+15} y={targetY-13} textAnchor="end" fill="#fff2d8" fontSize="12">{SHOT.x} m · {target.toLocaleString('vi-VN')} m</text>
    </> : visual==='frame' && id===6 ? <>
      <path d={'M94 136L'+(94+bend)+' 42L'+(239+bend)+' 42L239 136Z'} fill="none" stroke="#f3d191" strokeWidth="7" strokeLinejoin="round"/>
      {(a===1||a===2&&rope>0)&&<path d={'M94 136L'+(239+bend)+' 42'} stroke="#7dd2b4" strokeWidth="6"/>}
    </> : visual==='ground' || visual==='map' ? <>
      <path d="M30 126Q105 85 170 118T318 58" stroke="#d5b778" fill="none" strokeWidth="5"/>
      <path d="M30 146Q115 113 180 133T317 80" stroke="#8eb8a1" fill="none" strokeWidth="3"/>
      <path d="M30 159Q124 141 190 148T318 100" stroke="#739c89" fill="none" strokeWidth="3"/>
      <circle cx={48+Math.min(a,6)*38} cy={124-Math.min(12,b)*5} r="9" fill="#efa56f"/>
    </> : visual==='liquid' ? <>
      <path d="M128 36V145Q172 161 216 145V36" fill="none" stroke="#b2cfbf" strokeWidth="4"/>
      <path d={'M131 '+(131-Math.min(92,Math.max(12,a/8)))+'H213V144Q173 157 131 144Z'} fill="#79aeba" opacity=".81"/>
      {[55,73,91,109,127].map(y=><line key={y} x1="207" x2="227" y1={y} y2={y} stroke="#e5dbb2" strokeWidth="2"/>)}
    </> : controls.map((control,i)=>{
      const bar=16+123*Math.max(0,Math.min(1,(values[i]-control.min)/Math.max(1,control.max-control.min)));
      const x=36+i*(272/controls.length);
      return <g key={control.label}><rect x={x} y={152-bar} width={Math.min(46,185/controls.length)} height={bar} rx="4" fill={i%2?'#86b8ad':'#edb572'}/>
        <text x={x} y="172" fill="#f4efdc" fontSize="11">{i+1}</text></g>;
    })}
  </svg>;
}

export function ForestDrawer({ title,close,children,kind='side' }: {title:string;close:()=>void;children:ReactNode;kind?:'side'|'center'}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{ const dialog=ref.current;dialog?.showModal();return ()=>dialog?.close(); },[]);
  return <dialog ref={ref} className={'forest-drawer forest-drawer-'+kind} aria-labelledby="forest-drawer-title" onCancel={event=>{event.preventDefault();close();}}>
    <header><h2 id="forest-drawer-title">{title}</h2><button className="forest-square" type="button" onClick={close} aria-label="Đóng"><ForestIcon name="close"/></button></header>
    <div className="forest-drawer-body">{children}</div>
  </dialog>;
}
const icons={
  back:'m9 5-5 5 5 5M4 10h12',
  arrow:'M4 10h12m-5-5 5 5-5 5',
  map:'M2.5 5 7 3l6 2 4.5-2v12l-4.5 2-6-2-4.5 2V5Zm4.5-2v12m6-10v12',
  book:'M3 5c2.3-1 4.7-1.1 7 .8 2.3-1.9 4.7-1.8 7-.8v10.2c-2.4-.7-4.8-.6-7 .8-2.2-1.4-4.6-1.5-7-.8V5Zm7 .8V16',
  settings:'M3 5.5h14m-14 4.5h14m-14 4.5h14M7 4v3M13 8.5v3m-4 1.5v3',
  full:'M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5',
  close:'m5 5 10 10m0-10L5 15',
  compass:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM7 13l1.4-4.6L13 7l-1.4 4.6L7 13Z',
  check:'m4 10 4 4 8-8',
  clock:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM10 6v4l3 2',
  drop:'M10 2 5 9a6 6 0 1 0 10 0l-5-7Z',
  power:'m11 2-7 9h5l-1 7 8-10h-5l1-6Z',
  rope:'M4 5h7a4 4 0 1 1 0 8H7a2 2 0 1 1 0-4h3m-6 6c2 1 5 2 8 2',
  cloth:'M4 5h12v11H4zM4 9h12m-8 0v7',
  parts:'M3 6l7-3 7 3v8l-7 3-7-3zm0 0 7 3 7-3m-7 3v8',
  cloud:'M5 15a3 3 0 1 1 .6-5.9 4.5 4.5 0 0 1 8.7.3 2.8 2.8 0 1 1 .7 5.6z',
  top:'M10 4 4 10l6 6 6-6zm0 2v8m-4-4h8',
  info:'M10 9v5m0-8v.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  badge:'m10 2 2.1 4.3 4.8.7-3.4 3.4.8 4.8L10 13l-4.3 2.2.8-4.8L3.1 7l4.8-.7L10 2Z',
} as const;

export function ForestIcon({name}:{name:keyof typeof icons}) {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d={icons[name]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function ForestControl({control,index,value,apply}: {control:Control;index:number;value:number;apply:(index:number,value:number)=>void}) {
  const [draft,setDraft]=useState<string|null>(null);
  if(control.options?.length===2 && control.options[0]==='Tắt'&&control.options[1]==='Bật') return <label className="forest-switch">
    <span>{control.label}</span><input type="checkbox" checked={Boolean(value)} onChange={event=>apply(index,Number(event.target.checked))}/>
  </label>;
  if(control.options) return <label className="forest-control"><span>{control.label}</span>
    <select value={value} onChange={event=>apply(index,Number(event.target.value))}>
      {control.options.map((option,i)=><option key={option} value={i}>{option}</option>)}
    </select>
  </label>;
  const {label,unit,min,max,step}=control;
  return <div className="forest-control">
    <span><label htmlFor={'forest-range-'+index}>{label}</label><small>{unit}</small></span>
    <div className="forest-range">
      <input id={'forest-range-'+index} type="range" min={min} max={max} step={step} value={value}
        onChange={event=>apply(index,event.target.valueAsNumber)}/>
      <div className="forest-stepper">
        <button type="button" aria-label={'Giảm '+label} disabled={value<=min} onClick={()=>apply(index,value-step)}>−</button>
        <input type="number" aria-label={'Nhập '+label+(unit?' ('+unit+')':'')} min={min} max={max} step={step} inputMode={step===1?'numeric':'decimal'}
          value={draft??value} onChange={event=>setDraft(event.target.value)} onBlur={event=>{
            apply(index,event.target.valueAsNumber);
            setDraft(null);
          }} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.currentTarget.blur();}}}/>
        <button type="button" aria-label={'Tăng '+label} disabled={value>=max} onClick={()=>apply(index,value+step)}>+</button>
      </div>
    </div>
  </div>;
}

export const chapterNumber=(n:number)=>String(n).padStart(2,'0');
export function forestTime(minutes:number){return chapterNumber(Math.floor(minutes/60))+':'+chapterNumber(minutes%60);}

export function FieldControl({field,index,value,apply}: {field:Field;index:number;value:number;apply:(index:number,value:number)=>void}) {
  const [draft,setDraft]=useState<string|null>(null);
  if(!field.input) return <ForestControl control={field} index={index} value={value} apply={apply}/>;
  const bits=field.input==='bits',formatted=value<0?'':fieldReadout(field,value);
  return <label className="forest-control"><span>{field.label}</span>
    <input className="forest-field-input" type={bits?'text':'time'} inputMode={bits?'numeric':undefined} autoComplete="off"
      maxLength={bits?3:undefined} placeholder={bits?'Ba ký tự 0 hoặc 1':undefined} value={bits?draft??formatted:formatted}
      onBlur={()=>{if(value>=0)setDraft(null);}}
      onChange={event=>{
        const input=event.target.value;
        if(bits) {
          const code=input.replace(/[^01]/g,'').slice(0,3);
          setDraft(code);
          apply(index,code.length===3?Number.parseInt(code,2):-1);
        } else {
          const [hour,minute]=input.split(':').map(Number);
          apply(index,input?hour*60+minute:-1);
        }
      }}/>
  </label>;
}

export function FieldObservation({id,values,choose}:{id:number;values:number[];choose:(index:number,value:number)=>void}) {
  if(id===1) return <svg className="forest-field-diagram" viewBox="0 0 300 120" role="img" aria-label="Vệt ngang túi vải từ 0 mét ở 0 giây đến 3 mét ở 0,5 giây">
    <path d="M39 12V89H274" fill="none" stroke="#a4c2aa"/>
    <path d="M39 89L226 28" stroke="#ffd08e" strokeWidth="2.5"/>
    <path d="M39 28H226V89" stroke="#87aaa0" strokeDasharray="4 4" fill="none"/>
    <circle cx="39" cy="89" r="4" fill="#ffdfa6"/><circle cx="226" cy="28" r="4" fill="#ffdfa6"/>
    <g fill="#f6edda" fontSize="12"><text x="12" y="32">3 m</text><text x="26" y="110">0 s</text><text x="212" y="110">0,5 s</text></g>
  </svg>;
  if(id===31) {
    const angle=values[0]*Math.PI/180,incoming=(90-35)*Math.PI/180;
    const x=150+70*Math.sin(angle),y=95-70*Math.cos(angle);
    return <svg className="forest-field-diagram" viewBox="0 0 300 120" role="img" aria-label="Tia tới hợp mặt gương 35 độ, góc phản xạ đo với đường pháp tuyến">
      <path d="M36 95H264" stroke="#c9d9cd" strokeWidth="3"/>
      <path d="M150 18V95" stroke="#a4c2aa" strokeDasharray="4 4"/>
      <path d={'M'+(150-70*Math.sin(incoming))+' '+(95-70*Math.cos(incoming))+'L150 95'} stroke="#ffd08e" strokeWidth="2.5"/>
      {values[0]>0&&<path d={'M150 95L'+x+' '+y} stroke="#89cebb" strokeWidth="2.5"/>}
      <g fill="#f6edda" fontSize="11"><text x="157" y="22">Pháp tuyến</text><text x="76" y="88">35°</text></g>
    </svg>;
  }
  if(id===46) return <div className="forest-field-grid" aria-label="Bản đồ ô vuông, Bắc ở trên và Đông ở bên phải">
    {[5,4,3,2,1].flatMap(row=>[1,2,3,4,5].map(column=><button key={row*10+column} type="button"
      aria-label={'Cột '+column+', hàng '+row} aria-pressed={values[0]===column&&values[1]===row}
      data-origin={row===2&&column===2} onClick={()=>{choose(0,column);choose(1,row);}}>
      {row===2&&column===2?'Gốc':column+','+row}
    </button>))}
  </div>;
  return null;
}
