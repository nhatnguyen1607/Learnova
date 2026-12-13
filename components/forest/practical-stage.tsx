'use client';

import { useEffect,useMemo,useRef,useState,type ReactNode } from 'react';
import { useThree,type ThreeEvent } from '@react-three/fiber';
import { CanvasTexture,Plane,SRGBColorSpace,Vector3 } from 'three';
import { boxFits,clamp,mirrorAngle,packingItems,packLimit,packMass,toggleBit } from '@/lib/forest/practical';

export type Point=[number,number,number];
type Props={id:number;values:number[];locked:boolean;apply:(index:number,value:number)=>void;report:(text:string)=>void};
type DragEvent=ThreeEvent<PointerEvent>;
const table='#496455',sand='#d6ae70',pale='#c2d6bb',dark='#253c33',wood='#ad8266';
const colors=['#c6ad72','#a5c1b1','#90b5c4','#c48b73'];
const horizontal=new Plane(new Vector3(0,1,0),-.52);
const upright=new Plane(new Vector3(0,0,1),-.39);
const grams=(mass:number)=>mass.toLocaleString('vi-VN')+' g';

export function Block({at,size,color,rotation=0}:{at:Point;size:Point;color:string;rotation?:number}) {
  return <mesh position={at} rotation={[0,0,rotation]}><boxGeometry args={size}/><meshStandardMaterial color={color}/></mesh>;
}
export function Knob({at,r=.13,color=sand}:{at:Point;r?:number;color?:string}) {
  return <mesh position={at}><sphereGeometry args={[r,18,10]}/><meshStandardMaterial color={color}/></mesh>;
}
function Segment({a,b,color,width=.035,z=0}:{a:[number,number];b:[number,number];color:string;width?:number;z?:number}) {
  return <Block at={[(a[0]+b[0])/2,(a[1]+b[1])/2,z]} size={[Math.hypot(b[0]-a[0],b[1]-a[1]),width,width]}
    color={color} rotation={Math.atan2(b[1]-a[1],b[0]-a[0])}/>;
}

export function Plaque({text,at,width=1.12,height=.24}:{text:string;at:Point;width?:number;height?:number}) {
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.height=104;canvas.width=Math.round(104*width/height);
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#263f34';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#fff3d4';ctx.font='700 53px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(text,canvas.width/2,52,canvas.width-16);
    }
    const tex=new CanvasTexture(canvas);
    tex.colorSpace=SRGBColorSpace;
    return tex;
  },[text,width,height]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <sprite position={at} scale={[width,height,1]} raycast={()=>null}><spriteMaterial map={texture}/></sprite>;
}

export function Target({name,at,children,locked,action}:{name:string;at:Point;children:ReactNode;locked:boolean;action:()=>void}) {
  const canvas=useThree(state=>state.gl.domElement);
  useEffect(()=>()=>{canvas.style.cursor='';},[canvas]);
  return <group name={name} position={at}
    onPointerOver={event=>{if(!locked){event.stopPropagation();canvas.style.cursor='pointer';}}}
    onPointerOut={()=>{canvas.style.cursor='';}}
    onClick={event=>{if(!locked){event.stopPropagation();action();}}}>{children}</group>;
}

export function DragHandle({name,at,plane,locked,children,onSlide,onDrop,onCancel}:{
  name:string;at:Point;plane:Plane;locked:boolean;children:ReactNode;
  onSlide:(point:Vector3)=>void;onDrop:(point:Vector3,tapped:boolean)=>void;onCancel?:()=>void;
}) {
  const active=useRef<{id:number;x:number;y:number;offset:Vector3}|null>(null);
  const point=useMemo(()=>new Vector3(),[]);
  const canvas=useThree(state=>state.gl.domElement);
  useEffect(()=>()=>{canvas.style.cursor='';},[canvas]);
  const target=(event:DragEvent)=>event.target as unknown as Pick<Element,'setPointerCapture'|'releasePointerCapture'|'hasPointerCapture'>;
  function read(event:DragEvent) {
    const gesture=active.current;
    return gesture&&event.ray.intersectPlane(plane,point)?.add(gesture.offset);
  }
  function cancel(event:DragEvent) {
    if(active.current?.id!==event.pointerId) return;
    active.current=null;
    canvas.style.cursor='';
    onCancel?.();
  }
  return <group name={name} position={at}
    onPointerOver={event=>{if(!locked){event.stopPropagation();canvas.style.cursor=active.current?'grabbing':'grab';}}}
    onPointerOut={()=>{if(!active.current)canvas.style.cursor='';}}
    onPointerDown={event=>{
      if(locked||event.button!==0||active.current||!event.ray.intersectPlane(plane,point)) return;
      event.stopPropagation();
      active.current={id:event.pointerId,x:event.clientX,y:event.clientY,offset:new Vector3(...at).sub(point)};
      target(event).setPointerCapture(event.pointerId);canvas.style.cursor='grabbing';
    }}
    onPointerMove={event=>{
      if(active.current?.id!==event.pointerId) return;
      event.stopPropagation();
      const position=read(event);
      if(!locked&&position) onSlide(position);
    }}
    onPointerUp={event=>{
      const gesture=active.current;
      if(gesture?.id!==event.pointerId) return;
      event.stopPropagation();
      const result=read(event);
      active.current=null;
      if(target(event).hasPointerCapture(event.pointerId)) target(event).releasePointerCapture(event.pointerId);
      canvas.style.cursor='';
      if(!locked&&result) onDrop(result,Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<6);
      else onCancel?.();
    }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}>{children}</group>;
}

