'use client';
import { useState } from 'react';
import { Arrow, Axes, Lab, Measures, Slider, fmt, point } from './controls';

const kinds = [
  ['Bậc nhất','ax + b'], ['Bậc hai','ax² + bx + c'], ['Bậc ba','ax³ + bx² + cx + d'],
  ['Phân thức','a/(x − b) + c'], ['Lượng giác sin','a sin(bx + c) + d'], ['Lượng giác cos','a cos(bx + c) + d'],
] as const;

function quadratic(a:number,b:number,c:number) {
  if (Math.abs(a)<1e-9) return b ? [-c/b] : [];
  const delta=b*b-4*a*c;
  return delta < 0 ? [] : delta === 0 ? [-b/(2*a)] : [(-b-Math.sqrt(delta))/(2*a),(-b+Math.sqrt(delta))/(2*a)];
}

export function FunctionGrapher() {
  const [kind,setKind]=useState(1);
  const [params,setParams]=useState([1,0,-2,0]);
  const [extent,setExtent]=useState(8);
  const [a,b,c,d]=params;
  const func = (x:number) => [a*x+b, a*x*x+b*x+c, ((a*x+b)*x+c)*x+d, a/(x-b)+c, a*Math.sin(b*x+c)+d, a*Math.cos(b*x+c)+d][kind];
  const derivative = (x:number) => [a, 2*a*x+b, (3*a*x+2*b)*x+c, -a/(x-b)**2, a*b*Math.cos(b*x+c), -a*b*Math.sin(b*x+c)][kind];
  const critical = kind === 1 ? quadratic(0, 2*a, b) : kind === 2 ? quadratic(3*a,2*b,c) :
    kind >= 4 && a && b ? Array.from({length:61},(_,i)=>((i-30)*Math.PI+(kind===4?Math.PI/2:0)-c)/b) : [];
  const constant = kind === 0 ? !a : kind === 1 ? !a && !b : kind === 2 ? !a && !b && !c : kind === 3 ? !a : !a || !b;
  const visibleCritical = critical.filter(x=>Math.abs(x)<=extent).sort((x,y)=>x-y);
  const roots = kind === 0 ? quadratic(0,a,b) : kind === 1 ? quadratic(a,b,c) :
    kind === 3 ? c && a ? [b-a/c] : [] : [...visibleCritical.filter(x=>Math.abs(func(x))<1e-8)];
  let path = '';
  let connected = false;
  let previousX = -extent;
  for(let index=0;index<=360;index++){
    const x=-extent+index*extent/180, y=func(x);
    if (index && (kind===2 || kind>=4) && func(previousX)*y<0) {
      let lo=previousX, hi=x;
      for(let step=0;step<25;step++){const mid=(lo+hi)/2;if(func(lo)*func(mid)<=0)hi=mid;else lo=mid;}
      roots.push((lo+hi)/2);
    }
    if (index && (kind===2 || kind>=4) && Math.abs(y)<1e-9 && (Math.abs(func(previousX))>1e-9 || Math.abs(derivative(x))>1e-9)) roots.push(x);
    if (kind===3 && b>=previousX && b<=x) connected=false;
    if(!Number.isFinite(y)||Math.abs(y)>extent) connected=false;
    else {path+=(connected?'L':'M')+point(x,y,extent).join(' ');connected=true;}
    previousX=x;
  }
  const signs = [-extent,...visibleCritical,...(kind===3&&Math.abs(b)<extent?[b]:[]),extent].sort((x,y)=>x-y);
  const orderedRoots=[...new Set(roots.filter(x=>Math.abs(x)<=extent).map(x=>fmt(x)))];
  return <Lab title="Khảo sát hàm số" controls={<>
    <label className="lab-control">Dạng hàm<select className="lab-input" value={kind} onChange={event=>setKind(Number(event.currentTarget.value))}>{kinds.map(([name,form],i)=><option key={name} value={i}>{name} · {form}</option>)}</select></label>
    {params.slice(0,[2,3,4,3,4,4][kind]).map((v,i)=><Slider key={i} label={'abcd'[i]} value={v} min={-5} max={5} step={.25} onChange={next=>setParams(p=>p.map((x,j)=>i===j?next:x))}/>)}
    <Slider label="Khoảng nhìn" value={extent} min={2} max={12} onChange={setExtent}/>
  </>}>
    <Axes label={'Đồ thị y = '+kinds[kind][1]} extent={extent}><path d={path} stroke="#7057a3" fill="none" strokeWidth="2.8"/>
      {kind===3 && Math.abs(b)<extent && <line x1={point(b,0,extent)[0]} x2={point(b,0,extent)[0]} y1="23" y2="333" stroke="#9e6c45" strokeDasharray="5 5"/>}
      {[...roots.map(x=>[x,0]),...visibleCritical.map(x=>[x,func(x)]),[0,func(0)]].filter(([x,y])=>Math.abs(x)<=extent&&Math.abs(y)<=extent).map(([x,y],i)=><circle key={i} cx={point(x,y,extent)[0]} cy={point(x,y,extent)[1]} r="4" fill="#335e4e"/>)}
    </Axes>
    <Measures values={ [['Giao Ox (x)',constant && func(kind===3&&b===0?1:0)===0?'Toàn miền xác định':orderedRoots.join(' · ')||'Không thấy trong khoảng'],['Giao Oy',Number.isFinite(func(0))?fmt(func(0)):'Không xác định'],['Điểm dừng',visibleCritical.map(x=>fmt(x)).join(' · ')||'—']] }/>
    <p className="lab-tip">Chiều biến thiên trong cửa sổ đang xem: {signs.slice(1).filter((x,i)=>x>signs[i]).map(x=>{
      const start=signs[signs.indexOf(x)-1], slope=derivative((start+x)/2);
      return '('+fmt(start)+'; '+fmt(x)+') '+(slope>0?'tăng':slope<0?'giảm':'không đổi');
    }).join(' · ')}</p>
  </Lab>;
}

