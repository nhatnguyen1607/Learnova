import bankData from './field-bank.json';
import type { Control } from './experiments';

type Grading =
  | {type:'numeric';value:number;unit:string;absoluteTolerance:number}
  | {type:'choice';correctOptionId:string;options:{id:string;text:string}[]}
  | {type:'matching';pairs:Record<string,string>}
  | {type:'choiceAndNumber';option:string;value:number;unit:string}
  | {type:'exactCode'|'timeOfDay';value:string}
  | {type:'coordinate';column:number;row:number}
  | {type:'twoObjects';correctObjectId:string}
  | {type:'trueFalseWithReason'|'twoBooleansWithReason'|'rubricReview'};

type BankItem = {
  scenarioId:string;day:number;required:boolean;gradeBand:string;subject:string;level:string;format:string;
  sourceIds:string[];sourceLocator:string;sourceType:string;prompt:string;grading:Grading;solution:string;gameAction:string;title:string;
};

export type Field = Control & {answers:number[];tolerance?:number;input?:'bits'|'time'};
const amount=(label:string,answer:number,unit:string,min=0,max=Math.max(10,Math.ceil(answer*1.5)),step=1,tolerance=1e-8):Field=>
  ({label,unit,answers:[answer],min,max,step,initial:min,tolerance});
const options=(label:string,items:string[],...answers:number[]):Field=>
  ({label,options:['Chọn…',...items],answers,min:0,max:items.length,initial:0,step:1});

const review:Partial<Record<number,Field[]>> = {
  5:[options('Tuyến nhanh hơn',['Đường A','Đường B'],2),amount('Nhanh hơn',60,'s',0,180)],
  6:[options('Vị trí thanh giằng',['Chéo từ trái dưới lên phải trên','Chéo từ phải dưới lên trái trên','Ngang giữa khung'],1,2),
    options('Vì sao khung ít biến dạng?',['Hình chữ nhật cao hơn','Thanh giằng tạo hai tam giác','Hai cạnh dưới dài hơn'],2)],
  8:[options('Chỗ đặt trại',['Điểm A','Điểm B','Điểm C'],1),amount('Số ô nước đọng tại điểm chọn',2,'ô',0,12)],
  10:[options('Thời điểm',['08:00','12:00','16:00'],2),amount('Độ dài bóng tại thời điểm chọn',55,'cm',0,180)],
  16:[options('Mặt cản trượt mạnh hơn',['Mặt nhẵn','Mặt nhám'],2),amount('Độ chênh lực kế',15,'N',0,40)],
  24:[options('Lối hạn chế xáo trộn',['A · Xuyên qua vùng cây đang phục hồi','B · Theo lối mòn có sẵn'],2),
    options('Dữ kiện dùng để kiểm chứng',['Số ô trong vùng phục hồi bị giẫm','Tần số tín hiệu bộ đàm','Diện tích vùng phục hồi bị tuyến cắt qua'],1,3)],
  25:[options('Yếu tố thay đổi giữa hai khay',['Có hoặc không có lớp lá phủ','Đổi lớp lá và tăng lượng mưa','Đổi cả lớp lá và độ dốc'],1),
    options('Giữ điều kiện nào giống nhau?',['Loại đất, độ dốc, lượng mưa và thời gian','Chỉ giữ màu của hai khay'],1),
    options('Đại lượng đo',['Số lá khô trong khay','Lượng nước chảy ra','Màu của nước'],2)],
  28:[options('Điểm cần chỉnh',['Đổi sang vải khác','Gấp kín mép túi','Tăng cường độ mưa'],2),
    options('Cách thử lại',['Giữ vải và điều kiện mưa, quan sát khô/ướt','Đổi cả vải và hướng mưa','Bỏ mưa, chỉ nhìn túi'],1)],
  35:[options('Nhận định',['Đúng','Sai'],1),options('Vì sao?',['Nhánh B vẫn kín với nguồn','Hai bóng nằm trên một đường duy nhất','Mở A là ngắt nguồn chung'],1)],
  36:[options('Vị trí có đường nhìn thoáng',['A','B'],2),amount('Đường nhìn cao hơn sườn bao nhiêu?',11,'m',0,20)],
  38:[options('Có báo mã 1011 không hợp lệ?',['Có','Không'],1),options('Bắt được mọi lỗi lật hai bit?',['Có','Không'],2),
    options('Giải thích',['1011 có ba bit 1. Lật hai bit vẫn giữ tính chẵn lẻ.','1011 có hai bit 1. Đổi hai bit luôn đổi tính chẵn lẻ.'],1)],
  39:[options('Điểm hẹn',['Ô C','Ô D'],1),options('Cặp bằng chứng độc lập',['Bản đồ niêm yết và bản tin hôm nay','Bản tin hôm nay và bản tin cũ','Chỉ bản tin cũ'],1)],
  42:[amount('Giá trị đại diện',13,'phút',0,30)],
  50:[options('Cấu hình mái',['Không giằng','Có giằng'],2),
    options('Cặp số đo dùng làm căn cứ',['Có giằng 2 cm, không giằng 9 cm','Có giằng 9 cm, không giằng 2 cm','Chỉ so với độ cao của mái'],1)],
};