function Packing({id,values,locked,apply,report}:Props) {
  const hasTools=id===3;
  const [loaded,setLoaded]=useState(()=>packingItems.map(()=>!hasTools&&values[0]===500));
  const [drag,setDrag]=useState<{item:number;at:Point}|null>(null);
  const mass=packMass(loaded);
  const items=hasTools?packingItems.slice(0,1):packingItems;
  const measured=hasTools?(loaded[0]?1250:0):mass;
  return <>
    <Block at={[0,.13,-.55]} size={[3.1,.3,1.36]} color="#617d70"/>
    <Block at={[0,.34,-.55]} size={[3.35,.11,1.45]} color="#a9bbad"/>
    <Plaque text="BÀN CÂN" at={[0,.15,.27]}/>
    {items.map((item,i)=>{
      const x=hasTools?-.58:(i-1.5)*1.17;
      const at:Point=drag?.item===i?drag.at:loaded[i]?[hasTools?0:x*.69,.54,-.55]:[x,.53,1.04];
      const size:Point=i===0?[.43,.25,.85]:i===1?[.69,.17,.51]:i===2?[.78,.22,.69]:[.74,.37,.68];
      return <DragHandle key={item.name} name={'packing-item-'+i} at={at} plane={horizontal} locked={locked}
        onSlide={point=>setDrag({item:i,at:[clamp(point.x,-2.85,2.85),.66,clamp(point.z,-1.3,1.45)]})}
        onCancel={()=>setDrag(null)} onDrop={(point,tapped)=>{
          setDrag(null);
          const isOn=tapped?!loaded[i]:Math.abs(point.x)<1.72&&point.z> -1.32&&point.z<.19;
          const next=loaded.map((v,j)=>i===j?isOn:v);
          setLoaded(next);
          if(hasTools){
            if(isOn){apply(0,2);report('Cân đọc '+grams(item.mass)+'.');}
          }else{
            const total=packMass(next);
            apply(0,packLimit-total);
            report('Bàn cân '+grams(total)+' · Còn '+grams(packLimit-total)+' tải trống · '+next.filter(Boolean).length+'/4 món');
          }
        }}>
        <Block at={[0,0,0]} size={size} color={colors[i]}/>
        <Block at={[0,size[1]/2+.02,0]} size={[size[0]*.92,.04,.095]} color="#635e4c"/>
        <Plaque text={item.name} at={[0,.36,.06]} width={1}/>
      </DragHandle>;
    })}
    <Plaque at={[0,1.42,-.95]} text={grams(measured)} width={1.42} height={.31}/>
    {hasTools&&['Thước dây','Đồng hồ','Lực kế'].map((name,i)=><Target key={name} name={'measuring-tool-'+i}
      at={[(i-.45)*1.35,.19,1.27]} locked={locked} action={()=>{apply(0,[1,3,4][i]);report(name+' đã chọn.');}}>
      <Block at={[0,0,0]} size={[.88,.19,.46]} color={values[0]===[1,3,4][i]?sand:dark}/>
      <Plaque text={name} at={[0,.33,.06]} width={.95}/>
    </Target>)}
  </>;
}

