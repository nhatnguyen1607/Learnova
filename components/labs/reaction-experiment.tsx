'use client';

import { useEffect, useMemo, useState } from 'react';
import { reactions, subscripts } from '@/lib/chemistry-reactions';
import { mixReactionColor, parseReactionTerm, reactionAmounts } from '@/lib/reaction-amounts';
import { SceneView } from './scene-view';
import { SolidReactionDiagram } from './solid-reaction-visual';
import { IronOxideGuide } from './iron-oxide-guide';
import { ironBurnStage, solidReactionFor } from '@/lib/solid-reactions';

type Reaction = (typeof reactions)[number];
const duration = 10;
const molFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 5 });
const formatMol = (amount: number) => amount > 0 && amount < .00001
  ? amount.toExponential(2).replace('.', ',') : molFormat.format(amount);
const effects = {
  gas: 'Sủi khí', precipitate: 'Kết tủa',
  'color-change': 'Biến đổi màu hoặc trạng thái', 'flame-heat': 'Phát sáng hoặc tỏa nhiệt',
};

function ReactionVisual({ reaction, progress }: { reaction: Reaction; progress: number }) {
  const { effect, color } = reaction;
  const flame = /cháy|ngọn lửa/i.test(reaction.phenomenon);
  const base = reaction.reactants.some(formula => formula.includes('CuSO4')) ? '#7ab8d8'
    : reaction.reactants.includes('Br2') ? '#bd7843' : '#acd6ce';
  const liquid = effect === 'color-change' ? mixReactionColor(base, color, progress) : base;
  const activity = Math.sin(Math.PI * progress);
  const showTransient = progress > 0 && progress < 1;
  return <SceneView model={{ kind:'reaction', effect, color, progress, flame, base }} diagram={
    <svg className="scientific-plot" viewBox="0 0 480 265" role="img" aria-label="Bình phản ứng và hiện tượng tại thời điểm hiện tại">
      <path d="M85 215H395" stroke="#9fbaac"/>
      <path d="M157 96v91q0 20 21 20h124q21 0 21-20V96" fill="#eef8f5" stroke="#82a79a" strokeWidth="3"/>
      <path d="M162 132v55q0 15 16 15h124q16 0 16-15v-55z" fill={liquid}/>
      <ellipse cx="240" cy="95" rx="83" ry="11" fill="none" stroke="#82a79a" strokeWidth="2"/>
      {effect === 'precipitate' && progress > 0 && <>
        <path d="M170 188q22-13 56-3t84 1q-1 15-10 15H180q-8-1-10-13Z" fill={color} opacity={progress}/>
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={178 + 11*i}
          cy={132 + ((progress * 1.5 + i/12) % 1) * 64} r={2 + i%3} fill={color} opacity={activity*.8}/>)}
      </>}
      {effect === 'gas' && showTransient && Array.from({ length: 12 }, (_, i) => <circle key={i}
        cx={172 + i*12} cy={194 - ((progress * 5 + i/12) % 1) * 73} r={2 + i%5} fill="none" stroke="#fff" strokeWidth="2" opacity={activity}/>)}
      {effect === 'flame-heat' && showTransient && <g fill={color} stroke={color} opacity={activity}>
        {flame ? <path d="M220 122q-24-34 20-80-1 21 11 30l12-12q25 45-12 63Z"/>
          : <path d="M207 85q-12-10 0-20m31 16q-12-10 0-20m31 24q-12-10 0-20" fill="none" strokeWidth="4"/>}
      </g>}
    </svg>
  }/>;
}

