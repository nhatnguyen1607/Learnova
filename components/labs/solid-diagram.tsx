type Vertex = [number, number, number];
type Point = [number, number];
type Edge = { ends: [number, number]; visible: boolean };

const projection = ([x,y,z]: Vertex): Point => [240 + 43*(x+.38*z), 235 - 43*(y+.4*z)];
const stroke = '#62408c';
const hidden = '6 5';

function faceVisible(indices: number[], vertices: Vertex[], center: Vertex) {
  const [a,b,c] = indices.map(i => vertices[i]);
  const u = b.map((v,i) => v-a[i]);
  const v = c.map((value,i) => value-a[i]);
  const normal = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const orientation = Math.sign(normal.reduce((sum,value,i) => sum+value*(a[i]-center[i]),0));
  return orientation*(.38*normal[0]+.4*normal[1]-normal[2]) > 1e-8;
}

function Polyhedron({ shape, side, height, transparent, section }: {
  shape: number; side: number; height: number; transparent: boolean; section: boolean;
}) {
  const half = side/2;
  const triangleCenter = side*Math.sqrt(3)/6;
  const base: Vertex[] = shape === 0
    ? [[-half,0,-half],[half,0,-half],[half,0,half],[-half,0,half]]
    : [[-half,0,-triangleCenter],[half,0,-triangleCenter],[0,0,2*triangleCenter]];
  const vertices: Vertex[] = shape === 0 ? [...base,[0,height,0]]
    : [...base,...base.map(([x,,z]): Vertex => [x,height,z])];
  const faces = shape === 0 ? [[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]
    : [[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]];
  const visible = faces.map(face => faceVisible(face,vertices,[0,height*(shape === 0 ?.25:.5),0]));
  const edges = new Map<string,Edge>();
  faces.forEach((face,faceIndex) => face.forEach((start,i) => {
    const finish = face[(i+1)%face.length];
    const key = [Math.min(start,finish),Math.max(start,finish)].join('-');
    const edge = edges.get(key);
    edges.set(key,{ends:[start,finish],visible:visible[faceIndex] || (edge?.visible ?? false)});
  }));
  const list = [...edges.values()].sort((a,b) => Number(a.visible)-Number(b.visible));
  const sectionScale = shape === 0?.5:1;
  const [centerX,centerY] = projection([0,0,0]);
  return <g>
    {faces.map((face,index) => visible[index] && <polygon key={index}
      points={face.map(i => projection(vertices[i]).join(',')).join(' ')}
      fill={index%2 ? '#d7c6eb' : '#be9fdc'} opacity={transparent?.22:.86}/>)}
    {section && <polygon points={base.map(([x,,z]) => projection([x*sectionScale,height/2,z*sectionScale]).join(',')).join(' ')}
      fill="#eeb080" fillOpacity=".55" stroke="#a75e29" strokeDasharray="4 4"/>}
    {list.map(({ends:[a,b],visible:front}) => {
      const [x1,y1] = projection(vertices[a]), [x2,y2] = projection(vertices[b]);
      return <line key={a+'-'+b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke}
        strokeWidth={front?2.15:1.65} strokeDasharray={front?undefined:hidden}/>;
    })}
    {transparent && <><line x1={centerX} x2={centerX} y1={centerY} y2={projection([0,height,0])[1]}
      stroke="#287050" strokeWidth="2" strokeDasharray="4 4"/><text x={centerX+7} y={centerY-22} fill="#245b45">h</text></>}
  </g>;
}

function RoundSolid({ shape, radius, height, transparent, section }: {
  shape: number; radius: number; height: number; transparent: boolean; section: boolean;
}) {
  const center = 240, bottom = 228, top = bottom-(shape===4?2*radius:height)*35;
  const middle = (top+bottom)/2;
  const rx = radius*35, ry = radius*10;
  const arc = (y:number, scale=1, front=true) =>
    'M'+(center-rx*scale)+' '+y+'a'+rx*scale+' '+ry*scale+' 0 0 '+(front?0:1)+' '+2*rx*scale+' 0';
  const cone = shape===2;
  const globe = shape===4;
  return <g fill="none" stroke={stroke} strokeWidth="2.15">
    {globe ? <circle cx={center} cy={middle} r={rx} fill="#d7c6eb" fillOpacity={transparent?.23:.83}/>
    : <>
      <path fill="#d7c6eb" fillOpacity={transparent?.23:.83}
        d={'M'+(center-rx)+' '+bottom+'L'+(cone?center:center-rx)+' '+top+'H'+(cone?center:center+rx)+'L'+(center+rx)+' '+bottom+'a'+rx+' '+ry+' 0 0 1 '+(-2*rx)+' 0Z'}/>
      <path d={arc(bottom,1,false)} strokeDasharray={hidden} strokeWidth="1.65"/>
      <path d={arc(bottom)}/>
      {!cone && <ellipse cx={center} cy={top} rx={rx} ry={ry} fill="#e6daef" fillOpacity={transparent?.33:.85}/>}
    </>}
    {section && <g stroke="#a75e29">
      <ellipse cx={center} cy={middle} rx={rx*(cone?.5:1)} ry={ry*(cone?.5:1)} fill="#eeb080" fillOpacity=".35" stroke="none"/>
      <path d={arc(middle,cone?.5:1,false)} strokeDasharray={hidden}/><path d={arc(middle,cone?.5:1)}/>
    </g>}
    {transparent && <g stroke="#287050" strokeDasharray="4 4"><path d={'M'+center+' '+top+'V'+bottom+'m0 -'+(globe?radius*35:0)+'h'+rx}/>
      <text x={center+8} y={middle-12} fill="#245b45" stroke="none">{globe?'2r':'h'}</text></g>}
  </g>;
}

export function SolidDiagram({ name, shape, base, height, transparent, section }: {
  name: string; shape: number; base: number; height: number; transparent: boolean; section: boolean;
}) {
  return <figure className="solid-diagram">
    <svg className="scientific-plot" viewBox="0 0 480 300" role="img" aria-label={'Hình chiếu '+name+'. Nét đứt chỉ phần khuất.'}>
      <path d="M52 264H428" stroke="#bacdc0"/>
      {shape < 2 ? <Polyhedron shape={shape} side={base} height={height} transparent={transparent} section={section}/>
        : <RoundSolid shape={shape} radius={base} height={height} transparent={transparent} section={section}/>}
    </svg>
    <figcaption><span className="solid-line" aria-hidden="true"/>Đường nhìn thấy
      {(shape!==4 || section) && <><span className="solid-line is-hidden" aria-hidden="true"/>Cạnh hoặc cung khuất</>}
    </figcaption>
  </figure>;
}