const brackets=[[-1.34,.38],[1.34,1.98],[-1.34,1.98],[1.34,.38]] as const;
function Brace({values,locked,apply,report}:Props) {
  const [drag,setDrag]=useState<Point|null>(null);
  const [load,setLoad]=useState(false);
  const placement=values[0],mounted=placement===1||placement===2;
  const displacement=load?(mounted?.1:.44):0;
  const origin:Point=placement?[displacement/2,1.18,.32]:[.04,.23,.98];
  const chosen=drag??origin;
  const angle=drag?0:placement===1?.54:placement===2?-.54:0;
  return <>
    <Segment a={[-1.34,.38]} b={[-1.34+displacement,1.98]} color={wood} width={.15}/>
    <Segment a={[1.34,.38]} b={[1.34+displacement,1.98]} color={wood} width={.15}/>
    <Block at={[displacement,1.98,0]} size={[2.83,.15,.15]} color={wood}/>
    <Block at={[0,.38,0]} size={[2.83,.15,.15]} color={wood}/>
    {brackets.map(([x,y],i)=><Knob key={i} at={[x+(y>1?displacement:0),y,.14]} r={.13} color={i<2?sand:'#86bcae'}/>)}
    <DragHandle name="brace-beam" at={chosen} plane={upright} locked={locked}
      onSlide={point=>setDrag([point.x,point.y,.39])} onCancel={()=>setDrag(null)}
      onDrop={(point,tapped)=>{
        setDrag(null);
        if(tapped&&placement){apply(0,0);report('Đã tháo thanh giằng.');return;}
        if(Math.abs(point.x)>1.84||point.y<.35||point.y>2.28){report('Thanh chưa vào khớp. Kéo tới một góc khung.');return;}
        const corner=brackets.findIndex(([x,y])=>Math.hypot(point.x-x,point.y-y)<.83);
        const next=corner<0?3:corner<2?1:2;
        apply(0,next);
        report(next===3?'Thanh đặt ngang. Bấm quả nặng để so độ lệch.':'Đã gài hai đầu thanh vào cặp khớp. Bấm quả nặng để thử.');
      }}>
      <Block at={[0,0,0]} size={[placement&& !drag ? 3.08:1.92,.145,.18]} color="#e4be84" rotation={angle}/>
      {!placement&&!drag&&<Plaque text="THANH GIẰNG" at={[0,.29,.15]} width={1.4}/>}
    </DragHandle>
    <Target name="wind-weight" at={[2.11,.54,.43]} locked={locked} action={()=>{
      setLoad(!load);
      report(load?'Đã bỏ tải thử.':mounted?'Có giằng chéo · Khung lệch 2 cm':'Thử cùng tải · Khung lệch 9 cm');
    }}>
      <Knob at={[0,0,0]} r={.24} color={load?'#efc68e':'#84a49b'}/>
      <Plaque text="THỬ TẢI" at={[0,.42,0]} width={.86}/>
    </Target>
  </>;
}

function Mirror({values,locked,apply,report}:Props) {
  const pivot=.67,r=1.54,angle=values[0],theta=angle*Math.PI/180;
  const base=55*Math.PI/180,tilt=base-theta;
  const outgoing=theta-tilt;
  const point=(a:number,d:number):[number,number]=>[d*Math.sin(a),pivot+d*Math.cos(a)];
  const handle=point(theta,r);
  function turn(p:Vector3) {
    const next=mirrorAngle(p.x,p.y-pivot);
    apply(0,next);
    report('Góc với pháp tuyến '+next+'°'+(next===55?' · Tia đã tới bảng.':''));
  }
  return <>
    <Block at={[0,.26,0]} size={[4.6,.5,1.3]} color="#577769"/>
    <Block at={[0,pivot,0]} size={[2.63,.10,.43]} color="#b4cbc4" rotation={tilt}/>
    {[.2,.38,.56,.74,.92].map(d=><Block key={d} at={[-d*Math.sin(tilt),pivot+d*Math.cos(tilt),.13]}
      size={[.024,.102,.025]} color="#aacfbc" rotation={tilt}/>)}
    <Segment a={point(-base,2)} b={[0,pivot]} color="#ffce83" z={.12}/>
    <Segment a={[0,pivot]} b={point(outgoing,2)} color="#abdcc7" z={.12}/>
    <Block at={[1.7,1.83,0]} size={[.13,.69,.62]} color={angle===55?'#d7e5ae':'#729a8a'}/>
    {Array.from({length:18},(_,i)=><Segment key={i} a={point(i*Math.PI/36,r)} b={point((i+1)*Math.PI/36,r)} color="#88a898" width={.022} z={.39}/>)}
    {[0,30,60,90].map(mark=>{
      const p=point(mark*Math.PI/180,r+.29);
      return <Plaque key={mark} at={[...p,.43]} text={mark+'°'} width={.36} height={.16}/>;
    })}
    <DragHandle name="mirror-handle" at={[...handle,.39]} plane={upright} locked={locked} onSlide={turn} onDrop={turn}>
      <Knob at={[0,0,0]} r={.19}/>
    </DragHandle>
  </>;
}

