'use client';
import { useState } from 'react';
import { Arrow, Lab, Measures, Slider, fmt } from './controls';
import { SceneView } from './scene-view';
import { SolidDiagram } from './solid-diagram';

const shapes=['Chóp tứ giác đều','Lăng trụ tam giác đều','Hình nón','Hình trụ','Hình cầu'];
export function SolidGeometry() {
  const [shape,setShape]=useState(0),[base,setBase]=useState(2),[height,setHeight]=useState(2.5);
  const [transparent,setTransparent]=useState(false),[section,setSection]=useState(false);
  const disk=Math.PI*base**2,triangle=Math.sqrt(3)*base**2/4;
  const volume=[base**2*height/3,triangle*height,disk*height/3,disk*height,4*Math.PI*base**3/3][shape];
  const lateral=[2*base*Math.hypot(height,base/2),3*base*height,Math.PI*base*Math.hypot(height,base),2*Math.PI*base*height,4*disk][shape];
  const surface=lateral+[base**2,2*triangle,disk,2*disk,0][shape];
  const radius=shape===0?base/Math.sqrt(2):shape===1?base/Math.sqrt(3):base;
  return <Lab title="Khối hình và thiết diện" controls={<>
    <label className="lab-control">Hình khối<select className="lab-input" value={shape} onChange={event=>setShape(Number(event.currentTarget.value))}>{shapes.map((name,i)=><option value={i} key={name}>{name}</option>)}</select></label>
    <Slider label={shape<2?'Cạnh đáy':'Bán kính'} min={.5} max={3} step={.1} value={base} onChange={setBase}/>
    {shape!==4&&<Slider label="Chiều cao" min={.5} max={4} step={.1} value={height} onChange={setHeight}/>}
    <label className="lab-check"><input type="checkbox" checked={transparent} onChange={event=>setTransparent(event.currentTarget.checked)}/> Xuyên thấu và đường cao</label>
    <label className="lab-check"><input type="checkbox" checked={section} onChange={event=>setSection(event.currentTarget.checked)}/> Thiết diện song song đáy</label>
  </>}>
    <SceneView model={{kind:'solid',shape,radius,height,transparent,section}} diagram={
      <SolidDiagram name={shapes[shape]} shape={shape} base={base} height={height} transparent={transparent} section={section}/>}/>
    <Measures values={ [['Thể tích',fmt(volume)+' đv³'],[shape===4?'Diện tích mặt cầu':'Diện tích xung quanh',fmt(lateral)+' đv²'],['Diện tích toàn phần',fmt(surface)+' đv²']] }/>
  </Lab>;
}

export function Circuit3D() {
  const [parallel,setParallel]=useState(false),[closed,setClosed]=useState(true);
  const [voltage,setVoltage]=useState(9),[r1,setR1]=useState(6),[r2,setR2]=useState(9);
  const equivalent=parallel?r1*r2/(r1+r2):r1+r2;
  const current=closed?voltage/equivalent:0;
  const branch1=parallel&&closed?voltage/r1:current;
  const branch2=parallel&&closed?voltage/r2:current;
  const power=branch1**2*r1;
  return <Lab title="Bàn thí nghiệm mạch điện" controls={<>
    <label className="lab-control">Cách mắc<select className="lab-input" value={parallel?'parallel':'series'} onChange={event=>setParallel(event.currentTarget.value==='parallel')}><option value="series">Nối tiếp</option><option value="parallel">Song song</option></select></label>
    <Slider label="Nguồn (V)" min={3} max={24} value={voltage} onChange={setVoltage}/>
    <Slider label="Điện trở đèn R₁ (Ω)" min={2} max={24} value={r1} onChange={setR1}/>
    <Slider label="Điện trở R₂ (Ω)" min={2} max={24} value={r2} onChange={setR2}/>
    <button className={'btn '+(closed?'btn-dark':'btn-ghost')} aria-pressed={closed} onClick={()=>setClosed(value=>!value)}>{closed?'Công tắc đang đóng':'Công tắc đang mở'}</button>
  </>}>
    <SceneView model={{kind:'circuit',parallel,current,power}} diagram={
      <svg className="scientific-plot" viewBox="0 0 480 300" role="img" aria-label={parallel?'Sơ đồ mạch song song':'Sơ đồ mạch nối tiếp'}>
        <g stroke="#497260" strokeWidth="3" fill="none"><path d="M88 205V75H160M225 75H388V205H245m-42 0H88"/>
          <path d={closed?'M160 75h65':'M160 75l65 -27'}/><path d="M203 183v44m42-33v22"/>
          {parallel&&<path d="M88 140h115m54 0h131"/>}</g>
        <circle cx={parallel?230:301} cy={parallel?140:75} r="22" fill={power>0?'#f6d284':'#e5eae0'} stroke="#946c44" strokeWidth="2"/>
        <path d={parallel?'m216 126 28 28m0-28-28 28':'m287 61 28 28m0-28-28 28'} stroke="#946c44" strokeWidth="2"/>
        <rect x={parallel?277:357} y={parallel?64:127} width={parallel?57:61} height="23" rx="4" fill="#ecdcc9" stroke="#946c44"/>
        <g fill="#274a3b" fontSize="15" fontWeight="800"><text x="203" y="248">{voltage} V</text><text x="100" y="59">I = {fmt(current)} A</text><text x="272" y="180">R₁ / R₂</text></g>
      </svg>}/>
    <Measures values={ [['Điện trở tương đương',fmt(equivalent)+' Ω'],['Ampe kế tổng',fmt(current)+' A'],['Dòng qua R₁ / R₂',fmt(branch1)+' / '+fmt(branch2)+' A'],['Vôn kế tại đèn',fmt(branch1*r1)+' V'],['Công suất đèn',fmt(power)+' W']] }/>
    <p className="lab-tip">Mô hình giả thiết các điện trở không đổi. Độ sáng minh họa công suất của đèn R₁.</p>
  </Lab>;
}

