import rows from './organic-catalog.json';

export const organicGroups = {
  ankan: ['Ankan', 'Hiđrocacbon no mạch hở, chỉ có liên kết đơn.'],
  anken: ['Anken và ankađien', 'Hiđrocacbon mạch hở có một hoặc hai liên kết đôi C=C.'],
  ankin: ['Ankin', 'Hiđrocacbon mạch hở có liên kết ba C≡C.'],
  vong: ['Hiđrocacbon vòng', 'Mạch carbon khép kín; quan sát vòng có phẳng hay gập trong hình 3D.'],
  aren: ['Aren', 'Hiđrocacbon thơm. Các liên kết thơm được biểu diễn bằng nét liền và nét đứt song song.'],
  ancol: ['Ancol', 'Nhóm hydroxyl –OH gắn với carbon no.'],
  andehit: ['Anđehit', 'Nhóm –CHO có carbonyl ở đầu mạch, với H gắn trực tiếp vào carbon carbonyl.'],
  xeton: ['Xeton', 'Carbon carbonyl C=O liên kết với hai carbon khác.'],
  axit: ['Axit cacboxylic', 'Nhóm –COOH chứa cả liên kết C=O và nhóm –OH.'],
  este: ['Este', 'Nhóm –C(=O)–O– nối phần axyl với một gốc hữu cơ.'],
  ete: ['Ete', 'Oxygen tạo hai liên kết đơn C–O, nằm giữa hai nhóm carbon.'],
  phenol: ['Phenol', 'Nhóm hydroxyl –OH gắn trực tiếp vào carbon của vòng thơm.'],
  amin: ['Amin', 'Nhóm chứa nitrogen có một hoặc nhiều gốc hữu cơ liên kết trực tiếp.'],
  amit: ['Amit', 'Nitrogen nối trực tiếp với carbon carbonyl trong nhóm amit.'],
  'amino-axit': ['Amino axit', 'Có nhóm amino và cacboxyl. Mô hình minh họa dạng phân tử trung hòa.'],
  halogen: ['Dẫn xuất halogen', 'Có ít nhất một liên kết carbon–halogen.'],
} as const;

type Group = keyof typeof organicGroups;
type CatalogRow = [id: string, name: string, aliases: string, formula: string, group: Group, note?: string];

export const organicCompounds = (rows as CatalogRow[]).map(([id, name, aliases, formula, group, note]) => ({
  id, name, aliases, formula, group, note: note ?? organicGroups[group][1],
}));

export const compoundById = new Map(organicCompounds.map(compound => [compound.id, compound]));