function Vessel({id,values,locked,apply,report}:Props) {
  const [submerged,setSubmerged]=useState(false);
  const [drag,setDrag]=useState<Point|null>(null);
  const water=id===12?values[0]/1800:(submerged?76:58)/100;
  const waterHeight=.18+1.69*water;
  const ring:Point=[.88,waterHeight,.39];
  function place(point:Vector3) {
    const next=clamp(Math.round((point.y-.18)*36/1.69)*50,0,1800);
    apply(0,next);report('Mực nước '+next.toLocaleString('vi-VN')+' mL.');
  }
  const stone:Point=drag??(submerged?[0,.29,.12]:[-1.48,.22,.78]);
  return <>
    <Block at={[0,.12,0]} size={[2.6,.22,1.22]} color="#72968a"/>
    <mesh position={[0,1.13,0]}><cylinderGeometry args={[.77,.71,1.9,32,1,true]}/>
      <meshStandardMaterial color="#c4d9ca" transparent opacity={.34} depthWrite={false} side={2}/></mesh>
    {waterHeight>.19&&<mesh position={[0,(waterHeight+.19)/2,0]}><cylinderGeometry args={[.71,.68,waterHeight-.19,28]}/>
      <meshStandardMaterial color="#6aadaf" transparent opacity={.72}/></mesh>}
    {Array.from({length:10},(_,i)=><Block key={i} at={[.34,.18+i*1.69/9,.68]}
      size={[i%3===0?.34:.20,.027,.045]} color="#d1e3cd"/>)}
    {id===12?<DragHandle name="measure-ring" at={ring} plane={upright} locked={locked} onSlide={place} onDrop={place}>
      <Knob at={[0,0,0]} r={.18}/>
    </DragHandle>:<DragHandle name="sample-stone" at={stone} plane={horizontal} locked={locked}
      onSlide={p=>setDrag([clamp(p.x,-2.55,2.55),.42,clamp(p.z,-1.1,1.35)])} onCancel={()=>setDrag(null)}
      onDrop={(p,tapped)=>{
        setDrag(null);
        const next=tapped?!submerged:Math.hypot(p.x,p.z)<.75;
        setSubmerged(next);
        report(next?'Sau khi thả sỏi · 76 mL. Khối lượng mẫu 45 g.':'Trước khi thả sỏi · 58 mL.');
      }}>
      <Knob at={[0,0,0]} r={.2} color="#b3ae82"/>
    </DragHandle>}
    <Plaque text={id===12?'VẠCH CHIA mL':submerged?'76 mL':'58 mL'} at={[0,2.31,0]}/>
  </>;
}

function Circuit({id,values,locked,apply,report}:Props) {
  const [opened,setOpened]=useState(id===35&&values[0]===1);
  const radio=id===37;
  const code=Math.max(0,values[0]).toString(2).padStart(3,'0');
  const count=radio?3:2;
  return <>
    <Block at={[0,.17,0]} size={[4.4,.35,2.2]} color="#3c5a52"/>
    {Array.from({length:count},(_,i)=>{
      const x=(i-(count-1)/2)*1.29,on=radio?code[i]==='1':!(i===0&&opened);
      const label=radio?'Bit '+(i+1):'Nhánh '+(i===0?'A':'B');
      const model=<>
        <Knob at={[0,.64,-.45]} r={.21} color={on?'#ffe2a1':'#688276'}/>
        <Block at={[0,.44,.31]} size={[.6,.19,.62]} color={on?'#739383':dark}/>
        <Block at={[0,.56,.27]} size={[.4,.18,.36]} color={on?'#e1bd81':'#91b3a4'} rotation={on?-.17:.17}/>
        <Plaque text={label} at={[0,.84,.55]} width={.76}/>
      </>;
      return radio||i===0?<Target key={i} name={radio?'radio-bit-'+i:'switch-a'} at={[x,0,0]} locked={locked} action={()=>{
        if(radio){
          const next=toggleBit(values[0],i);
          apply(0,next);report('Mã đang gửi · '+next.toString(2).padStart(3,'0'));
        }else{
          setOpened(!opened);
          apply(0,opened?0:1);
          report(opened?'Công tắc A đóng. Cả hai bóng đang sáng.':'Nhánh A đã ngắt. Quan sát bóng B.');
        }
      }}>{model}</Target>:<group key={i} position={[x,0,0]}>{model}</group>;
    })}
  </>;
}

