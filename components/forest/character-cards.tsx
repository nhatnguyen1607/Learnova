'use client';

import { CHARACTERS,characterIds,skinTones,type CharacterId } from '@/lib/forest/characters';

function Portrait({id,skin}:{id:CharacterId;skin:number}) {
  const {hair,jacket,trim}=CHARACTERS[id];
  return <svg viewBox="0 0 58 58" aria-hidden="true" focusable="false">
    <path d="M5 58c0-12 10-18 24-18s24 6 24 18" fill={jacket}/>
    {id==='vy'&&<path d="M15 24q-12 11-5 25l7-2 4-19m22-4q12 11 5 25l-7-2-4-19" fill={hair}/>}
    {id==='linh'&&<rect x="8" y="12" width="42" height="33" rx="14" fill={hair}/>}
    <ellipse cx="29" cy="28" rx="17" ry="18" fill={skinTones[skin]}/>
    <path d={id==='an'?'M12 30C7 14 17 8 28 8l4-3 4 5c8 1 12 6 11 18l-7-9-8 5 1-6-14 7-3-1z':id==='bao'?'M12 30C8 12 19 7 29 7s21 6 18 22l-6-9-7-5c-5 7-12 9-18 10z':'M12 30C7 12 19 8 29 8s22 6 17 23l-5-8c-7-1-10-5-13-9-2 6-8 10-13 11z'} fill={hair}/>
    {id==='linh'&&<path d="M7 22q2-5 7-7l4-9q11-4 23 0l3 9 7 8q-22-6-44-1z" fill="#d9c993" stroke="#888755" strokeWidth="1"/>}
    {id==='vy'&&<path d="M13 20q1-7 10-7-1 9-10 7z" fill="#93be78"/>}
    <path d="M23 37q6 6 12 0" fill="none" stroke="#774438" strokeWidth="1.5" strokeLinecap="round"/>
    {[21,37].map(x=><g key={x}><ellipse cx={x} cy="29" rx="2.6" ry="3.2" fill="#2f2926"/><circle cx={x-.7} cy="28" r=".9" fill="#fffaf0"/><ellipse cx={x} cy="34.8" rx="3.2" ry="1.2" fill="#b95256" opacity=".55"/></g>)}
    {id==='bao'&&<path d="M16 29a5 5 0 1 0 10 0 5 5 0 1 0-10 0m16 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0m-6 0h6" fill="none" stroke="#423740" strokeWidth="1.15"/>}
    {id==='bao'?<path d="M15 50l22 8" stroke="#414e62" strokeWidth="3.5"/>:<path d="M17 45q12 6 24 0l-4 7q-9 4-19-1z" fill={trim}/>}
  </svg>;
}

export function CharacterCards({value,skin,change,disabled}:{value:CharacterId;skin:number;change:(id:CharacterId)=>void;disabled?:boolean}) {
  return <fieldset className="forest-characters" disabled={disabled}>
    <legend>Chọn nhân vật</legend>
    <div className="forest-character-grid">
      {characterIds.map(id=><button type="button" className="forest-character" key={id}
        aria-pressed={id===value} onClick={()=>change(id)}>
        <Portrait id={id} skin={skin}/>
        <span><strong>{CHARACTERS[id].name}</strong><small>{CHARACTERS[id].description}</small>
          {id===value&&<span className="forest-character-selected">Đang chọn</span>}</span>
      </button>)}
    </div>
  </fieldset>;
}
