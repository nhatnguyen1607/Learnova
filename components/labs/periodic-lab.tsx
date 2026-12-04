'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { chemistrySearch, shellRadius } from '@/lib/chemistry-display';
import { elementFamilies, periodicElements, type PeriodicElement } from '@/lib/periodic-table';
import { Measures } from './controls';
import { SceneView } from './scene-view';

const elementSearch = periodicElements.map(element => [
  element, chemistrySearch([element.symbol, element.name, element.english].join(' ')),
] as const);
const axes = {
  ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0],
} as const;

function AtomDiagram({ element }: { element: PeriodicElement }) {
  const scale = 61;
  const center = [220, 138] as const;
  return <svg className="scientific-plot periodic-diagram" viewBox="0 0 440 276" role="img"
    aria-label={`Mô hình lớp electron của ${element.name}. Phân bố ${element.shells.join(', ')}.`}>
    {element.shells.map((count, index) => {
      const radius = shellRadius(index, element.shells.length) * scale;
      return <g key={index}>
        <circle cx={center[0]} cy={center[1]} r={radius} fill="none" stroke="#8aaf9d"/>
        {Array.from({ length: count }, (_, i) => {
          const angle = i * 2 * Math.PI / count + index * .46;
          return <circle key={i} cx={center[0] + radius * Math.cos(angle)} cy={center[1] + radius * Math.sin(angle)}
            r={element.shells.length < 4 ? 4.8 : 3.1} fill="#257058"/>;
        })}
      </g>;
    })}
    <circle cx={center[0]} cy={center[1]} r="20" fill="#93385f"/>
    <text x={center[0]} y={center[1]} dominantBaseline="central" textAnchor="middle" fill="white" fontSize="16" fontWeight="800">{element.symbol}</text>
  </svg>;
}

function configurationLabel(value: string) {
  return value.replace(/([spdfg])(\d+)/gu, (_, orbital: string, count: string) => orbital + count.replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]));
}

