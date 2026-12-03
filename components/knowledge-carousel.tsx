'use client';
import { useEffect,useState } from 'react';
const cards=[
  ['Vật lý','Ở đỉnh cú ném','Vận tốc đứng bằng 0. Vận tốc ngang giữ nguyên nếu bỏ qua lực cản.','Quỹ đạo ném xiên'],
  ['Toán','Độ dốc tại một điểm','Khi hai điểm trên đồ thị tiến sát nhau, độ dốc cát tuyến tiến đến đạo hàm.','Đồ thị và tiếp tuyến'],
  ['Hóa học','Nguyên tử được bảo toàn','Phản ứng sắp xếp lại các nguyên tử. Hệ số cân bằng giữ số nguyên tử mỗi nguyên tố bằng nhau.','Hai phân tử hiđro và một phân tử oxy tạo hai phân tử nước'],
  ['Vật lý','Ba phương vuông góc','Với dây dẫn vuông góc từ trường, lực từ vuông góc với cả chiều dòng điện lẫn từ trường.','Vectơ dòng điện, từ trường và lực từ'],
] as const;

export function KnowledgeCarousel() {
  const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[reduced,setReduced]=useState(true);
  function advance(offset:number){setIndex(current=>(current+offset+cards.length)%cards.length);}
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(media.matches);
    update(); media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    if(paused||hovered||focused||reduced)return;
    const timer=window.setInterval(()=>setIndex(current=>(current+1)%cards.length),5500);
    return ()=>window.clearInterval(timer);
  },[paused,hovered,focused,reduced]);
  const [subject,title,detail,label]=cards[index];
  return <div className="auth-figure knowledge-carousel" role="region" aria-label="Kiến thức nổi bật"
    onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
    onFocus={()=>setFocused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false);}}
    onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();advance(event.key==='ArrowLeft'?-1:1);}}}>
    <div className="knowledge-slide" key={index} aria-live={paused||focused?'polite':'off'}>
      <svg viewBox="0 0 420 255" role="img" aria-label={label}>
        <defs><pattern id="knowledge-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0v30" fill="none" stroke="#9fc3ad" opacity=".23"/></pattern></defs>
        <rect width="420" height="255" fill="url(#knowledge-grid)"/>
        <g fill="none" stroke="#d5f99c" strokeWidth="3">
          {index===0&&<><path d="M53 196Q207-95 367 196"/><path d="M210 51h83l-10-8m10 8-10 8" stroke="#9bd6ed"/><circle cx="210" cy="51" r="6" fill="#d5f99c"/></>}
          {index===1&&<><path d="M68 44v154h294M97 110Q175 268 336 70"/><path d="m171 221 162-153" stroke="#dcc4f8"/><circle cx="275" cy="122" r="6" fill="#dcc4f8"/></>}
          {index===2&&<><path d="M72 104h43M161 104h55M77 164h43M246 134h42m-8-7 8 7-8 7 M322 111l22 22 22-22M322 177l22 22 22-22" stroke="#d6e9df"/>
            {[72,115,77,120,322,366,322,366].map((x,i)=><circle key={i} cx={x} cy={i<2?104:i<4?164:i<6?111:177} r="10" fill="#f0faf4"/>)}
            {[161,216,344,344].map((x,i)=><circle key={i} cx={x} cy={i<2?104:i===2?133:199} r="13" fill="#d87686" stroke="#d87686"/>)}</>}
          {index===3&&<><path d="M209 141h115l-11-8m11 8-11 8" stroke="#96bdf0"/><path d="M209 141V56l-8 11m8-11 8 11"/><path d="m209 141-83 61 4-14m-4 14 14-2" stroke="#f0c687"/></>}
        </g>
        {index===3&&<g fill="#ecf8ed" fontSize="18" fontWeight="800"><text x="331" y="147">B</text><text x="220" y="68">F</text><text x="106" y="220">I</text></g>}
        {index===2&&<text x="52" y="226" fill="#e9f6eb" fontSize="17">2H₂ + O₂ → 2H₂O</text>}
      </svg>
      <p className="knowledge-subject">{subject}</p><h2>{title}</h2><p>{detail}</p>
    </div>
    <div className="knowledge-controls">
      <button type="button" aria-label="Chủ đề trước" onClick={()=>advance(-1)}>←</button>
      {cards.map(([,, ,name],i)=><button type="button" key={name} aria-label={name} aria-pressed={i===index} onClick={()=>setIndex(i)}>{i+1}</button>)}
      <button type="button" aria-label="Chủ đề sau" onClick={()=>advance(1)}>→</button>
      {!reduced&&<button type="button" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?'Tự chạy':'Tạm dừng'}</button>}
    </div>
    <p className="auth-highlight">Tiến độ và mục đang xem đồng bộ theo tài khoản khi đổi thiết bị.</p>
  </div>;
}
