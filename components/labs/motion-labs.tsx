'use client';
import { useState } from 'react';
import { Arrow, Lab, Measures, Slider, fmt, useTime } from './controls';

export function InclinedPlane() {
  const [angle,setAngle]=useState(26),[mass,setMass]=useState(2),[friction,setFriction]=useState(.25);
  const clock=useTime();
  const radians=angle*Math.PI/180, weight=mass*9.81;
  const normal=weight*Math.cos(radians), parallel=weight*Math.sin(radians);
  const frictionForce=Math.min(parallel,friction*normal);
  const acceleration=(parallel-frictionForce)/mass;
  const length=4, displacement=Math.min(length,.5*acceleration*clock.time**2);
  const x=80+(displacement/length)*315*Math.cos(radians);
  const y=305-(1-displacement/length)*315*Math.sin(radians);
  const scale=70/weight;
  const along=[Math.cos(radians),Math.sin(radians)] as const;
  const outward=[Math.sin(radians),-Math.cos(radians)] as const;
  const origin=[x,y-13] as const;
  const tip=(direction:readonly number[],magnitude:number)=>[origin[0]+direction[0]*magnitude*scale,origin[1]+direction[1]*magnitude*scale] as const;
  const update=(setter:(n:number)=>void)=>(n:number)=>{clock.reset();setter(n);};
  return <Lab title="Thử trượt trên dốc" controls={<>
    <Slider label="Góc nghiêng (°)" value={angle} onChange={update(setAngle)} min={5} max={60}/>
    <Slider label="Khối lượng (kg)" value={mass} onChange={update(setMass)} min={1} max={8} step={.5}/>
    <Slider label="Hệ số ma sát" value={friction} onChange={update(setFriction)} min={0} max={1} step={.01}/>
    <button className="btn btn-dark" onClick={clock.toggle}>{clock.running?'Tạm dừng':clock.time?'Tiếp tục':'Thả vật'}</button>
    <button className="btn btn-ghost" onClick={clock.reset}>Đặt lại</button>
  </>}>
    <svg className="scientific-plot" viewBox="0 0 480 360" role="img" aria-label="Mặt dốc và các vectơ lực">
      <path d={'M80 '+(305-315*Math.sin(radians))+' L'+(80+315*Math.cos(radians))+' 305H80Z'} fill="#e7eddf" stroke="#789587" strokeWidth="2"/>
      <rect x={x-15} y={y-28} width="30" height="27" rx="4" fill="#bb724e" transform={'rotate('+angle+' '+x+' '+y+')'}/>
      <Arrow from={origin} to={tip([0,1],weight)} color="#9d4c37" label="P"/>
      <Arrow from={origin} to={tip(along,parallel)} color="#884ea1" label="Pₓ"/>
      <Arrow from={origin} to={tip(outward,-normal)} color="#6c55a0" label="Pᵧ"/>
      <Arrow from={origin} to={tip(outward,normal)} color="#267d58" label="N"/>
      <Arrow from={origin} to={tip(along,-frictionForce)} color="#236787" label="Fₘₛ"/>
    </svg>
    <Measures values={ [['Trạng thái',acceleration<=0?'Đứng yên':displacement>=length?'Đến chân dốc':'Có thể trượt'],['Gia tốc trên dốc',fmt(acceleration)+' m/s²'],['Phản lực',fmt(normal)+' N'],['Lực ma sát',fmt(frictionForce)+' N']] }/>
    <p className="lab-tip">Mô hình dùng cùng một hệ số cho ngưỡng ma sát nghỉ và ma sát trượt. Các mũi tên Pₓ và Pᵧ là thành phần của P.</p>
  </Lab>;
}

export function SpringOscillator() {
  const [stiffness,setStiffness]=useState(24),[mass,setMass]=useState(1),[amplitude,setAmplitude]=useState(.35);
  const clock=useTime(),omega=Math.sqrt(stiffness/mass),period=2*Math.PI/omega;
  const position=amplitude*Math.cos(omega*clock.time);
  const total=.5*stiffness*amplitude**2, potential=.5*stiffness*position**2;
  const end=245+position*160;
  const spring=Array.from({length:24},(_,i)=>(i?'L':'M')+(46+i*(end-46)/23)+' '+(110+(i===0||i===23?0:i%2?13:-13))).join(' ');
  const trace=Array.from({length:121},(_,i)=>(i?'L':'M')+(35+410*i/120)+' '+(252-75*amplitude*Math.cos(4*Math.PI*i/120))).join(' ');
  return <Lab title="Dao động điều hòa" controls={<>
    <Slider label="Độ cứng (N/m)" value={stiffness} onChange={setStiffness} min={4} max={60}/>
    <Slider label="Khối lượng (kg)" value={mass} onChange={setMass} min={.5} max={5} step={.1}/>
    <Slider label="Biên độ (m)" value={amplitude} onChange={setAmplitude} min={.1} max={.8} step={.05}/>
    <button className="btn btn-dark" onClick={clock.toggle}>{clock.running?'Tạm dừng':'Chạy mô phỏng'}</button>
    <button className="btn btn-ghost" onClick={clock.reset}>Đặt lại</button>
  </>}>
    <svg className="scientific-plot" viewBox="0 0 480 350" role="img" aria-label="Lò xo và đồ thị li độ sau hai chu kỳ">
      <path d="M44 66v90 M28 131h425 M35 199v110h410 M35 252h410" stroke="#759184" fill="none"/>
      <path d={spring} stroke="#2d7855" strokeWidth="2.8" fill="none"/>
      <rect x={end} y="90" width="39" height="40" rx="6" fill="#b96d48"/>
      <path d={trace} stroke="#7653a0" fill="none" strokeWidth="2.5"/>
      <circle cx={35+410*(clock.time%(2*period))/(2*period)} cy={252-75*position} r="5" fill="#a64966"/>
      <g fill="#406452" fontSize="14"><text x="42" y="215">x(t)</text><text x="420" y="332">2T</text></g>
    </svg>
    <Measures values={ [['Chu kỳ',fmt(period)+' s'],['Tần số góc',fmt(omega)+' rad/s'],['Li độ',fmt(position)+' m']] }/>
    <div className="lab-energy">{[['Động năng',total-potential],['Thế năng',potential],['Cơ năng',total]].map(([label,value])=><label key={label}>{label} · {fmt(Number(value))} J<progress value={Number(value)} max={total}/></label>)}</div>
  </Lab>;
}