function fieldsFor(id:number,grading:Grading):Field[] {
  const custom=review[id];
  if(custom) return custom;
  if(grading.type==='numeric') {
    const step=Number.isInteger(grading.value)?1:Math.round(grading.value*10)===grading.value*10?.1:.01;
    return [amount('Kết quả đo hoặc tính',grading.value,grading.unit,0,Math.max(10,Math.ceil(grading.value*1.5)),step,grading.absoluteTolerance)];
  }
  if(grading.type==='choice') return [options('Phương án',grading.options.map(item=>item.text),grading.options.findIndex(item=>item.id===grading.correctOptionId)+1)];
  if(grading.type==='matching') {
    const categories=['hạt kín','dương xỉ','hạt trần','rêu'];
    return Object.entries(grading.pairs).map(([item,category])=>options('Mẫu '+item,categories,categories.indexOf(category)+1));
  }
  if(grading.type==='choiceAndNumber') return [options('Tuyến ít dốc hơn',['Tuyến A','Tuyến B'],grading.option==='A'?1:2),amount('Độ dốc',grading.value,grading.unit,0,25)];
  if(grading.type==='twoObjects') return [options('Hộp dựng thử',['Hộp A · 22 × 10 × 9 cm','Hộp B · 25 × 9 × 8 cm'],grading.correctObjectId==='A'?1:2)];
  if(grading.type==='coordinate') return [amount('Cột theo chiều Đông',grading.column,'',1,5),amount('Hàng theo chiều Bắc',grading.row,'',1,5)];
  if(grading.type==='exactCode') return [{label:'Mã ba bit',min:-1,max:7,step:1,initial:-1,answers:[Number.parseInt(grading.value,2)],input:'bits'}];
  if(grading.type==='timeOfDay') {
    const [hour,minute]=grading.value.split(':').map(Number);
    return [{label:'Giờ rời mốc',min:-1,max:1439,step:1,initial:-1,answers:[hour*60+minute],input:'time'}];
  }
  throw new Error('Thiếu bộ chấm cho mốc '+id);
}

