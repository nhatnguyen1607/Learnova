'use client';
import { useState } from 'react';
import { reactionCategories, reactions } from '@/lib/chemistry-reactions';
import { concepts,molecules } from '@/lib/study-items';
import { useStudyItem } from '@/components/study-view';
import { Lab, Measures, Slider, fmt } from './controls';
import { SceneView } from './scene-view';
import { ReactionExperiment } from './reaction-experiment';
import type { Atom,Bond,XYZ } from './science-scene';

const normalize=(value:string)=>value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d').replace(/[₀-₉]/g,n=>String('₀₁₂₃₄₅₆₇₈₉'.indexOf(n)));
export function ReactionLibrary({ initial }: { initial:string }) {
  const [selected,select]=useStudyItem('phan-ung-hoa-hoc',initial);
  const [search,setSearch]=useState(''),[category,setCategory]=useState('');
  const current=reactions.find(reaction=>reaction.id===selected)??reactions[0];
  const filtered=reactions.filter(row=>(!category||row.category===category)&&normalize([row.equation,row.keywords,row.phenomenon].join(' ')).includes(normalize(search.trim())));
  return <Lab title="Thư viện 100 phản ứng" controls={<>
    <label className="lab-control">Tìm chất hoặc hiện tượng<input className="lab-input" type="search" value={search} placeholder="Ví dụ CuSO₄, kết tủa xanh" onChange={event=>setSearch(event.currentTarget.value)}/></label>
    <label className="lab-control">Nhóm phản ứng<select className="lab-input" value={category} onChange={event=>setCategory(event.currentTarget.value)}><option value="">Tất cả nhóm</option>
      {reactionCategories.map(group=><option value={group} key={group}>{group}</option>)}</select></label>
    <p className="lab-tip" role="status">{filtered.length} phản ứng</p>
    <ul className="reaction-list">{filtered.map(row=><li key={row.id}><button type="button" aria-pressed={row.id===selected} onClick={()=>select(row.id)}>
      <strong>{row.equation}</strong><small>{row.category}</small></button></li>)}</ul>
  </>}>
    <ReactionExperiment key={current.id} reaction={current}/>
  </Lab>;
}

function moleculeModel(index:number) {
  const atoms:Atom[]=[],bonds:Bond[]=[];
  const atom=(element:Atom['element'],position:XYZ)=>{
    atoms.push({element,position});
    return atoms.length-1;
  };
  const add=(from:number,element:Atom['element'],position:XYZ,count=1)=>{
    const next=atom(element,position);
    bonds.push([from,next,count]);
    return next;
  };
  const hydrogens=(from:number,offsets:XYZ[])=>{
    const center=atoms[from].position;
    for(const offset of offsets)add(from,'H',offset.map((value,axis)=>value+center[axis]) as XYZ);
  };
  const methyl=(from:number,direction:number)=>hydrogens(from,[[direction*.29,.46,0],[direction*.29,-.23,.4],[direction*.29,-.23,-.4]]);
  if(index===4){
    for(let i=0;i<6;i++)atom('C',[.9*Math.cos(i*Math.PI/3),.9*Math.sin(i*Math.PI/3),0]);
    for(let i=0;i<6;i++){
      bonds.push([i,(i+1)%6,i%2?1:2]);
      hydrogens(i,[[.43*Math.cos(i*Math.PI/3),.43*Math.sin(i*Math.PI/3),0]]);
    }
  }else if(index===0){
    hydrogens(atom('C',[0,0,0]),[[.34,.34,.34],[-.34,-.34,.34],[-.34,.34,-.34],[.34,-.34,-.34]]);
  }else{
    const left=atom('C',[-.53,0,0]), right=add(left,'C',[.53,0,0],index===2?2:index===3?3:1);
    if(index===2){hydrogens(left,[[-.32,.46,0],[-.32,-.46,0]]);hydrogens(right,[[.32,.46,0],[.32,-.46,0]]);}
    else if(index===3){hydrogens(left,[[-.56,0,0]]);hydrogens(right,[[.56,0,0]]);}
    else {
      methyl(left,-1);
      if(index===1)methyl(right,1);
      if(index===5){
        hydrogens(right,[[.12,-.34,.38],[.12,-.34,-.38]]);
        const oxygen=add(right,'O',[1.02,.6,0]);add(oxygen,'H',[1.55,.53,0]);
      }
      if(index>=6){
        add(right,'O',[.82,.67,0],2);
        const oxygen=add(right,'O',[.9,-.53,0]);
        if(index===6)add(oxygen,'H',[1.48,-.53,0]);
        else {
          const bridge=add(oxygen,'C',[1.63,-.55,0]);
          hydrogens(bridge,[[.04,-.31,.4],[.04,-.31,-.4]]);
          methyl(add(bridge,'C',[2.22,.05,0]),1);
        }
      }
    }
  }
  const offset=atoms.reduce((sum,entry)=>sum+entry.position[0],0)/atoms.length;
  return { atoms:atoms.map(a=>({...a,position:[a.position[0]-offset,a.position[1],a.position[2]] as XYZ})),bonds };
}

