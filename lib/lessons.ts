export const subjects = {
  toan: { title: 'Toán', tone: 'math', description: 'Khám phá hàm số và sự thay đổi qua đồ thị.' },
  'vat-ly': { title: 'Vật lý', tone: 'physics', description: 'Thử nghiệm chuyển động và quan sát kết quả.' },
  'hoa-hoc': { title: 'Hóa học', tone: 'chemistry', description: 'Quan sát phản ứng và khám phá cấu trúc phân tử.' },
} as const;

export type SubjectId = keyof typeof subjects;

export function isSubjectId(id: string): id is SubjectId {
  return Object.hasOwn(subjects, id);
}

export const lessons = {
  'dao-ham': {
    subjectId: 'toan', title: 'Đạo hàm', category: 'Hàm số',
    description: 'Từ độ dốc của cát tuyến đến độ dốc tại một điểm.',
    question: 'Với f(x) = x², tiếp tuyến tại x = 2 có độ dốc bằng bao nhiêu?',
    options: ['2', '4', '8'], answer: 1,
    explanation: 'Vì f′(x) = 2x, tại x = 2 độ dốc tiếp tuyến bằng 4.',
  },
  'nem-xien': {
    subjectId: 'vat-ly', title: 'Ném xiên', category: 'Cơ học',
    description: 'Thay đổi góc ném, quan sát đường bay và các thành phần vận tốc.',
    question: 'Bỏ qua lực cản không khí. Ở đỉnh quỹ đạo của một cú ném xiên, thành phần vận tốc nào bằng 0?',
    options: ['Theo phương ngang', 'Cả hai thành phần', 'Theo phương thẳng đứng'], answer: 2,
    explanation: 'Tại đỉnh, vận tốc theo phương đứng bằng 0. Vận tốc ngang vẫn giữ nguyên khi bỏ qua lực cản.',
  },
  've-do-thi': {
    "subjectId": "toan",
    "title": "Vẽ và khảo sát đồ thị",
    "category": "Hàm số",
    "description": "Thay hệ số và tìm nghiệm, cực trị trên hệ trục.",
    "question": "Đồ thị y = ax + b cắt trục tung tại đâu?",
    "options": [
      "(a, 0)",
      "(0, b)",
      "(b, 0)"
    ],
    "answer": 1,
    "explanation": "Tại trục tung x = 0 nên y = b."
  },
  'hinh-khong-gian': {
    "subjectId": "toan",
    "title": "Hình học không gian 3D",
    "category": "Hình học",
    "description": "Xoay khối, xem thiết diện và đo diện tích, thể tích.",
    "question": "Thể tích hình nón bán kính r và chiều cao h là gì?",
    "options": [
      "πr²h",
      "2πrh",
      "πr²h / 3"
    ],
    "answer": 2,
    "explanation": "Hình nón có thể tích bằng một phần ba hình trụ cùng đáy và chiều cao."
  },
  'vector': {
    "subjectId": "toan",
    "title": "Vectơ và phép toán vectơ",
    "category": "Hình học",
    "description": "Thay tọa độ và quan sát tổng, hiệu, góc giữa hai vectơ.",
    "question": "Tích vô hướng của hai vectơ khác 0 vuông góc bằng bao nhiêu?",
    "options": [
      "0",
      "1",
      "−1"
    ],
    "answer": 0,
    "explanation": "Tích vô hướng bằng tích hai độ dài nhân cosin góc giữa chúng."
  },
  'mach-dien-3d': {
    "subjectId": "vat-ly",
    "title": "Mạch điện 3D và định luật Ôm",
    "category": "Điện học",
    "description": "Chuyển mạch nối tiếp, song song và đọc số chỉ đồng hồ.",
    "question": "Hai điện trở giống nhau mắc song song có điện trở tương đương thế nào?",
    "options": [
      "Gấp đôi",
      "Bằng một nửa",
      "Không đổi"
    ],
    "answer": 1,
    "explanation": "Hai nhánh song song tạo thêm đường cho dòng điện. Với hai điện trở R, R tương đương bằng R/2."
  },
  'luc-tu-ban-tay': {
    "subjectId": "vat-ly",
    "title": "Lực từ và quy tắc bàn tay",
    "category": "Điện từ",
    "description": "Đảo dòng điện hoặc từ trường để xác định chiều lực từ.",
    "question": "Nếu chỉ đảo dòng điện, chiều lực từ thay đổi thế nào?",
    "options": [
      "Giữ nguyên",
      "Bằng 0",
      "Đảo chiều"
    ],
    "answer": 2,
    "explanation": "Chiều lực phụ thuộc tích có hướng của chiều dòng điện và từ trường."
  },
  'mat-phang-nghieng': {
    "subjectId": "vat-ly",
    "title": "Chuyển động trên mặt phẳng nghiêng",
    "category": "Cơ học",
    "description": "So sánh thành phần trọng lực và lực ma sát.",
    "question": "Thành phần trọng lực dọc mặt phẳng nghiêng bằng gì?",
    "options": [
      "mg sin α",
      "mg cos α",
      "mg"
    ],
    "answer": 0,
    "explanation": "Trọng lực chiếu lên phương dọc dốc là mg sin α, vuông góc với dốc là mg cos α."
  },
  'con-lac-lo-xo': {
    "subjectId": "vat-ly",
    "title": "Dao động con lắc lò xo",
    "category": "Dao động",
    "description": "Quan sát li độ, chu kỳ và sự chuyển hóa năng lượng.",
    "question": "Tăng khối lượng bốn lần, chu kỳ thay đổi thế nào?",
    "options": [
      "Giảm hai lần",
      "Tăng hai lần",
      "Tăng bốn lần"
    ],
    "answer": 1,
    "explanation": "T = 2π√(m/k). Chu kỳ tỉ lệ với căn bậc hai của khối lượng."
  },
  'phan-ung-hoa-hoc': {
    "subjectId": "hoa-hoc",
    "title": "Thư viện phản ứng hóa học",
    "category": "Phản ứng",
    "description": "Tra cứu 100 phương trình và quan sát hiện tượng qua mô phỏng.",
    "question": "Khi cân bằng phương trình, đại lượng nào phải bằng nhau ở hai vế?",
    "options": [
      "Số phân tử tổng cộng",
      "Thể tích từng chất",
      "Số nguyên tử của mỗi nguyên tố"
    ],
    "answer": 2,
    "explanation": "Điều chỉnh hệ số trước công thức để bảo toàn từng nguyên tố."
  },
  'hoa-huu-co': {
    "subjectId": "hoa-hoc",
    "title": "Hóa học hữu cơ",
    "category": "Phân tử 3D",
    "description": "Khám phá cấu trúc, nhóm chức và liên kết của hơn 100 chất hữu cơ qua hình 2D và 3D.",
    "question": "Liên kết giữa hai nguyên tử carbon của axetilen là gì?",
    "options": [
      "Liên kết ba",
      "Liên kết đôi",
      "Liên kết đơn"
    ],
    "answer": 0,
    "explanation": "Axetilen có công thức cấu tạo H–C≡C–H, với hình học gần thẳng."
  },
  'khai-niem-hoa-hoc': {
    "subjectId": "hoa-hoc",
    "title": "Khái niệm nền tảng Hóa học",
    "category": "Nền tảng",
    "description": "Khám phá nguyên tử, số mol, oxit, axit, bazơ và muối.",
    "question": "Có bao nhiêu mol trong 18 g nước, lấy M = 18 g/mol?",
    "options": [
      "0,5 mol",
      "1 mol",
      "18 mol"
    ],
    "answer": 1,
    "explanation": "Chia khối lượng cho khối lượng mol theo n = m/M."
  },
} as const;

export type LessonId = keyof typeof lessons;
export function isLessonId(id: string): id is LessonId {
  return Object.hasOwn(lessons, id);
}

export function lessonsForSubject(id: SubjectId) {
  return Object.entries(lessons).filter(([, lesson]) => lesson.subjectId === id);
}