export function MagneticForce() {
  const [grip,setGrip]=useState(false),[coil,setCoil]=useState(false);
  const [current,setCurrent]=useState(1),[field,setField]=useState(1);
  return <Lab title="Chiều từ trường và lực từ" controls={<>
    <label className="lab-control">Quy tắc<select className="lab-input" value={grip?'right':'left'} onChange={event=>setGrip(event.currentTarget.value==='right')}><option value="left">Bàn tay trái · lực từ</option><option value="right">Nắm tay phải · từ trường</option></select></label>
    <button className="btn btn-ghost" onClick={()=>setCurrent(value=>-value)}>Đảo chiều dòng điện</button>
    {grip?<label className="lab-check"><input type="checkbox" checked={coil} onChange={event=>setCoil(event.currentTarget.checked)}/> Minh họa ống dây</label>:<button className="btn btn-ghost" onClick={()=>setField(value=>-value)}>Đảo cực N–S</button>}
  </>}>
    <SceneView default3D model={{kind:'magnetic',field,current,grip,coil}} diagram={
      <svg className="scientific-plot" viewBox="0 0 480 300" role="img" aria-label="Sơ đồ phương và chiều của từ trường, dòng điện và lực">
        {grip?<><path d={coil?'M240 42v208m-64-104c0-22 128-22 128 0s-128 22-128 0m0 35c0-22 128-22 128 0s-128 22-128 0':'M240 42v208m-83-84c0-24 166-24 166 0s-166 24-166 0'} stroke="#5977a3" strokeWidth="3" fill="none"/>
          <Arrow from={[236,165]} to={[236,165-current*65]} label={coil?"B":"I"} color={coil?"#3b60a0":"#ad621f"}/><Arrow from={[240,184]} to={[240+current*53,184]} label={coil?"I":"B"} color={coil?"#ad621f":"#3b60a0"}/>
        </>:<><rect x="62" y="107" width="60" height="82" rx="8" fill={field===1?'#b45364':'#526c9f'}/><rect x="358" y="107" width="60" height="82" rx="8" fill={field===1?'#526c9f':'#b45364'}/>
          <text x="82" y="156" fill="white">{field===1?'N':'S'}</text><text x="382" y="156" fill="white">{field===1?'S':'N'}</text>
          <Arrow from={[240,149]} to={[240+field*85,149]} label="B" color="#375e9b"/>
          <Arrow from={[240,149]} to={[240,149-field*current*90]} label="F" color="#287653"/>
          <text x="218" y="236" fill="#9a4d23" fontSize="18">{current===1?'⊙ I':'⊗ I'}</text>
        </>}
      </svg>}/>
    <div className="hand-key">
      <strong>{grip ? 'Làm theo bàn tay phải' : 'Làm theo bàn tay trái'}</strong>
      <ul>{grip ? <>
        <li><b>Ngón cái</b> chỉ {coil ? 'chiều B trong lòng ống dây' : 'chiều dòng điện I chạy trong dây thẳng'}.</li>
        <li><b>Bốn ngón khum</b> theo {coil ? 'chiều dòng điện I chạy quanh vòng dây' : 'chiều đường sức từ B quanh dây'}.</li>
      </> : <>
        <li><b>Lòng bàn tay</b> đón đường sức B màu xanh lam.</li>
        <li><b>Bốn ngón duỗi</b> theo dòng điện I màu cam.</li>
        <li><b>Ngón cái choãi ra</b> chỉ lực từ F màu xanh lá.</li>
      </>}</ul>
      <p className="lab-tip">Kéo để xoay mô hình. Đảo chiều ở bảng điều khiển rồi thử đặt tay lại.</p>
    </div>
  </Lab>;
}