export function OrganicChemistry({ initial }: { initial:string }) {
  const [selected,select]=useStudyItem('hoa-huu-co',initial);
  const [trial,setTrial]=useState(false);
  const index=Math.max(0,molecules.findIndex(([id])=>id===selected));
  const [,name,formula,group,angle,detail]=molecules[index];
  const {atoms,bonds}=moleculeModel(index);
  const project=([x,y,z]:XYZ)=>[240+78*x+z*36,123-78*y+z*22] as const;
  return <Lab title="Mô hình phân tử hữu cơ" controls={<label className="lab-control">Chọn phân tử<select className="lab-input" value={selected} onChange={event=>{select(event.currentTarget.value);setTrial(false);}}>
    {molecules.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}>
    <SceneView model={{kind:'molecule',atoms,bonds}} diagram={
      <svg className="scientific-plot" viewBox="0 0 480 246" role="img" aria-label={'Cấu trúc '+name}>
        {bonds.flatMap(([a,b,count=1])=>Array.from({length:count},(_,i)=>{
          const [x1,y1]=project(atoms[a].position),[x2,y2]=project(atoms[b].position);
          const length=Math.hypot(x2-x1,y2-y1)||1, offset=(i-(count-1)/2)*6;
          const dx=(y2-y1)/length*offset,dy=(x1-x2)/length*offset;
          return <line key={a+'-'+b+'-'+i} x1={x1+dx} y1={y1+dy} x2={x2+dx} y2={y2+dy} stroke="#849b90" strokeWidth="3"/>;
        }))}
        {atoms.map(({position,element},i)=><circle key={i} cx={project(position)[0]} cy={project(position)[1]} r={element==='H'?8:13} fill={element==='C'?'#3a474e':element==='O'?'#d85a63':'#fff'} stroke="#819c8f"/>)}
      </svg>}/>
    <Measures values={ [['Công thức cấu tạo',formula],['Nhóm',group],['Góc liên kết',angle]] }/>
    <p>{detail}</p>
    {index===2&&<div className="organic-trial">
      <span aria-hidden="true" style={{background:trial?'#e6eeeb':'#b87043'}}/>
      <button className="btn btn-ghost" onClick={()=>setTrial(value=>!value)}>{trial?'Làm mới':'Minh họa phản ứng cộng brom'}</button>
      {trial&&<p role="status">Br₂ cộng vào liên kết đôi. Màu nâu cam nhạt dần.</p>}
    </div>}
  </Lab>;
}

const elements=[['H',1,0,[1]],['C',6,6,[2,4]],['O',8,8,[2,6]],['Na',11,12,[2,8,1]],['Cl',17,18,[2,8,7]]] as const;
const compounds=[['Nước',18.015],['CO₂',44.01],['O₂',31.998],['NaCl',58.44]] as const;
export function ChemistryBasics({ initial }: { initial:string }) {
  const [selected,select]=useStudyItem('khai-niem-hoa-hoc',initial);
  const [element,setElement]=useState(1),[compound,setCompound]=useState(0),[amount,setAmount]=useState(18);
  const [mode,setMode]=useState('mass'),[indicator,setIndicator]=useState('litmus'),[solution,setSolution]=useState('neutral');
  const [symbol,protons,neutrons,shells]=elements[element];
  const moles=amount/(mode==='mass'?compounds[compound][1]:24.79);
  const color=indicator==='litmus'?(solution==='acid'?'#c6536a':solution==='base'?'#3c70c2':'#885abb'):(solution==='base'?'#d64f9a':'#e9f2ee');
  const note=concepts.find(([id])=>id===selected)??concepts[0];
  return <Lab title="Khái niệm và công cụ Hóa học" controls={<ul className="reaction-list">{concepts.map(([id,label])=><li key={id}><button type="button" aria-pressed={selected===id} onClick={()=>select(id)}>{label}</button></li>)}</ul>}>
    <h3>{note[1]}</h3><p className="my-3">{note[2]}</p>
    {selected==='concept-nguyen-tu'&&<>
      <label className="lab-control">Nguyên tố<select className="lab-input" value={element} onChange={event=>setElement(Number(event.currentTarget.value))}>{elements.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></label>
      <svg className="scientific-plot" viewBox="0 0 480 280" role="img" aria-label={'Mô hình lớp electron của '+symbol}>
        <circle cx="240" cy="140" r="20" fill="#a3446e"/><text x="240" y="146" textAnchor="middle" fill="white">{symbol}</text>
        {shells.map((count,i)=>{
          const radius=43+32*i;
          return <g key={i}><circle cx="240" cy="140" r={radius} fill="none" stroke="#96b3a7"/>
            {Array.from({length:count},(_,j)=><circle key={j} cx={240+radius*Math.cos(j*2*Math.PI/count+i)} cy={140+radius*Math.sin(j*2*Math.PI/count+i)} r="5" fill="#377457"/>)}</g>;
        })}
      </svg><Measures values={ [['Proton',String(protons)],['Nơtron của đồng vị minh họa',String(neutrons)],['Số lớp electron',String(shells.length)]] }/>
    </>}
    {selected==='concept-phan-tu'&&<div className="formula-examples"><span>H–O–H</span><span>O=C=O</span><span>Na⁺ · Cl⁻</span></div>}
    {selected==='concept-mol'&&<>
      <label className="lab-control">Đổi từ<select value={mode} className="lab-input" onChange={event=>setMode(event.currentTarget.value)}><option value="mass">Khối lượng (g)</option><option value="volume">Thể tích khí (L, 25 °C, 1 bar)</option></select></label>
      {mode==='mass'&&<label className="lab-control">Chất<select value={compound} className="lab-input" onChange={event=>setCompound(Number(event.currentTarget.value))}>{compounds.map(([name],i)=><option value={i} key={name}>{name}</option>)}</select></label>}
      <Slider label={mode==='mass'?'Khối lượng (g)':'Thể tích (L)'} value={amount} min={0} max={150} step={.1} onChange={setAmount}/>
      <Measures values={ [['Số mol',fmt(moles)+' mol'],['Số hạt',(moles*6.02214076e23).toExponential(3)],['Thể tích nếu ở pha khí',fmt(moles*24.79)+' L']] }/>
    </>}
    {(selected==='concept-axit'||selected==='concept-bazo'||selected==='concept-muoi')&&<div className="indicator-lab">
      <label className="lab-control">Chỉ thị<select className="lab-input" value={indicator} onChange={event=>setIndicator(event.currentTarget.value)}><option value="litmus">Quỳ tím</option><option value="phenol">Phenolphtalein</option></select></label>
      <label className="lab-control">Dung dịch<select className="lab-input" value={solution} onChange={event=>setSolution(event.currentTarget.value)}><option value="neutral">Trung tính</option><option value="acid">Axit</option><option value="base">Bazơ đủ mạnh</option></select></label>
      <span className="indicator-sample" style={{backgroundColor:color}} aria-hidden="true"/>
      <p role="status">{indicator==='litmus'?(solution==='acid'?'Quỳ hóa đỏ':solution==='base'?'Quỳ hóa xanh':'Quỳ giữ màu tím'):(solution==='base'?'Chỉ thị chuyển hồng':'Chỉ thị không màu')}</p>
    </div>}
  </Lab>;
}
