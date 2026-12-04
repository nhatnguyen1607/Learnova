import { compoundById } from './organic-catalog';
import { elementById } from './periodic-table';

export const concepts = [
  ['concept-nguyen-tu','Nguyên tử','Số proton Z trong hạt nhân xác định nguyên tố. Các đồng vị có thể khác nhau về số nơtron. Electron được mô tả bằng lớp và orbital.'],
  ['concept-phan-tu','Phân tử','Một nhóm nguyên tử liên kết, như H₂O và CO₂. NaCl rắn tạo mạng ion, được mô tả bằng đơn vị công thức.'],
  ['concept-mol','Số mol và khối lượng mol','Một mol chứa đúng 6,02214076 × 10²³ thực thể. Khối lượng mol M tính theo g/mol.'],
  ['concept-oxit','Oxit','Hợp chất hai nguyên tố, trong đó có oxy. CO₂ là oxit axit, CaO là oxit bazơ.'],
  ['concept-axit','Axit','Chất có khả năng cho proton. HCl trong nước làm quỳ tím hóa đỏ.'],
  ['concept-bazo','Bazơ','Chất có khả năng nhận proton. Dung dịch NaOH làm quỳ tím hóa xanh.'],
  ['concept-muoi','Muối','Hợp chất ion gồm cation và anion. Dung dịch muối có thể có tính axit, bazơ hoặc trung tính.'],
  ['concept-hoa-tri','Hóa trị','Biểu thị khả năng liên kết theo mô hình hóa trị. Trong nước, mỗi H tạo một liên kết và O tạo hai liên kết.'],
] as const;
export function validStudyItem(lesson: string, item: unknown): item is string {
  if (typeof item !== 'string') return false;
  switch (lesson) {
    case 'phan-ung-hoa-hoc': return /^rx-(?:0[0-9][0-9]|100)$/.test(item) && item !== 'rx-000';
    case 'hoa-huu-co': return compoundById.has(item);
    case 'khai-niem-hoa-hoc': return elementById.has(item) || concepts.some(([id]) => id === item);
    default: return false;
  }
}
export function lessonHref(lesson: string, item?: string | null) {
  const path = '/bai-hoc/' + lesson;
  return validStudyItem(lesson, item) ? path + '?muc=' + encodeURIComponent(item) : path;
}
