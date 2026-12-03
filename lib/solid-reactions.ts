import { mixReactionColor } from './reaction-amounts';

type SampleShape = 'strip' | 'granules' | 'powder';
type Emission = 'sparks' | 'flame' | 'glow' | 'vapor';

export type SolidReaction = {
  label: string;
  shape: SampleShape;
  emission: Emission;
  base: string;
  residue: string;
  heat: string;
  warmResidue?: string;
  vanishes?: boolean;
};

const oxide = (label: string, shape: SampleShape, emission: Emission, base: string, residue: string, heat: string, warmResidue?: string): SolidReaction =>
  ({ label, shape, emission, base, residue, heat, warmResidue });

const samples: Readonly<Partial<Record<string, SolidReaction>>> = {
  'rx-049': oxide('Đá vôi trên khay nung', 'granules', 'vapor', '#ded7bc', '#fcf2d6', '#e7c6a9'),
  'rx-050': oxide('Magie cacbonat trên khay nung', 'powder', 'vapor', '#e3e2d8', '#f4f3e7', '#e7c6a9'),
  'rx-051': oxide('Natri hiđrocacbonat trên khay nung', 'powder', 'vapor', '#e8e6df', '#f1eee5', '#e7c6a9'),
  'rx-052': oxide('Kali hiđrocacbonat trên khay nung', 'powder', 'vapor', '#e9e6dc', '#f3ecde', '#e7c6a9'),
  'rx-053': oxide('Đồng hiđroxit trên khay nung', 'powder', 'vapor', '#61a7d9', '#313838', '#c9dfe3'),
  'rx-054': oxide('Sắt(III) hiđroxit trên khay nung', 'powder', 'vapor', '#b76b48', '#974336', '#dbc7ad'),
  'rx-055': oxide('Magie hiđroxit trên khay nung', 'powder', 'vapor', '#e4e6dc', '#f1f2eb', '#c9dfe3'),
  'rx-056': oxide('Mẫu natri nitrat được gia nhiệt', 'granules', 'vapor', '#f0eee5', '#f2e9d8', '#e8dcc4'),
  'rx-057': oxide('Mẫu kali nitrat được gia nhiệt', 'granules', 'vapor', '#e8e9e2', '#f2edda', '#e8dcc4'),
  'rx-058': oxide('Bạc oxit trên khay nung', 'powder', 'vapor', '#4c4540', '#a8adb1', '#d8dcca'),
  'rx-059': {...oxide('Amoni hiđrocacbonat trên khay nung', 'powder', 'vapor', '#f1efec', '#f1efec', '#d5e0e1'), vanishes:true},
  'rx-062': oxide('Dải magie', 'strip', 'flame', '#b5bdc0', '#fff6e1', '#fff6d5'),
  'rx-063': oxide('Mẫu nhôm', 'strip', 'glow', '#bbc3c6', '#e8e7e0', '#f1bc6d'),
  'rx-064': oxide('Dải sắt', 'strip', 'sparks', '#868f99', '#343835', '#ffac62'),
  'rx-065': oxide('Tấm đồng', 'strip', 'glow', '#b87552', '#2e3031', '#e87e4a'),
  'rx-066': oxide('Mẫu kẽm', 'strip', 'glow', '#9aa4ac', '#f2efe5', '#f8c66b', '#efe073'),
  'rx-067': oxide('Mẩu canxi', 'granules', 'glow', '#aeb5ad', '#f1eddf', '#ffbd73'),
  'rx-068': oxide('Hỗn hợp sắt và lưu huỳnh', 'granules', 'glow', '#a5a068', '#47403b', '#f0a959'),
  'rx-069': oxide('Hỗn hợp kẽm và lưu huỳnh', 'granules', 'glow', '#b0aa78', '#e9e6d9', '#f5d294'),
  'rx-070': oxide('Mẩu natri', 'granules', 'flame', '#b8c0c0', '#fff4e1', '#ffcf64'),
  'rx-072': {...oxide('Mẩu than', 'granules', 'glow', '#393c38', '#393c38', '#ff8d50'), vanishes:true},
  'rx-073': {...oxide('Mẫu lưu huỳnh', 'powder', 'flame', '#e0c550', '#e0c550', '#7e9aff'), vanishes:true},
  'rx-080': oxide('Mẫu đồng(II) oxit', 'powder', 'glow', '#35363a', '#bd6642', '#f0a77a'),
  'rx-081': oxide('Mẫu sắt(III) oxit', 'granules', 'glow', '#944c3d', '#a3a9b1', '#efa767'),
  'rx-082': oxide('Mẫu đồng(II) oxit', 'powder', 'glow', '#363537', '#c87c52', '#f0a77a'),
  'rx-092': {...oxide('Mẫu glucozơ', 'powder', 'flame', '#e8e1d8', '#e8e1d8', '#ffbd72'), vanishes:true},
};

export function solidReactionFor(id: string) {
  return samples[id];
}

export function solidVisual(sample: SolidReaction, progress: number, converted: number) {
  const activity = progress > 0 && progress < 1 ? Math.sin(Math.PI * progress) ** 1.4 : 0;
  const solidColor = sample.warmResidue ? mixReactionColor(sample.residue, sample.warmResidue, activity) : sample.residue;
  const surface = mixReactionColor(sample.base, solidColor, converted);
  return { activity, solidColor, surface };
}

export function ironBurnStage(progress: number) {
  if (progress === 0) return { name: 'Trước khi gia nhiệt', detail: 'Quan sát bề mặt xám kim loại của mẫu sắt.' };
  if (progress < .27) return { name: 'Nóng lên', detail: 'Bề mặt bắt đầu nóng đỏ. Oxy tiếp xúc với sắt ở bề mặt.' };
  if (progress < .78) return { name: 'Phát sáng và bắn tia lửa', detail: 'Quan sát nơi sắt đang oxi hóa mạnh. Các hạt nóng phát sáng khi tách khỏi vùng phản ứng.' };
  return { name: 'Nguội dần', detail: 'Ánh sáng giảm, để lại lớp sản phẩm sẫm trên mẫu. Mở mặt cắt để tìm hiểu các oxit có thể xuất hiện.' };
}