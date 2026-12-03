import { mixReactionColor } from '@/lib/reaction-amounts';
import { solidVisual, type SolidReaction } from '@/lib/solid-reactions';

const strips = {
  top: '147,151 277,151 322,119 191,119',
  face: '147,151 277,151 277,164 147,164',
  side: '277,151 322,119 322,132 277,164',
};

export function SolidReactionDiagram({ sample, progress, converted }: {
  sample: SolidReaction; progress: number; converted: number;
}) {
  const { activity, surface, solidColor } = solidVisual(sample, progress, converted);
  const glow = sample.emission === 'glow' || sample.emission === 'sparks';
  const color = glow ? mixReactionColor(surface, sample.heat, activity*.83) : surface;
  const portion = (x:number, length:number) => x - length * converted;
  return <svg className="scientific-plot solid-reaction-plot" data-reaction-scene="solid" viewBox="0 0 480 265"
    role="img" aria-label={sample.label + ' trên giá chịu nhiệt'}>
    <path d="M70 221h340" stroke="#b4c5b9"/>
    <path d="M115 185h209l44-35H159z" fill="#bea58a" stroke="#856f5c" strokeWidth="2"/>
    <path d="M115 185v12h209l44-35v-12m-44 35v12" fill="#967d65" stroke="#856f5c" strokeWidth="2"/>
    <g fill="none" stroke="#aa9279" strokeWidth="1" opacity=".55">
      <path d="m138 173 205 0m-183-11h201m-168-11-45 34m95-34-45 34m95-34-45 34m95-34-45 34"/>
    </g>
    {sample.shape === 'strip' ? <g stroke="#4f4c49" strokeWidth="1.35">
      <polygon points={strips.side} fill={mixReactionColor(color, '#484341', .33)}/>
      <polygon points={strips.face} fill={mixReactionColor(sample.base, '#484341', .27)}/>
      <polygon points={strips.top} fill={sample.base}/>
      {converted > 0 && <polygon
        points={portion(277,130)+',151 277,151 322,119 '+portion(322,131)+',119'}
        fill={solidColor} stroke="none"/>}
      {glow && activity > 0 && <polygon points="243,151 277,151 322,119 285,119" fill={color} opacity={activity} stroke="none"/>}
    </g> : <g opacity={sample.vanishes ? 1-converted : 1}>
      {Array.from({length:sample.shape === 'powder' ? 16 : 8}, (_,i) => {
        const x = 176+(i*37)%133, y = 122+(i*13)%33;
        const r = sample.shape === 'powder' ? 7+i%4 : 10+i%8;
        return <ellipse key={i} cx={x} cy={y} rx={r*1.3} ry={r*.8}
          fill={i%2?color:mixReactionColor(color,'#49443d',.2)} stroke="#7e7165" strokeWidth=".8"/>;
      })}
    </g>}
    {progress > 0 && progress < 1 && sample.emission === 'sparks' &&
      Array.from({length:16},(_,i)=>{
        const phase = (progress*4.2 + i*.37) % 1;
        const spread = ((i*47)%15)-7;
        const x = 289 + spread*phase*15;
        const y = 128 - Math.sin(phase*Math.PI*.87)*(43+i%5*13);
        return <path key={i} d={'M'+x+' '+y+'l'+(spread*1.2)+' '+(-7-i%5)} fill="none" stroke={sample.heat}
          strokeWidth={1.5+i%3*.55} strokeLinecap="round" opacity={activity*(1-phase*.6)}/>;
      })}
    {progress > 0 && progress < 1 && sample.emission === 'flame' && <g transform="translate(285 123)" opacity={activity}>
      <path d="M-23 0C-55-24-18-40-14-76-2-65 4-50 0-35 13-43 16-55 18-64 47-23 40-4 21 1Z" fill={sample.heat} opacity=".84"/>
      <path d="M-11 0C-20-18 1-27 3-46 19-29 22-12 11 1Z" fill="#fff8db"/>
    </g>}
    {progress > 0 && progress < 1 && sample.emission === 'vapor' &&
      Array.from({length:11},(_,i)=>{
        const phase = (progress*3+i*.17)%1;
        return <circle key={i} cx={185+i*11+phase*(i%2?12:-12)} cy={141-phase*95} r={2+i%3}
          fill="#6d9587" opacity={activity*(1-phase)*.7}/>;
      })}
  </svg>;
}