import type { LessonId } from './lessons';

export const lessonNotes: Record<LessonId, ReadonlyArray<readonly [string, string]>> = {
  'dao-ham': [
    ["Cát tuyến và tiếp tuyến","Cát tuyến đi qua hai điểm A và B. Hệ số góc của nó là [f(x+h) − f(x)]/h. Khi h tiến về 0 và thương này có giới hạn, giới hạn đó là đạo hàm f′(x)."],
    ["Viết phương trình tiếp tuyến","Tại x₀, phương trình là y = f(x₀) + f′(x₀)(x − x₀). Với f(x) = x² và x₀ = 2, ta có y = 4 + 4(x − 2) = 4x − 4."],
    ["Đọc dấu đạo hàm","f′(x) > 0 trên một khoảng cho biết hàm tăng ở khoảng đó. f′(x) < 0 cho biết hàm giảm. Điểm f′(x) = 0 cần kiểm tra sự đổi dấu trước khi kết luận có cực trị."],
    ["Thử trên đồ thị","Giữ A tại x = 2. Đưa B lại gần A từ hai phía và so sánh độ dốc với 4. Tách giá trị của hàm f(2) với độ dốc f′(2), vì chúng có ý nghĩa khác nhau."],
  ],
  've-do-thi': [
    ["Đọc giao điểm","Giao trục Ox thỏa f(x) = 0. Giao trục Oy có tọa độ (0, f(0)) nếu 0 thuộc tập xác định."],
    ["Đỉnh và cực trị","Với ax² + bx + c và a ≠ 0, hoành độ đỉnh là −b/(2a). Ví dụ y = x² − 4x + 3 có đỉnh (2, −1) và cắt Ox tại x = 1, x = 3."],
    ["Hàm phân thức","Với a/(x − b) + c, phải loại x = b. Khi a ≠ 0, hai tiệm cận là x = b và y = c. Một đồ thị có thể vươn ra ngoài cửa sổ nên hãy đổi khoảng nhìn khi cần."],
    ["Hàm lượng giác","Với a sin(bx + c) + d hoặc a cos(bx + c) + d, biên độ là |a|, trục giữa là y = d, chu kỳ là 2π/|b| nếu b ≠ 0. Góc trong mô phỏng tính theo radian."],
  ],
  'hinh-khong-gian': [
    ["Đọc hình chiếu","Cạnh nhìn thấy vẽ nét liền, cạnh ở phía sau vẽ nét đứt. Hình tròn nhìn xiên thường có dạng elip. Kích thước đọc từ tham số và nhãn, vì hình chiếu làm biến dạng góc và độ dài."],
    ["Thể tích","Lăng trụ và hình trụ có V = Sđáy × h. Hình chóp và hình nón có V = Sđáy × h/3. Hình cầu bán kính r có V = 4πr³/3."],
    ["Diện tích và đường sinh","Diện tích toàn phần bằng diện tích mặt bên cộng diện tích các đáy. Hình nón có đường sinh l = √(r²+h²) và Sxq = πrl. Hình cầu có diện tích 4πr²."],
    ["Thiết diện giữa chiều cao","Với chóp hoặc nón, thiết diện song song đáy ở nửa chiều cao có kích thước dài bằng một nửa và diện tích bằng một phần tư đáy. Hãy bật thiết diện để so sánh với lăng trụ hoặc hình trụ."],
  ],
  'vector': [
    ["Tọa độ và độ dài","Vectơ từ A(x₁, y₁) đến B(x₂, y₂) có tọa độ (x₂ − x₁, y₂ − y₁). Vectơ (x, y) có độ dài √(x²+y²)."],
    ["Cộng, trừ và hình bình hành","Cộng từng tọa độ tương ứng. Khi hai vectơ có chung gốc, đường chéo của hình bình hành biểu diễn tổng. Lấy u − v bằng cách cộng u với vectơ đối của v."],
    ["Tích vô hướng và góc","u·v = uₓvₓ + uᵧvᵧ = |u||v| cos θ. Hai vectơ khác 0 vuông góc nếu tích vô hướng bằng 0. Góc với vectơ 0 không xác định."],
    ["Ví dụ tự kiểm tra","Cho u = (3, 0) và v = (0, 4). Tổng u + v = (3, 4) có độ dài 5, còn tích vô hướng bằng 0. Hãy kiểm tra bằng thanh chỉnh tọa độ."],
  ],
  'nem-xien': [
    ["Tách vận tốc ban đầu","Vận tốc ngang ban đầu là v₀ cos α. Vận tốc đứng ban đầu là v₀ sin α. Khi bỏ qua lực cản, vₓ giữ nguyên còn vᵧ = v₀ sin α − gt."],
    ["Đọc điểm cao nhất","Ở đỉnh, vᵧ = 0 nhưng vật vẫn chuyển động ngang. Gia tốc trọng trường vẫn hướng xuống, kể cả ở đỉnh quỹ đạo."],
    ["Tầm xa và thời gian bay","Nếu vật trở về đúng độ cao lúc ném, T = 2v₀ sin α/g và R = v₀² sin(2α)/g. Trong điều kiện này, góc 45° cho tầm xa lớn nhất với cùng v₀."],
    ["Thử hai góc bù","Giữ cùng tốc độ, so sánh góc 30° và 60°. Tầm xa bằng nhau theo mô hình, còn góc 60° đạt đỉnh cao hơn và ở trên không lâu hơn."],
  ],
  'mach-dien-3d': [
    ["Định luật Ôm","U = IR trên điện trở. Khi U tính bằng vôn và R bằng ôm, I tính bằng ampe. Mở công tắc làm mất đường kín nên dòng điện bằng 0."],
    ["Mắc nối tiếp","Hai điện trở có R tương đương bằng R₁ + R₂. Dòng điện qua từng phần tử bằng nhau. Hiệu điện thế nguồn bằng tổng các hiệu điện thế thành phần."],
    ["Mắc song song","Hai nhánh có chung hiệu điện thế. Dòng mạch chính bằng tổng dòng các nhánh. Công thức là 1/R tương đương = 1/R₁ + 1/R₂."],
    ["Ví dụ và độ sáng","Với nguồn 12 V và hai điện trở 6 Ω song song, mỗi nhánh có 2 A và ampe kế tổng chỉ 4 A. Độ sáng đèn được minh họa theo công suất P = UI = I²R."],
  ],
  'luc-tu-ban-tay': [
    ["Bàn tay trái xác định lực","Để từ trường B hướng vào lòng bàn tay trái, hướng bốn ngón theo dòng điện quy ước I, ngón cái choãi 90° chỉ lực từ F. Đảo riêng B hoặc I thì F đổi chiều. Đảo cả hai thì F giữ chiều."],
    ["Bàn tay phải với dây thẳng","Nắm tay phải quanh dây, ngón cái chỉ dòng điện quy ước. Bốn ngón khum chỉ chiều các đường sức từ dạng đường tròn quanh dây."],
    ["Bàn tay phải với ống dây","Đặt bốn ngón khum theo chiều dòng điện quanh các vòng dây. Ngón cái chỉ chiều từ trường trong lòng ống và hướng về đầu Bắc."],
    ["Độ lớn và trường hợp đặc biệt","F = B I ℓ sin α, với α là góc giữa dây và B. Lực lớn nhất khi dây vuông góc với B và bằng 0 khi dây song song với B."],
  ],
  'mat-phang-nghieng': [
    ["Chọn trục theo mặt dốc","Phân tích P = mg thành thành phần dọc dốc mg sin α và thành phần ép vào mặt dốc mg cos α. Nếu vật không gia tốc theo phương vuông góc dốc, phản lực N = mg cos α."],
    ["Ma sát nghỉ và ma sát trượt","Ma sát nghỉ tăng đến tối đa μₙN để giữ vật đứng yên. Khi vật trượt xuống, ma sát trượt μₜN hướng lên dốc. Mô phỏng dùng chung một hệ số cho hai giá trị."],
    ["Tính gia tốc","Với vật đang trượt xuống và bỏ qua các lực khác, a = g(sin α − μₜ cos α). Khối lượng triệt tiêu trong công thức, dù độ lớn từng lực vẫn phụ thuộc khối lượng."],
    ["Thử tới ngưỡng trượt","Khi μ = 0,5, vật bắt đầu trượt khi tan α vượt 0,5, tức góc khoảng 26,6°. Hãy chỉnh góc ở hai phía của ngưỡng và so sánh."],
  ],
  'con-lac-lo-xo': [
    ["Lực kéo về","Trong phạm vi đàn hồi, lực của lò xo là F = −kx. Dấu trừ cho biết lực luôn kéo vật về vị trí cân bằng."],
    ["Tần số và chu kỳ","Tần số góc ω = √(k/m) và chu kỳ T = 2π√(m/k). Tăng độ cứng làm dao động nhanh hơn. Tăng khối lượng làm dao động chậm hơn."],
    ["Theo dõi năng lượng","Ở biên, vận tốc bằng 0 và thế năng cực đại. Qua vị trí cân bằng, tốc độ và động năng đạt cực đại. Khi bỏ qua ma sát, cơ năng không đổi và bằng kA²/2."],
    ["Đọc đồ thị x(t)","Một chu kỳ là thời gian giữa hai đỉnh liên tiếp của đồ thị. Tăng biên độ làm đồ thị cao hơn. Trong mô hình điều hòa lý tưởng, chu kỳ giữ nguyên."],
  ],
  'phan-ung-hoa-hoc': [
    ["Cân bằng bằng hệ số","Giữ nguyên chỉ số dưới trong công thức. Chỉ thay hệ số đứng trước chất sao cho số nguyên tử của từng nguyên tố bằng nhau ở hai vế."],
    ["Tìm chất giới hạn","Chia số mol ban đầu của từng chất tham gia cho hệ số tương ứng. Giá trị nhỏ nhất là mức phản ứng tối đa theo lý thuyết. Các chất đạt cùng giá trị nhỏ nhất sẽ hết cùng lúc."],
    ["Tính chất dư và sản phẩm","Với CuSO₄ + 2NaOH → Cu(OH)₂ + Na₂SO₄, dùng 1 mol CuSO₄ và 1 mol NaOH. NaOH giới hạn, tạo 0,5 mol mỗi sản phẩm và còn 0,5 mol CuSO₄."],
    ["Liên hệ hiện tượng với số mol","Theo dõi bảng khi mô phỏng đang chạy. Lượng chất tham gia giảm theo hệ số, lượng sản phẩm tăng. Tốc độ thực còn phụ thuộc nồng độ, nhiệt độ và cơ chế. Phản ứng thuận nghịch có thể dừng ở cân bằng trước giới hạn lý thuyết."],
  ],
  'hoa-huu-co': [
    ["Liên kết và hình học","Carbon no thường tạo bốn liên kết hướng theo hình tứ diện, góc gần 109,5°. Carbon ở C=C gần tam giác phẳng 120°. Carbon ở C≡C gần thẳng, góc gần 180°."],
    ["Cấu trúc và nhóm chức","Ancol có nhóm –OH gắn vào carbon no trong các ví dụ ở đây. Axit cacboxylic có –COOH. Este có –COO– nối hai phần của phân tử."],
    ["Quan sát vòng benzen","Sáu carbon tạo vòng phẳng. Mô hình vẽ xen kẽ liên kết đơn và đôi là một cách biểu diễn, còn các electron π được giải tỏa trên cả vòng."],
    ["So sánh phản ứng hữu cơ","Etilen có thể cộng Br₂ tại liên kết đôi nên màu brom nhạt dần. Axit axetic và etanol có thể tạo este và nước trong phản ứng thuận nghịch. Hãy tìm vị trí thay đổi trên mô hình."],
  ],
  'khai-niem-hoa-hoc': [
    ["Số hiệu nguyên tử và đồng vị","Số proton Z xác định nguyên tố. Nguyên tử trung hòa có số electron bằng Z. Các đồng vị cùng nguyên tố có số nơtron khác nhau."],
    ["Phân tử và đơn vị công thức","H₂O là một phân tử gồm hai nguyên tử H và một O. NaCl rắn tạo mạng ion, trong đó công thức cho biết tỉ lệ Na⁺ : Cl⁻ bằng 1 : 1."],
    ["Đổi khối lượng, số mol và số hạt","Dùng n = m/M và N = n × 6,02214076 × 10²³. Với khí lý tưởng ở 25 °C và 1 bar, V xấp xỉ 24,79n lít. Khi đổi điều kiện, thể tích mol cũng đổi."],
    ["Nhận biết axit, bazơ và muối","Quỳ tím chuyển đỏ trong môi trường axit, chuyển xanh trong môi trường bazơ. Phenolphtalein có màu hồng khi pH đủ cao. Muối tan có thể tạo dung dịch axit, bazơ hoặc trung tính tùy ion."],
  ],
};