export function ReactionExperiment({ reaction }: { reaction: Reaction }) {
  const [inputs, setInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(reaction.reactants.map(term => {
      const { formula, coefficient } = parseReactionTerm(term);
      return [formula, String(coefficient)];
    })));
  const initial = useMemo(() => Object.fromEntries(Object.entries(inputs).map(([formula, raw]) => {
    const value = Number(raw);
    return [formula, Number.isFinite(value) && value >= 0 ? value : 0];
  })), [inputs]);
  const [clock, setClock] = useState({ progress: 0, running: false });
  const { progress, running } = clock;
  const amounts = reactionAmounts(reaction.reactants, reaction.products, initial, progress);
  const sample = solidReactionFor(reaction.id);
  const iron = reaction.id === 'rx-064';
  const stage = ironBurnStage(progress);
  const solidTerm = amounts.reactants[0];
  const converted = solidTerm.start > 0 ? Math.min(1, 1-solidTerm.amount/solidTerm.start) : 0;
  const validInputs = Object.values(inputs).every(raw => raw.trim() !== '' && Number.isFinite(Number(raw)) && Number(raw) >= 0);
  const progressPercent = progress === 1 ? 100 : Math.floor(progress * 100);
  const finished = progress === 1;
  const state = running ? 'Đang phản ứng' : finished ? 'Đã đạt giới hạn mô phỏng' : progress > 0 ? 'Đang tạm dừng' : 'Trước phản ứng';

  useEffect(() => {
    if (!running) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const elapsed = (now - previous) / 1000;
      previous = now;
      setClock(current => {
        if (!current.running) return current;
        const next = Math.min(1, current.progress + elapsed / duration);
        return { progress: next, running: next < 1 };
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [running]);

  return <>
    <h3 className="reaction-equation">{reaction.equation}</h3>
    <p className="mb-3 text-sm">{reaction.condition}</p>
    {sample ? <div className="solid-sample-frame" data-sample={sample.shape}>
      <p className="solid-sample-label">{sample.label}</p>
      <SceneView model={{kind:"solid-reaction", sample, progress, converted}}
        diagram={<SolidReactionDiagram sample={sample} progress={progress} converted={converted}/>}/>
      {sample.emission === "vapor" && <p className="lab-tip mt-2">Các chấm minh họa khí thoát ra từ mẫu.</p>}
    </div> : <ReactionVisual reaction={reaction} progress={progress}/>}
    {iron && <div className="iron-stage" aria-live="polite"><strong>{stage.name}</strong><p>{stage.detail}</p></div>}
    <div className="reaction-timeline">
      <div><strong>{state}</strong><span>{progressPercent}%</span></div>
      <input type="range" min="0" max="100" value={progressPercent} aria-label="Mức chuyển hóa mô phỏng"
        aria-valuetext={progressPercent + '%'} disabled={!validInputs || amounts.maximum <= 0}
        onChange={event => setClock({ progress: event.currentTarget.valueAsNumber / 100, running: false })}/>
    </div>
    <div className="mb-3 flex flex-wrap gap-2">
      <button type="button" className="btn btn-dark" disabled={!validInputs || amounts.maximum <= 0}
        onClick={() => setClock(current => ({ progress: current.progress === 1 ? 0 : current.progress, running: !current.running }))}>
        {running ? 'Tạm dừng' : finished ? 'Chạy lại' : progress > 0 ? 'Tiếp tục phản ứng' : 'Tiến hành phản ứng'}
      </button>
      <button type="button" className="btn btn-ghost" onClick={() => setClock({ progress: 0, running: false })}
        disabled={progress === 0 && !running}>Làm mới</button>
    </div>
    {progress > 0 && <p className="reaction-observation"><strong>{effects[reaction.effect]}.</strong> {reaction.phenomenon}</p>}
    {iron && <IronOxideGuide/>}
    <div className="reaction-inventory">
      <h3>{sample ? "Chất trong hệ và số mol" : "Chất trong bình và số mol"}</h3>
      <p className="lab-tip">Đổi lượng ban đầu để tìm chất giới hạn và lượng chất dư.</p>
      <table>
        <thead><tr><th scope="col">Chất</th><th scope="col">Hệ số</th><th scope="col">Ban đầu (mol)</th><th scope="col">Hiện tại (mol)</th></tr></thead>
        <tbody>
          {amounts.reactants.map(({ formula, coefficient, amount }) =>
            <tr key={'reactant-' + formula}>
              <th scope="row">{subscripts(formula)}<small>Tham gia</small></th><td>{coefficient}</td>
              <td><input type="number" className="lab-input reaction-moles" min="0" step="any" inputMode="decimal"
                value={inputs[formula]} aria-label={'Số mol ban đầu của ' + subscripts(formula)}
                onChange={event => {
                  setInputs(values => ({ ...values, [formula]: event.target.value }));
                  setClock({ progress: 0, running: false });
                }}/></td>
              <td><strong>{formatMol(amount)}</strong></td>
            </tr>)}
          {amounts.products.map(({ formula, coefficient, amount }) =>
            <tr key={'product-' + formula}>
              <th scope="row">{subscripts(formula)}<small>Sản phẩm</small></th><td>{coefficient}</td><td>0</td><td><strong>{formatMol(amount)}</strong></td>
            </tr>)}
        </tbody>
      </table>
      {validInputs && amounts.maximum > 0 && <p className="reaction-summary">
        <strong>{amounts.limiting.length > 1 ? 'Các chất hết cùng lúc' : 'Chất giới hạn'}</strong>
        {' · '}{amounts.limiting.map(subscripts).join(', ')}
        {finished && ' · Đã tính lượng chất còn lại và sản phẩm tạo thành.'}
      </p>}
      {(!validInputs || amounts.maximum <= 0) && <p className="reaction-summary" role="status">Nhập số mol lớn hơn 0 cho từng chất tham gia để phản ứng bắt đầu.</p>}
      <p className="lab-tip mt-2">Mốc 10 giây dùng để quan sát. Bảng tính theo hệ số và mức chuyển hóa lý thuyết, tính cả khí tạo ra trong hệ mô phỏng. Với phản ứng thuận nghịch, lượng cuối là giới hạn theo hệ số.</p>
      <p className="lab-tip mt-2"><a href="https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields">Đọc thêm về chất giới hạn và hiệu suất trong OpenStax Chemistry 2e</a></p>
    </div>
  </>;
}