const context = [
  'Dây đeo ba lô mắc trên cành. Đo vệt ngang của túi vải ném thử trước khi chọn cách lấy đồ.',
  'Cọc vàng bị khuất sau bụi cây. Dùng thước trên bản đồ để khoanh đúng khoảng tìm kiếm.',
  'Ba lô nghiêng về một bên. Chọn dụng cụ đo từng túi trước khi dời đồ.',
  'Trời sắp tối. Cân đồ tiếp tế trước khi đóng ba lô để còn chỗ cho vật dụng trên đường.',
  'Lối tắt ngắn hơn nhưng bùn làm chậm bước. So hai thời gian thay vì nhìn chiều dài.',
  'Khung trú xô sang một bên khi có gió. Đặt thanh giằng và so với khung chưa gia cố.',
  'Vải của trạm chỉ còn một cuộn. Trải phẳng hai mặt mái để ước lượng phần cần cắt.',
  'Mưa đã tạnh nhưng nước còn đọng quanh trại. Dùng số liệu của đợt mưa này để chọn nền.',
  'Lắp hộp bìa mẫu để giữ giấy khô. Kiểm tra các mặt khi gấp lên.',
  'Chỗ phơi dụng cụ bị bóng che. Nhìn ba dấu bóng của cùng một cọc trong ngày.',
  'Đội kiểm kê nước niêm phong qua từng ngày. Mỗi lần lấy nước làm thay đổi lượng còn lại.',
  'Vạch trên can đã mờ. Dùng ca chia mL để đặt lại nhãn.',
  'Mẫu nhìn trong hơn sau lọc vẫn có thể chứa chất hòa tan. So hạt và màu trong khay thử ảo.',
  'Nước bám bên ngoài khay lạnh dù khay không thủng. Quan sát giọt trong hộp kính mô phỏng.',
  'Sỏi mẫu không có cạnh đều để đo bằng thước. Dùng vạch nước và số chỉ cân.',
  'Xe mẫu trượt trên hai tấm nền. So lực kế khi giữ cùng tải, góc dây và tốc độ.',
  'Đẩy thùng mẫu theo ray trong sân trạm. Lực kế và thước đường đi cùng ghi một lượt thử.',
  'Muốn nhấc một đầu kiện, nhóm thử các điểm đặt tay trên đòn mẫu.',
  'Kiện hàng có hai mặt đáy khác diện tích. Đặt nó lên tấm đỡ phẳng và kiểm tra lực ép.',
  'Một chấm trên bánh giúp đếm đủ bốn vòng. Đổi vòng lăn thành chiều dài vệt đi.',
  'Bốn chậu quan sát cùng có màu xanh. Nhìn rễ, túi bào tử, nón và quả để phân nhóm.',
  'Đội đánh dấu bốn ô ở bìa rừng. Từ số cá thể và diện tích mẫu, ước lượng mật độ.',
  'Máy ảnh mô phỏng ghi lại côn trùng di chuyển giữa hai hoa cùng loài.',
  'Một đường cắt qua khu phục hồi. So bản đồ hai lối và chọn số liệu thể hiện tác động.',
  'Mưa làm nước chảy ra khỏi hai khay đất. Chỉ đổi lớp lá phủ để kiểm tra tác dụng của nó.',
  'Trạm đo mực nước từ bờ. So hai mốc giờ trên bảng cảm biến.',
  'Một hộp nổi trong bể thử của trạm. Đọc thể tích nước bị chiếm chỗ mà không dùng hộp chở người.',
  'Bản đồ trong túi đọng nước ở mép. So hai túi cùng vải và thử lại trong điều kiện cũ.',
  'Lối thấp đã đóng. Dùng độ cao và quãng ngang để so hai lối còn mở.',
  'Mang đồ ướt tốn sức. Cân cùng một miếng vải trước và sau mưa thử.',
  'Biển phản quang cần nhận đúng tia từ gương mẫu. Dùng đường pháp tuyến làm mốc góc.',
  'Pin của bộ đèn đã dùng một phần. Kiểm tra ngân sách điện năng trước ca trực.',
  'Sương làm các mảng màu khó phân biệt. So chữ và mũi tên trong bản xám.',
  'Biển mẫu đọc được ở cự li đã biết. So chiều cao và cự li theo cùng tỉ lệ trong sa bàn.',
  'Đèn trái cần tắt để tiết kiệm điện. Sơ đồ mạch ảo cho thấy hai nhánh của bộ đèn.',
  'Điểm phát cao chưa chắc nhìn thấy trạm. So tia thẳng với mặt cắt sườn đồi.',
  'Mỗi ô có đúng ba bit. Gửi nguyên mã trên bảng để trạm nhận đúng vị trí.',
  'Một nhịp có thể bị lật trên kênh. Dùng tính chẵn lẻ để nhận biết giới hạn của bước kiểm tra.',
  'Hai bản tin chỉ hai điểm hẹn. Đối chiếu bản đồ với nguồn còn hiệu lực.',
  'Bộ đếm mô phỏng ghi các ký hiệu đang gửi. Ước lượng thời lượng để nhường kênh cho nhóm sau.',
  'Cả hai lối đều mở. Cộng thời gian từng chặng để chọn đường.',
  'Một lượt chạy mất lâu hơn các lượt còn lại. Giữ đủ số đo khi chọn giá trị đại diện.',
  'Đạo cụ vừa dài vừa hẹp. Đo cạnh trong của hộp trước khi thử xoay đặt đồ.',
  'Hai cách đeo cần được thử trong cùng điều kiện. Cô Linh yêu cầu nêu rõ biến thay đổi.',
  'Nhãn dung dịch rách sau mưa. Dùng khối lượng chất màu và nước để ghi nhãn mẫu mô phỏng.',
  'Cột và hàng trên sơ đồ có quy ước riêng. Đặt chốt theo hướng Đông Bắc.',
  'Trạm cần độ dài đoạn nối hai mốc trên sơ đồ. Hai độ lệch theo Đông và Bắc vuông góc.',
  'Nhóm phải đến cổng đúng giờ và còn khoảng đệm. Đếm ngược từ giờ hẹn.',
  'Hai sườn có cùng khoảng cao giữa các đường đồng mức. So khoảng cách ngang giữa chúng.',
  'Cô Linh cần một quyết định có căn cứ. Dùng hai số đo từ cùng phép thử để giải thích vì sao giữ thanh giằng.',
];

