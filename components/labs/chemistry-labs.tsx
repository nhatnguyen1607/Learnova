'use client';
import { useState } from 'react';
import { reactionCategories, reactions } from '@/lib/chemistry-reactions';
import { concepts } from '@/lib/study-items';
import { carbon, elementById } from '@/lib/periodic-table';
import { useStudyItem } from '@/components/study-view';
import { Lab, Measures, Slider, fmt } from './controls';
import { PeriodicLab } from './periodic-lab';
import { ReactionExperiment } from './reaction-experiment';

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

const compounds=[['Nước',18.015],['CO₂',44.01],['O₂',31.998],['NaCl',58.44]] as const;
export function ChemistryBasics({ initial }: { initial:string }) {
  const [selected,select]=useStudyItem('khai-niem-hoa-hoc',initial);
  const [compound,setCompound]=useState(0),[amount,setAmount]=useState(18);
  const [mode,setMode]=useState('mass'),[indicator,setIndicator]=useState('litmus'),[solution,setSolution]=useState('neutral');
  const element = selected === 'concept-nguyen-tu' ? carbon : elementById.get(selected);
  const moles=amount/(mode==='mass'?compounds[compound][1]:24.79);
  const color=indicator==='litmus'?(solution==='acid'?'#c6536a':solution==='base'?'#3c70c2':'#885abb'):(solution==='base'?'#d64f9a':'#e9f2ee');
  const note=concepts.find(([id])=>id===selected)??concepts[0];
  return <div className="chemistry-basics"><Lab title="Khái niệm và công cụ Hóa học" controls={<ul className="chemistry-concepts" aria-label="Các khái niệm Hóa học">
    {concepts.map(([id,label])=><li key={id}><button type="button" aria-pressed={note[0]===id} onClick={() => { if (note[0] !== id) select(id); }}>{label}</button></li>)}
  </ul>}>
    {!element && <h3>{note[1]}</h3>}<p className="chemistry-concept-description">{note[2]}</p>
    {element && <PeriodicLab element={element} onSelect={select}/>}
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
  </Lab></div>;
}
