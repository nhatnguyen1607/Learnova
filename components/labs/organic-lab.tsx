'use client';

import { useEffect, useMemo, useState } from 'react';
import { useStudyItem } from '@/components/study-view';
import { chemistrySearch, formulaText, molecularColors, type MolecularElement } from '@/lib/chemistry-display';
import { compoundById, organicCompounds, organicGroups } from '@/lib/organic-catalog';
import { Lab, Measures } from './controls';
import { SceneView } from './scene-view';
import type { Atom, Bond, XYZ } from './science-scene';

type PackedAtom = [MolecularElement, number, number, number, number, number];
type PackedModel = [string, PackedAtom[], Bond[]];
type PackedGeometry = [PackedAtom[], Bond[]];
type ModelData = Map<string, PackedGeometry>;

let modelRequest: Promise<ModelData> | undefined;
function loadModels(): Promise<ModelData> {
  modelRequest ??= import('@/lib/organic-models.json')
    .then(({ default: rows }) => new Map<string, PackedGeometry>((rows as PackedModel[]).map(([id, atoms, bonds]) => [id, [atoms, bonds]])))
    .catch((error: unknown) => { modelRequest = undefined; throw error; });
  return modelRequest;
}

const searchCatalog = organicCompounds.map(compound => [
  compound, chemistrySearch([compound.name, compound.aliases, compound.formula].join(' ')),
] as const);

const structuralExamples = new Map<string, [string, string]>([
  ['mol-metan', ['CH₄', '109,5°']], ['mol-etan', ['CH₃–CH₃', '≈109,5° tại C']],
  ['mol-etilen', ['CH₂=CH₂', '≈120° tại C=C']], ['mol-axetilen', ['HC≡CH', '180°']],
  ['mol-benzen', ['Vòng C₆H₆', '≈120°']], ['mol-etanol', ['CH₃CH₂OH', '≈109,5° tại C']],
  ['mol-axetic', ['CH₃COOH', '≈120° tại C=O']], ['mol-etyl-axetat', ['CH₃COOCH₂CH₃', '≈120° tại C=O']],
]);

function moleculeView(rawAtoms: PackedAtom[], rawBonds: Bond[], hydrogens: boolean) {
  const atoms: Atom[] = [];
  const diagram: [number, number][] = [];
  const indices = new Map<number, number>();
  rawAtoms.forEach(([element, x, y, z, x2d, y2d], index) => {
    if (!hydrogens && element === 'H') return;
    indices.set(index, atoms.length);
    atoms.push({ element, position: [x, y, z] });
    diagram.push([x2d, y2d]);
  });
  const bonds: Bond[] = [];
  for (const [from, to, order] of rawBonds) {
    const a = indices.get(from), b = indices.get(to);
    if (a !== undefined && b !== undefined) bonds.push([a, b, order]);
  }
  const center = atoms.reduce(([x, y, z], atom): XYZ => [
    x + atom.position[0] / atoms.length, y + atom.position[1] / atoms.length, z + atom.position[2] / atoms.length,
  ], [0, 0, 0] as XYZ);
  const positions = atoms.map(({ position }) => position.map((value, axis) => value - center[axis]) as XYZ);
  const factor = Math.min(1.3, 1.9 / Math.max(.1, ...positions.map(position => Math.hypot(...position))));
  return { atoms: atoms.map((atom, i) => ({ ...atom, position: positions[i].map(value => value * factor) as XYZ })), bonds, diagram };
}