export function VectorLab() {
  const [u,setU]=useState([4,2]);
  const [v,setV]=useState([1,4]);
  const [mode,setMode]=useState('sum');
  const dot=u[0]*v[0]+u[1]*v[1];
  const normU=Math.hypot(...u),normV=Math.hypot(...v);
  const sign=mode==='sum'?1:-1;
  const result=[u[0]+sign*v[0],u[1]+sign*v[1]];
  return <Lab title="Mặt phẳng vectơ" controls={<>
    {([['u',u,setU],['v',v,setV]] as const).flatMap(([name,vector,update])=>vector.map((value,index)=>
      <Slider key={name+index} label={name+(index?'ᵧ':'ₓ')} value={value} min={-5} max={5} onChange={next=>update(p=>p.map((x,i)=>i===index?next:x))}/>))}
    <label className="lab-control">Phép toán<select className="lab-input" value={mode} onChange={event=>setMode(event.currentTarget.value)}><option value="sum">Tổng u + v</option><option value="difference">Hiệu u − v</option></select></label>
  </>}>
    <Axes extent={10} label="Hai vectơ gốc tọa độ cùng vectơ kết quả">
      <path d={'M'+point(...u as [number,number],10).join(' ')+'L'+point(...result as [number,number],10).join(' ')+'L'+point(v[0]*sign,v[1]*sign,10).join(' ')} fill="none" stroke="#95aaa0" strokeDasharray="5 5"/>
      <Arrow from={point(0,0)} to={point(u[0],u[1],10)} label="u" color="#63429b"/>
      <Arrow from={point(0,0)} to={point(v[0],v[1],10)} label="v" color="#9b4e24"/>
      <Arrow from={point(0,0)} to={point(result[0],result[1],10)} label={mode==='sum'?'u + v':'u − v'} color="#257352"/>
    </Axes>
    <Measures values={[[mode==='sum'?'Tổng':'Hiệu','('+result.join(', ')+')'],['Góc',normU&&normV?fmt(Math.acos(Math.max(-1,Math.min(1,dot/(normU*normV))))*180/Math.PI)+'°':'Không xác định'],['Độ dài u / v',fmt(normU)+' / '+fmt(normV)],['Tích vô hướng',fmt(dot)]]}/>
  </Lab>;
}
