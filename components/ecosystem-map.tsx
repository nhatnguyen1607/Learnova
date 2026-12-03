'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Mark } from './visuals';

type MapItem={id:string;title:string;tone:string;description:string;href:string};
export function EcosystemMap({ items }: { items:MapItem[] }) {
  const [hot,setHot]=useState<string|null>(null);
  const [paused,setPaused]=useState(false);
  const highlighted=items.find(item=>item.id===hot);
  const interact=(item:MapItem)=>({
    onMouseEnter:()=>setHot(item.id),
    onMouseLeave:()=>setHot(value=>value===item.id?null:value),
    onFocus:()=>setHot(item.id),
    onBlur:()=>setHot(value=>value===item.id?null:value),
  });
  return <figure className="ecosystem-map" aria-labelledby="map-title" data-paused={paused}>
    <figcaption className="map-top">
      <span><Mark/><strong id="map-title">Bản đồ môn học</strong></span>
      <div className="flex flex-wrap items-center gap-3"><button className="orbit-pause" type="button" onClick={()=>setPaused(value=>!value)} aria-pressed={paused}>{paused?'Chạy quỹ đạo':'Dừng quỹ đạo'}</button><a href="#mon-hoc">Xem danh mục</a></div>
    </figcaption>
    <div className="map-body">
      <nav className="map-rail" aria-label="Các môn trên bản đồ"><strong>Không gian học</strong><ul>
        {items.map(item=><li className={item.tone} key={item.id}><Link className="map-rail-link" href={item.href} prefetch={false} {...interact(item)}><i/>{item.title}</Link></li>)}
      </ul></nav>
      <div className="map-field">
        <svg className="map-lines" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="400" cy="200" rx="288" ry="148" fill="none" stroke="#a3cca5" strokeOpacity=".42"/>
          <ellipse cx="400" cy="200" rx="242" ry="118" fill="none" stroke="#a3cca5" strokeOpacity=".23" strokeDasharray="4 7"/>
        </svg>
        <span className="orbit-particle orbit-particle-a" aria-hidden="true"/><span className="orbit-particle orbit-particle-b" aria-hidden="true"/>
        <span className="orbit-particle orbit-particle-c" aria-hidden="true"/><span className="orbit-radar" aria-hidden="true"/>
        <div className="map-core" aria-hidden="true"><Mark/><span>Learnova</span></div>
        {items.map((item,index)=><Link className={'map-node map-node-'+index+' '+item.tone} data-hot={hot===item.id} aria-label={item.title+' · '+item.description} key={item.id} href={item.href} prefetch={false} {...interact(item)}><i/>{item.title}</Link>)}
      </div>
    </div>
    <div className="map-bottom"><span><i/>{highlighted ? highlighted.title : 'Toán, Vật lý và Hóa học đang mở'}</span><span>{highlighted?.description ?? 'Chọn một môn trên bản đồ'}</span></div>
  </figure>;
}