function MoleculeDiagram({ model, name }: { model: ReturnType<typeof moleculeView>; name: string }) {
  const { atoms, bonds, diagram } = model;
  const xs = diagram.map(([x]) => x), ys = diagram.map(([, y]) => y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min(68, 385 / Math.max(.1, maxX - minX), 199 / Math.max(.1, maxY - minY));
  const centerX = (maxX + minX) / 2, centerY = (maxY + minY) / 2;
  const points = diagram.map(([x, y]) => [240 + (x - centerX) * scale, 136 - (y - centerY) * scale] as const);
  return <svg className="scientific-plot molecular-plot" viewBox="0 0 480 272" role="img" aria-label={`Cấu trúc 2D của ${name}`}>
    {bonds.flatMap(([a, b, order = 1]) => {
      const [x1, y1] = points[a], [x2, y2] = points[b];
      const length = Math.hypot(x2 - x1, y2 - y1) || 1;
      const lanes = Math.ceil(order);
      return Array.from({ length: lanes }, (_, i) => {
        const shift = (i - (lanes - 1) / 2) * 5.4;
        const dx = (y2 - y1) / length * shift, dy = (x1 - x2) / length * shift;
        return <line key={`${a}-${b}-${i}`} x1={x1 + dx} y1={y1 + dy} x2={x2 + dx} y2={y2 + dy}
          stroke="#506b5f" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={order === 1.5 && i === 1 ? '3.5 4' : undefined}/>;
      });
    })}
    {atoms.map(({ element }, index) => {
      const [x, y] = points[index];
      const radius = element === 'H' ? 7 : element.length === 2 ? 12 : 10;
      return <g key={index}><circle cx={x} cy={y} r={radius} fill={molecularColors[element]} stroke={element === 'H' ? '#8da69b' : 'none'}/>
        <text x={x} y={y} dominantBaseline="central" textAnchor="middle" fontSize={element === 'H' ? 8 : 10}
          fontWeight="800" fill={element === 'H' || element === 'F' ? '#123027' : 'white'}>{element}</text>
      </g>;
    })}
  </svg>;
}

export function OrganicChemistry({ initial }: { initial: string }) {
  const [selected, select] = useStudyItem('hoa-huu-co', initial);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('');
  const [hydrogens, setHydrogens] = useState(true);
  const [data, setData] = useState<ModelData>();
  const [failed, setFailed] = useState(false);
  const [trial, setTrial] = useState(false);
  const compound = compoundById.get(selected) ?? organicCompounds[0];
  const query = chemistrySearch(search);
  const searchesFormula = /\d/.test(query) && /^(?:[a-z]{1,2}\d*)+$/.test(query);
  const matches = searchCatalog.filter(([item, keys]) => (!group || item.group === group) &&
    (searchesFormula ? item.formula.toLowerCase() === query : keys.includes(query)));
  const row = data?.get(compound.id);
  const structuralExample = structuralExamples.get(compound.id);
  const model = useMemo(() => row && moleculeView(...row, hydrogens), [row, hydrogens]);

  useEffect(() => {
    let active = true;
    loadModels().then(result => { if (active) setData(result); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  function retry() {
    setFailed(false);
    loadModels().then(setData, () => setFailed(true));
  }

  return <div className="organic-library">
    <Lab title={`Mô hình phân tử hữu cơ · ${organicCompounds.length} chất`} controls={<>
      <label className="lab-control">Tìm phân tử<input className="lab-input" type="search" placeholder="Tên hoặc công thức, ví dụ C₂H₆O"
        value={search} onChange={event => setSearch(event.currentTarget.value)}/></label>
      <label className="lab-control">Nhóm chất<select className="lab-input" value={group} onChange={event => setGroup(event.currentTarget.value)}>
        <option value="">Tất cả nhóm</option>
        {Object.entries(organicGroups).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <p className="lab-tip" role="status">{matches.length ? `${matches.length} chất` : 'Không tìm thấy chất phù hợp.'}</p>
      {matches.length > 0 && <ul className="reaction-list organic-list" aria-label="Danh sách phân tử">
        {matches.map(([item]) => <li key={item.id}><button type="button" onClick={() => { select(item.id); setTrial(false); }}
          aria-pressed={item.id === compound.id} data-compound={item.id}>
          <strong>{item.name}</strong><span>{formulaText(item.formula)}</span>
          <small>{organicGroups[item.group][0]}</small>
        </button></li>)}
      </ul>}
    </>}>
      <header className="organic-selection"><h3 aria-live="polite">{compound.name}</h3>
        <label className="lab-check"><input type="checkbox" checked={hydrogens} onChange={event => setHydrogens(event.currentTarget.checked)}/>Hiện hiđro</label>
      </header>
      {model ? <SceneView model={{ kind: 'molecule', atoms: model.atoms, bonds: model.bonds }}
        sceneLabel={`Mô hình 3D của ${compound.name}`} diagram={<MoleculeDiagram model={model} name={compound.name}/>}/>
        : <div className="scene-placeholder" role="status">{failed || data
          ? <div>Chưa tải được cấu trúc. <button className="btn btn-ghost" type="button" onClick={retry}>Thử lại</button></div>
          : 'Đang tải cấu trúc phân tử…'}</div>}
      <Measures values={[
        ['Công thức phân tử', formulaText(compound.formula)], ['Nhóm', organicGroups[compound.group][0]],
        ...(structuralExample ? [['Cấu tạo thu gọn', structuralExample[0]], ['Góc liên kết điển hình', structuralExample[1]]] as [string, string][] : []),
      ]}/>
      <p>{compound.note}</p>
      <p className="lab-tip organic-note">Hình 3D biểu diễn một cấu dạng minh họa. Kéo để xoay và cuộn hoặc chụm ngón tay để thu phóng.</p>
      {compound.id === 'mol-etilen' && <div className="organic-trial">
        <span aria-hidden="true" style={{ background: trial ? '#e6eeeb' : '#b87043' }}/>
        <button type="button" className="btn btn-ghost" onClick={() => setTrial(value => !value)}>{trial ? 'Làm mới' : 'Minh họa phản ứng cộng brom'}</button>
        {trial && <p role="status">Br₂ cộng vào liên kết đôi. Màu nâu cam nhạt dần.</p>}
      </div>}
    </Lab>
  </div>;
}