const observation:Partial<Record<number,string[]>> = {
  1:['Mốc đầu · 0 s · 0 m ngang','Mốc sau · 0,5 s · 3 m ngang'],
  2:['Thước trên giấy · 4 cm','Tỉ lệ · 1:2.000'],
  4:['Giới hạn · 6.000 g','Ống mẫu · 1.250 g','Dây · 750 g','Áo · 1.500 g','Hộp đồ · 2.000 g'],
  5:['A · 180 m · 0,6 m/s','B · 240 m · 1 m/s'],
  7:['Hai mặt mái giống nhau','Dài 2,4 m · rộng theo mặt nghiêng 1,5 m'],
  8:['A · 122 m · 2 ô nước','B · 116 m · 9 ô nước','C · 120 m · 3 ô nước'],
  10:['08:00 · 160 cm','12:00 · 55 cm','16:00 · 130 cm'],
  15:['Trước khi thả sỏi · 58 mL','Sau khi thả chìm · 76 mL','Khối lượng · 45 g'],
  16:['Mặt nhẵn · 30 N','Mặt nhám · 45 N'],
  21:['A · Thảm không rễ thật','B · Túi bào tử dưới lá','C · Hạt lộ trên nón','D · Hoa và hạt trong quả'],
  22:['Mỗi ô · 2 m²','Số cá thể theo ô · 3, 5, 2, 6'],
  26:['14:00 · 18 cm','16:00 · 30 cm'],
  29:['Độ chênh cao · 12 m','Quãng ngang A · 80 m','Quãng ngang B · 120 m'],
  31:['Tia tới với mặt gương · 35°','Pháp tuyến vuông góc mặt gương'],
  32:['Năng lượng đầu ca · 9 Wh','Đèn · 3 W','Thời gian · 2 giờ'],
  36:['A · Đường nhìn 90 m · sườn 96 m','B · Đường nhìn 107 m · sườn 96 m'],
  37:['A · 001','B · 010','C · 101','D · 110'],
  39:['Bản đồ · Trạm ở ô C','Tin hôm nay · Ô C, mái đỏ','Tin cũ · Ô D'],
  42:['Ba lượt · 12, 19, 13 phút'],
  43:['Đạo cụ · 24 × 8 × 7 cm','Lòng hộp A · 22 × 10 × 9 cm','Lòng hộp B · 25 × 9 × 8 cm'],
  46:['Điểm xuất phát · (2, 2)','Đông tăng cột · Bắc tăng hàng'],
  48:['Hẹn chính · 16:20','Đi 27 phút · dự phòng 8 phút'],
  50:['Cùng tải thử','Không giằng · 9 cm','Có giằng · 2 cm'],
};

