export const molecules = [
  ['mol-metan','Metan','CH₄','Ankan','109,5°','Khí không màu. Metan cháy trong oxy tạo CO₂ và nước.'],
  ['mol-etan','Etan','CH₃–CH₃','Ankan','≈109,5°','Khí không màu. Hai nhóm metyl nối với nhau qua liên kết đơn.'],
  ['mol-etilen','Etilen','CH₂=CH₂','Anken','≈120°','Có liên kết đôi. Phản ứng cộng làm màu brom nhạt dần.'],
  ['mol-axetilen','Axetilen','HC≡CH','Ankin','180°','Liên kết ba làm hai carbon và hai hiđro nằm gần trên một đường thẳng.'],
  ['mol-benzen','Benzen','C₆H₆','Aren','120°','Vòng phẳng sáu carbon với electron π giải tỏa trên toàn vòng.'],
  ['mol-etanol','Etanol','CH₃CH₂OH','Ancol','≈109,5° tại C','Chất lỏng trộn lẫn với nước. Nhóm hydroxyl tạo liên kết hiđro.'],
  ['mol-axetic','Axit axetic','CH₃COOH','Axit cacboxylic','≈120° tại C=O','Axit yếu có trong giấm. Có thể este hóa với etanol.'],
  ['mol-etyl-axetat','Etyl axetat','CH₃COOCH₂CH₃','Este','≈120° tại C=O','Chất lỏng dễ bay hơi. Thủy phân trong kiềm tạo muối axetat và etanol.'],
] as const;
export const concepts = [
  ['concept-nguyen-tu','Nguyên tử','Hạt nhân chứa proton và nơtron. Electron được mô tả bằng lớp và orbital. Số proton Z xác định nguyên tố.'],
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
    case 'hoa-huu-co': return molecules.some(([id]) => id === item);
    case 'khai-niem-hoa-hoc': return concepts.some(([id]) => id === item);
    default: return false;
  }
}
export function lessonHref(lesson: string, item?: string | null) {
  const path = '/bai-hoc/' + lesson;
  return validStudyItem(lesson, item) ? path + '?muc=' + encodeURIComponent(item) : path;
}