function Boxes({values,locked,apply,report}:Props) {
  const [rotated,setRotated]=useState(false);
  const [drag,setDrag]=useState<Point|null>(null);
  const fitted=values[0]===2&&boxFits(1,rotated);
  return <>
    {[-1.32,1.32].map((x,i)=>{
      const w=i===0?1.64:1.92,h=.36,d=i===0?.84:.8;
      return <group key={i} position={[x,0,-.47]}>
        <Block at={[0,.15,0]} size={[w+.13,.17,d+.13]} color={dark}/>
        {[-1,1].map(side=><group key={side}>
          <Block at={[0,h/2,side*d/2]} size={[w+.13,h,.1]} color={wood}/>
          <Block at={[side*w/2,h/2,0]} size={[.1,h,d+.1]} color={wood}/>
        </group>)}
        <Plaque text={'HỘP '+(i===0?'A':'B')} at={[0,.68,0]} width={.82}/>
      </group>;
    })}
    <DragHandle name="test-parcel" at={drag??(fitted?[1.32,.39,-.47]:[0,.42,.96])} plane={horizontal} locked={locked}
      onSlide={p=>setDrag([clamp(p.x,-2.72,2.72),.43,clamp(p.z,-1.3,1.44)])} onCancel={()=>setDrag(null)}
      onDrop={p=>{
        setDrag(null);
        if(Math.abs(p.z+.47)>.63||Math.abs(p.x)<.39){apply(0,0);report('Kéo kiện vào lòng hộp A hoặc B.');return;}
        const box=p.x<0?0:1,okay=boxFits(box,rotated);
        apply(0,box===0?1:okay?2:0);
        report((box===0?'Hộp A':'Hộp B')+(okay?' · Kiện lọt vào lòng hộp.':' · Mép kiện vướng thành hộp.'));
      }}>
      <group rotation={[0,rotated?Math.PI/2:0,0]}><Block at={[0,0,0]} size={[1.81,.42,.56]} color={sand}/></group>
    </DragHandle>
    <Target name="turn-parcel" at={[2.13,.35,1.13]} locked={locked} action={()=>{
      setRotated(!rotated);apply(0,0);report(rotated?'Đã đưa kiện về hướng ban đầu.':'Đã xoay kiện 90°. Kéo lại vào hộp để so.');
    }}><Knob at={[0,0,0]}/><Plaque text="XOAY 90°" at={[0,.35,0]}/></Target>
  </>;
}

function Coordinates({values,locked,apply,report}:Props) {
  return <>
    {Array.from({length:25},(_,i)=>{
      const column=i%5+1,row=Math.floor(i/5)+1;
      const selected=values[0]===column&&values[1]===row;
      return <Target key={i} name={'map-cell-'+column+'-'+row} at={[(column-3)*.69,.06,(3-row)*.58]}
        locked={locked} action={()=>{apply(0,column);apply(1,row);report('Đã đặt chốt tại ('+column+', '+row+').');}}>
        <Block at={[0,0,0]} size={[.662,.22,.55]} color={selected?sand:i%2===0?'#829874':'#728e69'}/>
        {selected&&<Knob at={[0,.32,0]} r={.105}/>}
        {column===2&&row===2&&<Plaque text="GỐC" at={[0,.45,0]} width={.51} height={.17}/>}
      </Target>;
    })}
    <Plaque text="BẮC" at={[0,.5,-1.64]} width={.64}/>
    <Plaque text="ĐÔNG" at={[1.96,.40,0]} width={.77}/>
  </>;
}
export function PracticalStage(props:Props) {
  const {id}=props;
  return <group>
    <Block at={[0,-.17,0]} size={[6,.25,3.55]} color={table}/>
    {(id===3||id===4)&&<Packing {...props}/>}
    {id===6&&<Brace {...props}/>}
    {(id===12||id===15)&&<Vessel {...props}/>}
    {id===31&&<Mirror {...props}/>}
    {(id===35||id===37)&&<Circuit {...props}/>}
    {id===43&&<Boxes {...props}/>}
    {id===46&&<Coordinates {...props}/>}
  </group>;
}