export function PeriodicLab({ element, onSelect }: { element: PeriodicElement; onSelect: (id: string) => void }) {
  const [search, setSearch] = useState('');
  const [family, setFamily] = useState('');
  const [view, setView] = useState<'table' | 'list'>('table');
  const [focused, setFocused] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const query = chemistrySearch(search);
  const filtered = Boolean(query || family);
  const results = elementSearch.filter(([item, keys]) =>
    (!family || item.family === family) && (!query || (/^\d+$/.test(query) ? String(item.number) === query : keys.includes(query)))
  ).map(([item]) => item);
  const showTable = view === 'table' && !filtered;

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, item: PeriodicElement) {
    if (!Object.hasOwn(axes, event.key)) return;
    const [y, x] = axes[event.key as keyof typeof axes];
    let row = item.row + y;
    let column = item.column + x;
    event.preventDefault();
    while (row >= 1 && row <= 10 && column >= 1 && column <= 18) {
      const target = periodicElements.find(candidate => candidate.row === row && candidate.column === column);
      if (target) {
        grid.current?.querySelector<HTMLButtonElement>(`[data-element-id="${target.id}"]`)?.focus();
        break;
      }
      row += y;
      column += x;
    }
  }

  function cell(item: PeriodicElement, table: boolean) {
    return <button key={item.id} type="button" className="periodic-cell" data-family={item.family} data-element-id={item.id}
      style={table ? { gridColumn: item.column + 1, gridRow: item.row + 1 } : undefined} aria-pressed={item.id === element.id}
      title={`${item.name} · ${elementFamilies[item.family]}`}
      tabIndex={table && item.id !== (focused ?? element.id) ? -1 : undefined}
      onFocus={table ? () => setFocused(item.id) : undefined} onKeyDown={table ? event => moveFocus(event, item) : undefined}
      onClick={() => { setFocused(item.id); onSelect(item.id); }}>
      <small>{item.number}</small><strong>{item.symbol}</strong><span>{item.name}</span>
    </button>;
  }

  return <div className="periodic-lab">
    <div className="periodic-heading">
      <h3>Bảng tuần hoàn <span>{periodicElements.length} nguyên tố</span></h3>
      {!filtered && <div aria-label="Cách xem bảng tuần hoàn" className="periodic-views">
        <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>Bảng</button>
        <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>Danh sách</button>
      </div>}
    </div>
    <div className="periodic-toolbar">
      <label className="lab-control">Tìm nguyên tố<input className="lab-input" type="search" placeholder="Tên, ký hiệu hoặc số hiệu"
        value={search} onChange={event => setSearch(event.currentTarget.value)}/></label>
      <label className="lab-control">Họ nguyên tố<select className="lab-input" value={family} onChange={event => setFamily(event.currentTarget.value)}>
        <option value="">Tất cả họ</option>
        {Object.entries(elementFamilies).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
    </div>
    {showTable ? <>
      <p className="periodic-scroll-tip lab-tip">Vuốt ngang để xem đủ 18 nhóm, hoặc chuyển sang Danh sách.</p>
      <div className="periodic-scroll" tabIndex={0} role="region" aria-label="Bảng tuần hoàn 18 nhóm">
        <div className="periodic-grid" ref={grid}>
          {Array.from({ length: 18 }, (_, i) => <span key={i} className="periodic-axis" style={{ gridColumn: i + 2, gridRow: 1 }}>{i + 1}</span>)}
          {Array.from({ length: 7 }, (_, i) => <span key={i} className="periodic-axis" style={{ gridColumn: 1, gridRow: i + 2 }}>{i + 1}</span>)}
          {[[7, '57–71'], [8, '89–103']].map(([row, range]) => <span key={range} className="periodic-series"
            style={{ gridColumn: 4, gridRow: row }}>{range}</span>)}
          {periodicElements.map(item => cell(item, true))}
        </div>
      </div>
      <ul className="periodic-legend">
        {Object.entries(elementFamilies).map(([id, label]) => <li key={id} data-family={id}>{label}</li>)}
      </ul>
    </> : <>
      {filtered && <p className="lab-tip" role="status">{results.length ? `${results.length} nguyên tố phù hợp` : 'Không tìm thấy nguyên tố phù hợp.'}</p>}
      {results.length > 0 && <div className="periodic-results">{results.map(item => cell(item, false))}</div>}
    </>}
    <section className="periodic-selection" aria-labelledby="periodic-selection-title">
      <div className="periodic-selection-info">
        <header className="periodic-selected-heading" data-family={element.family}>
          <strong className="periodic-selected-symbol" aria-hidden="true">{element.symbol}</strong>
          <div><h4 id="periodic-selection-title" aria-live="polite">{element.name} ({element.symbol})</h4>
            <p className="lab-tip">{elementFamilies[element.family]} · Chu kỳ {element.period}{element.row <= 7 ? ` · Nhóm ${element.column}` : ''}</p>
          </div>
        </header>
        <Measures values={[
          ['Số hiệu Z / proton', String(element.number)], ['Electron (trung hòa)', String(element.number)],
          [`Nơtron (${element.symbol}-${element.isotope})`, String(element.isotope - element.number)],
          ['Electron theo lớp', element.shells.join(' · ')],
        ]}/>
        <p className="periodic-configuration">Cấu hình electron{element.theoretical ? ' (theo lý thuyết)' : ''} <strong>{configurationLabel(element.configuration)}</strong></p>
        <p className="lab-tip">Các vòng minh họa lớp electron. Vị trí các chấm là quy ước để đếm electron.</p>
      </div>
      <SceneView model={{ kind: 'atomic-shells', shells: element.shells }} sceneLabel={`Mô hình 3D của nguyên tử ${element.name}`}
        diagram={<AtomDiagram element={element}/>}/>
    </section>
  </div>;
}