export const fieldSources=Object.values(bankData.sources).filter((source,index,sources)=>
  sources.findIndex(item=>item.url===source.url)===index,
);
const sources=bankData.sources as Record<string,{label:string;url:string}>;
const firstHints = [
  'Lấy độ dịch chuyển ngang chia cho thời gian.', 'Đổi cm trên bản đồ ra cm thực rồi đổi sang mét.', 'Phân biệt khối lượng với lực.',
  'Đổi giới hạn ba lô sang gam. Cộng các món trước khi trừ.', 'Tính riêng thời gian từng tuyến bằng độ dài chia tốc độ.',
  'Tìm cách tạo các tam giác trong khung khớp quay.', 'Tính trên mặt vải nghiêng rồi cộng hai mặt.',
  'So số ô đọng nước giữa ba điểm trong cùng lượt thử.', 'Hình lập phương cần đủ sáu mặt, mỗi mặt chiếm một vị trí khi gấp.',
  'Cùng một cọc, tia nắng càng gần phương thẳng đứng thì bóng càng ngắn.', 'Lượt thứ hai tính trên lượng còn lại sau lượt đầu.',
  'Mỗi lít bằng 1.000 mL.', 'Phân biệt hạt rắn lơ lửng với chất đã hòa tan.', 'Giọt nằm bên ngoài khay, ở nơi hơi tiếp xúc bề mặt lạnh.',
  'Thể tích sỏi bằng phần mực nước dâng. Sau đó dùng khối lượng chia thể tích.', 'Kéo đều nghĩa là so được số chỉ lực kế giữa hai mặt.',
  'Khi lực cùng hướng chuyển động, công bằng lực nhân quãng đường.', 'So khoảng cách từ điểm đặt lực đến điểm tựa.',
  'Áp suất trung bình bằng lực ép chia diện tích tiếp xúc.', 'Mỗi vòng lăn đi được một chu vi bánh.',
  'Nhìn đặc điểm sinh sản trước khi xét màu hoặc kích thước.', 'Chia tổng cá thể cho tổng diện tích bốn ô.',
  'Xác định điểm bắt đầu và điểm đến của hạt phấn.', 'Xét phần tuyến chồng lên vùng phục hồi, rồi chọn cách đo.',
  'Chỉ thay đổi yếu tố đang muốn kiểm tra.', 'Lấy độ tăng mực nước chia cho thời gian giữa hai mốc.',
  'Đổi thể tích bị chiếm chỗ sang m³ trước khi nhân trọng lượng riêng.', 'So điểm khác duy nhất của hai túi.',
  'Dùng quãng ngang, sau đó nhân tỉ số với 100.', 'Trừ khối lượng trước thử khỏi khối lượng sau thử.',
  'Góc phản xạ đo với pháp tuyến. Đổi góc tới về cùng mốc.', 'Lấy điện năng ban đầu trừ công suất nhân thời gian.',
  'Hãy hình dung cả bốn mẫu khi bỏ màu. Xét độ sáng và nét chữ.', 'Giữ tỉ số chiều cao chia khoảng cách không đổi.',
  'Lần theo đường đi từ nguồn qua nhánh B.', 'So độ cao tia với sườn ngay tại chỗ cắt.',
  'Tra đúng dòng của ô đang đứng. Giữ đủ ba vị trí.', 'Đếm số bit 1 và xét lại tính chẵn lẻ sau khi lật hai bit.',
  'Tìm hai nguồn độc lập thống nhất về một ô.', 'Chia số ký hiệu cho tốc độ truyền.',
  'Cộng thời gian các chặng riêng cho từng tuyến.', 'Sắp ba thời gian tăng dần trước khi lấy số giữa.',
  'So cạnh dài nhất của đạo cụ với cạnh dài nhất mỗi hộp.', 'Chỉ đổi biến cần thử. Giữ các điều kiện còn lại giống nhau.',
  'Khối lượng toàn dung dịch gồm cả nước và chất màu.', 'Đông đổi cột, Bắc đổi hàng.',
  'Hai độ lệch là hai cạnh góc vuông. Tìm cạnh huyền.', 'Cộng thời gian đi và dự phòng rồi trừ khỏi giờ hẹn.',
  'Cùng chênh cao, quãng ngang càng ngắn thì sườn càng dốc.', 'Chọn số đo từ hai lần thử chịu cùng một lực.',
];
export const fieldScenarios=(bankData.items as BankItem[]).map(item=>{
  const id=Number(item.scenarioId);
  return {
    ...item,id,story:context[id-1],question:id===16?item.prompt.replace('và góc dây','và dây kéo nằm ngang'):item.prompt,evidence:observation[id]??[],
    topic:item.subject,source:sources[item.sourceIds[0]]?.url,explanation:item.solution,
    hints:[firstHints[id-1],observation[id]?.length
      ? 'Đối chiếu lần lượt các mốc: '+observation[id].join(' · ')+'.'
      : 'Đánh dấu điều đang thay đổi và điều giữ nguyên trong đề rồi đối chiếu với từng ô trả lời.'] as [string,string],
    task:{kind:'field' as const,fields:fieldsFor(id,item.grading)},
  };
});

export function fieldReadout(field:Field,value:number) {
  if(field.options) return field.options[value]??'Chưa chọn';
  if(field.input==='bits') return value<0?'Chưa nhập mã':value.toString(2).padStart(3,'0');
  if(field.input==='time') return value<0?'Chưa đặt giờ':String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
  return value.toLocaleString('vi-VN')+(field.unit?' '+field.unit:'');
}
