export type FieldEvent = {reading:string; fields?:Record<number,number>; verify?:boolean};
type Guide={instruction:string;inputs:number[]};
const guide=(instruction:string,inputs:number[]=[0]):Guide=>({instruction,inputs});

export type InstrumentStyle='throw'|'ruler'|'roof'|'shadow'|'glass'|'rail'|'lever'|'pressure'|'wheel'|'water'|'float'|'battery'|'sign'|'radio'|'grid'|'clock';
type Instrument={
  style:InstrumentStyle; label:string; unit:string; min:number; max:number; step:number; start:number;
  marks?:number[]; guide:Guide; observe:(value:number)=>FieldEvent;
};
const fmt=(value:number)=>value.toLocaleString('vi-VN',{maximumFractionDigits:2});
const preview=(reading:string):FieldEvent=>({reading});
const result=(reading:string,...values:number[]):FieldEvent=>({
  reading,verify:true,fields:Object.fromEntries(values.map((value,i)=>[i,value])),
});
export const instruments:Partial<Record<number,Instrument>>={
  1:{style:'throw',label:'Phát lại đoạn bay',unit:'s',min:0,max:.5,step:.05,start:0,marks:[0,.25,.5],
    guide:guide('Kéo núm dọc vệt bay tới mốc 0,5 giây để đọc độ dịch ngang.'),
    observe:t=>t<.5?preview(fmt(t)+' s · đi ngang '+fmt(6*t)+' m'):result('Đo giữa hai cọc · 3 m trong 0,5 s',3/.5)},
  2:{style:'ruler',label:'Thước bản đồ',unit:'cm',min:0,max:6,step:.25,start:0,marks:[0,2,4,6],
    guide:guide('Kéo đầu thước di động đến cọc thứ hai. Cọc đầu giữ nguyên.'),
    observe:d=>result('Thước '+fmt(d)+' cm · tỉ lệ 1:2.000 · vòng tìm kiếm '+fmt(d*20)+' m',d*20)},
  7:{style:'roof',label:'Mặt mái trải phẳng',unit:'mặt',min:0,max:2,step:1,start:0,marks:[0,1,2],
    guide:guide('Kéo gá vải để lần lượt trải cả hai mặt mái ra bàn đo.'),
    observe:n=>result(n+' mặt đo · diện tích vải '+fmt(n*2.4*1.5)+' m²',n*2.4*1.5)},
  10:{style:'shadow',label:'Thời điểm',unit:'giờ',min:8,max:16,step:4,start:8,marks:[8,12,16],
    guide:guide('Kéo núm tua giờ. Dùng vạch dọc để so bóng của cùng một cọc.',[0,1]),
    observe:hour=>{const i=(hour-8)/4;return result(hour+':00 · bóng '+[160,55,130][i]+' cm',i+1,[160,55,130][i]);}},
  14:{style:'glass',label:'Nhiệt độ kính',unit:'°C',min:5,max:30,step:5,start:25,marks:[5,15,25],
    guide:guide('Kéo nhiệt độ kính xuống dưới vạch điểm sương. Nhìn vị trí giọt xuất hiện.'),
    observe:t=>t<15?result('Giọt xuất hiện ở mặt ngoài kính lạnh: hơi nước thành nước lỏng.',2):preview('Kính '+t+' °C · chưa thấy giọt ở mặt ngoài.')},
  17:{style:'rail',label:'Hành trình thùng',unit:'m',min:0,max:6,step:.5,start:0,marks:[0,2,4,6],
    guide:guide('Kéo thùng hết quãng đường trên ray. Đồng hồ lực giữ ở 35 N.'),
    observe:d=>result('Lực 35 N · dịch '+fmt(d)+' m · công '+fmt(35*d)+' J',35*d)},
  18:{style:'lever',label:'Khoảng cách tay nắm',unit:'cm',min:10,max:90,step:10,start:30,marks:[10,30,60,90],
    guide:guide('Kéo tay nắm ra xa hoặc lại gần điểm tựa và so lực cần dùng.'),
    observe:d=>result('Cùng mômen mẫu 18 N·m · cách trục '+d+' cm · lực '+fmt(1800/d)+' N',d>30?2:d<30?1:4)},
  19:{style:'pressure',label:'Diện tích đáy',unit:'m²',min:.02,max:.06,step:.02,start:.02,marks:[.02,.04,.06],
    guide:guide('Kéo kiện sang mặt đỡ rộng. Mô hình giữ nguyên trọng lực 120 N.'),
    observe:d=>result('Lực ép 120 N · đáy '+fmt(d)+' m² · áp suất '+fmt(120/d)+' Pa',120/d)},
  20:{style:'wheel',label:'Bánh lăn không trượt',unit:'vòng',min:0,max:4,step:1,start:0,marks:[0,1,2,3,4],
    guide:guide('Kéo bánh dọc đường. Theo dõi chấm vàng trở lại vị trí cũ sau mỗi vòng.'),
    observe:n=>result(n+' vòng · vệt đi '+fmt(n*2*3.14*.25)+' m',n*2*3.14*.25)},
  26:{style:'water',label:'Mốc cảm biến',unit:'giờ',min:14,max:16,step:1,start:14,marks:[14,15,16],
    guide:guide('Kéo đầu dò từ mốc 14:00 đến 16:00 để so hai vạch nước.'),
    observe:t=>t<16?preview('Mốc đầu 14:00 · 18 cm. Kéo tới mốc cuối 16:00.'):result('Từ 18 lên 30 cm trong 2 giờ · trung bình 6 cm/giờ',(30-18)/(16-14))},
  27:{style:'float',label:'Thể tích chìm',unit:'cm³',min:0,max:500,step:50,start:0,marks:[0,100,300,500],
    guide:guide('Kéo hộp xuống nước tới vạch chiếm chỗ 300 cm³ rồi đọc lực kế.'),
    observe:v=>result('Chiếm chỗ '+v+' cm³ · lực đẩy '+fmt(v/100)+' N',v/100)},
  32:{style:'battery',label:'Ca bật đèn 3 W',unit:'giờ',min:0,max:3,step:.5,start:0,marks:[0,1,2,3],
    guide:guide('Kéo đồng hồ ca trực đến 2 giờ. Nhìn các ô pin bị trừ theo mức tiêu thụ.'),
    observe:t=>result('Đã dùng '+fmt(3*t)+' Wh · còn '+fmt(9-3*t)+' Wh',9-3*t)},
  34:{style:'sign',label:'Chiều cao biển ở vạch 6 m',unit:'cm',min:20,max:100,step:5,start:40,marks:[20,40,60,80,100],
    guide:guide('Kéo mép biển đến khi khớp khung nhìn của mẫu ở cự li 4 m.'),
    observe:h=>result('Biển '+h+' cm ở 6 m · mẫu 40 cm ở 4 m',h)},
  40:{style:'radio',label:'Ký hiệu đã phát',unit:'ký hiệu',min:0,max:24,step:4,start:0,marks:[0,8,16,24],
    guide:guide('Đẩy con chạy đến hết dãy 24 ký hiệu. Mỗi nấc gửi thêm bốn ký hiệu.'),
    observe:n=>result(n+'/24 ký hiệu · '+fmt(n/4)+' giây',n/4)},
  47:{style:'grid',label:'Đầu thước trên cạnh Bắc',unit:'m',min:0,max:80,step:10,start:0,marks:[0,20,40,60,80],
    guide:guide('Giữ cạnh Đông ở 60 m. Kéo đầu thước Bắc đến mốc 80 m và đọc cạnh chéo.'),
    observe:n=>result('Đông 60 m · Bắc '+n+' m · đường thẳng '+fmt(Math.hypot(60,n))+' m',Math.round(Math.hypot(60,n)))},
  48:{style:'clock',label:'Giờ xuất phát',unit:'',min:900,max:990,step:5,start:900,marks:[900,930,960,990],
    guide:guide('Kéo chốt giờ xuất phát. Thanh hành trình cộng 27 phút đi và 8 phút dự phòng.'),
    observe:m=>{const h=(t:number)=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');return result('Rời '+h(m)+' · đến '+h(m+27)+' · hết dự phòng '+h(m+35)+' / hẹn 16:20',m);}},
};

export type Route={label:string;distance:number;reading:string;value:number;proof?:number};
type RouteStudy={style:'path'|'rain'|'pull'|'habitat'|'slope'|'signal'|'network'|'contour';guide:Guide;routes:Route[]};
export const routeStudies:Partial<Record<number,RouteStudy>>={
  5:{style:'path',guide:guide('Kéo đồng hồ dọc từng đường để đo thời gian. Sau đó kéo cờ đến lối muốn đi.',[0,1]),routes:[
    {label:'Lối A',distance:180,reading:'180 m / 0,6 m/s = 300 s',value:300},
    {label:'Lối B',distance:240,reading:'240 m / 1 m/s = 240 s',value:240}]},
  8:{style:'rain',guide:guide('Kéo đầu phun qua từng ô trại để hiện vùng nước đọng. Đặt cờ vào ô ít nước nhất.',[0,1]),routes:[
    {label:'Ô A · 122 m',distance:122,reading:'A đọng 2 ô nước',value:2},
    {label:'Ô B · 116 m',distance:116,reading:'B đọng 9 ô nước',value:9},
    {label:'Ô C · 120 m',distance:120,reading:'C đọng 3 ô nước',value:3}]},
  16:{style:'pull',guide:guide('Kéo vật trượt qua hai bề mặt với cùng góc dây. Gắn cờ lên mặt có lực cản lớn hơn.',[0,1]),routes:[
    {label:'Mặt nhẵn',distance:30,reading:'Lực kế mặt nhẵn đọc 30 N',value:30},
    {label:'Mặt nhám',distance:45,reading:'Lực kế mặt nhám đọc 45 N',value:45}]},
  24:{style:'habitat',guide:guide('Kéo đầu dò chạy qua hai lối. Những ô bị giẫm sẽ đổi màu. Gắn cờ vào lối ít xáo trộn.',[0,1]),routes:[
    {label:'Lối A · 5 phút',distance:5,reading:'A đi cắt qua 4 ô đang phục hồi',value:4},
    {label:'Lối B · 8 phút',distance:8,reading:'B đi theo lối mòn, không giẫm ô phục hồi',value:0}]},
  29:{style:'slope',guide:guide('Kéo đầu thước ngang tới cuối từng mặt cắt. Gắn cờ vào dốc thoải hơn.',[0,1]),routes:[
    {label:'Dốc A',distance:80,reading:'Cao 12 m / ngang 80 m · 15%',value:15},
    {label:'Dốc B',distance:120,reading:'Cao 12 m / ngang 120 m · 10%',value:10}]},
  36:{style:'signal',guide:guide('Kéo điểm phát qua mặt cắt để kiểm tra tia có vướng sườn. Gắn cờ vào vị trí thông.',[0,1]),routes:[
    {label:'Điểm A',distance:90,reading:'Tia ở 90 m, thấp hơn sườn 6 m',value:-6},
    {label:'Điểm B',distance:107,reading:'Tia ở 107 m, cao hơn sườn 11 m',value:11}]},
  41:{style:'network',guide:guide('Kéo đầu ghi qua từng đoạn để cộng thời gian. Dùng cờ đánh dấu lối nhanh hơn.'),routes:[
    {label:'Tuyến A',distance:19,reading:'A · 6 + 8 + 5 = 19 phút',value:19},
    {label:'Tuyến B',distance:17,reading:'B · 9 + 8 = 17 phút',value:17}]},
  49:{style:'contour',guide:guide('Trượt đầu dò qua các đường đồng mức. So khoảng cách ngang rồi gắn cờ vào sườn dốc hơn.'),routes:[
    {label:'Sườn A',distance:1,reading:'A · 1 cm giữa hai đường, chênh cao 10 m',value:1},
    {label:'Sườn B',distance:2.5,reading:'B · 2,5 cm giữa hai đường, chênh cao 10 m',value:2.5}]},
};
export function routeSelection(id:number,index:number):FieldEvent {
  const {routes}=routeStudies[id]!;
  const route=routes[index];
  let fields:number[];
  switch(id) {
    case 5: fields=[index+1,Math.abs(routes[0].value-routes[1].value)];break;
    case 16: fields=[index+1,Math.abs(routes[0].value-routes[1].value)];break;
    case 24: fields=[index+1,1];break;
    case 8:case 29:case 36: fields=[index+1,Math.max(0,route.value)];break;
    default: fields=[index+1];break;
  }
  return result(route.reading,...fields);
}
type PieceShape='board'|'bottle'|'cloth'|'funnel'|'cup'|'plant'|'frame'|'insect'|'stone'|'note'|'beam';
type Piece={label:string;shape:PieceShape};
type Assembly={guide:Guide;pieces:Piece[];bays:string[];style:'net'|'ration'|'filter'|'plants'|'quadrats'|'flowers'|'rain'|'bag'|'balance'|'contrast'|'evidence'|'sort'|'mix'|'frame';run?:string;exclusive?:boolean};
const part=(label:string,shape:PieceShape):Piece=>({label,shape});
export const assemblies:Partial<Record<number,Assembly>>={
  9:{style:'net',guide:guide('Kéo một bản bìa vào khuôn. Bấm cần gấp để kiểm tra sáu mặt.'),pieces:[
    part('A · Dải 6 ô','board'),part('B · Chữ thập','board'),part('C · Lưới 2 × 3','board'),part('D · 5 ô','board')],bays:['Khuôn gấp'],run:'GẤP BÌA',exclusive:true},
  11:{style:'ration',guide:guide('Kéo phần nước niêm phong qua khay ngày 1 và ngày 2 theo thứ tự.'),pieces:[
    part('Lượt 1 · 20%','bottle'),part('Lượt 2 · 25%','bottle')],bays:['Ngày 1','Ngày 2'],exclusive:true},
  13:{style:'filter',guide:guide('Đặt giấy lọc vào phễu rồi rót mẫu. Quan sát hạt trên lọc và màu phía dưới.'),pieces:[
    part('Giấy lọc','funnel'),part('Cát + màu','cup')],bays:['Miệng phễu','Ca rót'],run:'LỌC MẪU'},
  21:{style:'plants',guide:guide('Quan sát rễ, bào tử, nón và hoa. Kéo từng mẫu cây vào nhóm phù hợp.',[0,1,2,3]),pieces:[
    part('A · Thảm','plant'),part('B · Bào tử','plant'),part('C · Nón','plant'),part('D · Hoa','plant')],
    bays:['Hạt kín','Dương xỉ','Hạt trần','Rêu'],exclusive:true},
  22:{style:'quadrats',guide:guide('Đặt khung khảo sát lên lần lượt cả bốn ô. Bộ đếm ghi riêng số cá thể và diện tích.'),pieces:[
    part('Khung 2 m²','frame')],bays:['Ô A','Ô B','Ô C','Ô D']},
  23:{style:'flowers',guide:guide('Đưa côn trùng chạm bao phấn của hoa A rồi sang đầu nhụy của hoa B.'),pieces:[
    part('Côn trùng','insect')],bays:['Bao phấn A','Đầu nhụy B']},
  25:{style:'rain',guide:guide('Chạy mưa thử lần đầu. Phủ lá lên khay B, đặt cốc hứng rồi lặp lại cùng lượng mưa.',[0,1,2]),pieces:[
    part('Lớp lá','cloth'),part('Cốc hứng','cup')],bays:['Khay B','Đầu thoát'],run:'CHẠY MƯA'},
  28:{style:'bag',guide:guide('Thử mưa khi mép còn hở. Kéo dải che lên mép và thử lại ở cùng chế độ.',[0,1]),pieces:[
    part('Dải che','cloth')],bays:['Mép túi'],run:'MƯA THỬ'},
  30:{style:'balance',guide:guide('Cân lần lượt miếng vải trước và sau khi ướt. Bàn cân ghi đủ hai số đo.'),pieces:[
    part('Trước mưa','cloth'),part('Sau mưa','cloth')],bays:['Bàn cân'],exclusive:true},
  33:{style:'contrast',guide:guide('Bật kính xám, thử từng mẫu ở cùng cự li rồi kéo biển rõ hơn vào giá.'),pieces:[
    part('A · Xám nhạt','board'),part('B · Đỏ / xanh','board'),part('C · Trắng / đen','board'),part('D · Đen / đen','board')],
    bays:['Giá biển'],run:'KÍNH XÁM',exclusive:true},
  39:{style:'evidence',guide:guide('Kéo hai nguồn độc lập vào kẹp nhật ký. Đối chiếu ô mà cả hai cùng xác nhận.',[0,1]),pieces:[
    part('Bản đồ ô C','note'),part('Tin hôm nay · C','note'),part('Tin cũ · D','note')],bays:['Nguồn 1','Nguồn 2'],exclusive:true},
  42:{style:'sort',guide:guide('Kéo ba thẻ lên thước thời gian theo thứ tự từ nhỏ đến lớn. Đọc thẻ ở giữa.'),pieces:[
    part('12 phút','note'),part('19 phút','note'),part('13 phút','note')],bays:['Nhỏ','Giữa','Lớn'],exclusive:true},
  45:{style:'mix',guide:guide('Thêm chất màu và nước đã cân vào cùng cốc ảo. Theo dõi khối lượng dung dịch.'),pieces:[
    part('Chất màu · 5 g','cup'),part('Nước · 95 g','cup')],bays:['Cốc pha mẫu']},
  50:{style:'frame',guide:guide('Đẩy thử khung trống, kéo thanh giằng vào khớp rồi đẩy lại với cùng lực.',[0,1]),pieces:[
    part('Thanh giằng','beam')],bays:['Khớp chéo'],run:'ĐẨY KHUNG'},
};

export type AssemblyState={slots:number[];handled:number[];baseline:boolean;tested:boolean;monochrome:boolean};
export function assemblyEvent(id:number,s:AssemblyState,action:'drop'|'run',piece=-1):FieldEvent {
  const {slots,handled,baseline,tested,monochrome}=s;
  const at=(i:number,slot:number)=>slots[i]===slot;
  const full=slots.every(slot=>slot>=0);
  switch(id) {
    case 9:{
      const pattern=slots.findIndex(slot=>slot===0);
      if(pattern<0) return preview('Kéo một bản bìa vào khuôn trước.');
      if(action!=='run') return preview('Bản bìa đã nằm trong khuôn. Bấm cần gấp.');
      return result(['Các mặt cuối gặp nhau và chồng lên nhau.','Sáu mặt khép kín, mỗi mặt có một vị trí.','Có mặt chồng lên nhau khi gấp lưới.','Hộp chỉ có năm mặt, còn hở.'][pattern],pattern+1);
    }
    case 11:
      if(at(1,1)&&!at(0,0)) return preview('Cần trừ lượt ngày 1 trước khi cấp nước ngày 2.');
      if(at(0,0)&&at(1,1)) return result('2.500 mL → 2.000 mL → 1.500 mL. Lượt hai dùng 25% lượng còn lại.',2500*.8*.75);
      return preview(at(0,0)?'Đã cấp ngày 1 · còn 2.000 mL.':'Đặt từng lượt vào đúng ngày.');
    case 13:
      if(!at(0,0)||!at(1,1)) return preview('Đặt giấy lọc ở phễu và mẫu vào vị trí rót.');
      return action==='run'?result('Cát nằm trên giấy lọc. Dịch thu vẫn có màu hòa tan.',1):preview('Mẫu đã sẵn sàng. Bấm bộ lọc.');
    case 21:
      return full?result('Đã đặt đủ bốn mẫu vào các nhóm.',...slots.map(slot=>slot+1)):preview(slots.filter(slot=>slot>=0).length+'/4 mẫu đã vào khay.');
    case 22:{
      const total=handled.reduce((sum,index)=>sum+[3,5,2,6][index],0);
      const count=handled.length;
      return count===4?result('Tổng '+total+' cá thể trên '+(count*2)+' m² · '+fmt(total/(count*2))+' cá thể/m²',total/(count*2))
        :preview(count+'/4 ô đã khảo sát · '+total+' cá thể · '+count*2+' m².');
    }
    case 23:
      if(at(0,0)) return preview('Côn trùng lấy hạt phấn tại bao phấn A. Đưa sang đầu nhụy B.');
      return at(0,1)&&handled.includes(0)?result('Hạt phấn đã được đưa đến đầu nhụy B.',3)
        :preview('Đưa côn trùng qua bao phấn A trước.');
    case 25:
      if(action!=='run') return preview('Giữ cùng loại đất, độ dốc và lượng mưa. Bấm chạy để đọc lượng chảy.');
      if(!at(0,0)) return preview('Mẫu đối chứng không phủ lá · chảy 80 mL. Phủ lá lên B rồi chạy lại.');
      return baseline&&at(1,1)?result('Cùng một lượng mưa · không lá 80 mL, có lá 45 mL.',1,1,2)
        :preview('Đặt cốc ở đầu thoát và có số đo đối chứng trước.');
    case 28:
      if(action!=='run') return preview('Dải che ở mép túi. Bấm mưa thử với cùng điều kiện.');
      if(!at(0,0)) return preview('Mép hở · nước lọt vào túi. Lần sau giữ cùng chế độ mưa.');
      return baseline?result('Cùng loại vải, cùng mưa · mép hở ướt, mép kín khô.',2,1)
        :preview('Cần thử túi hở trước để có số liệu đối chiếu.');
    case 30:
      return handled.length===2?result('Cân 85 g trước mưa và 117 g sau mưa · tăng 32 g.',117-85)
        :preview(piece===0?'Vải trước mưa · cân 85 g.':'Vải sau mưa · cân 117 g.');
    case 33:{
      const selected=slots.findIndex(slot=>slot===0);
      if(!monochrome) return preview('Bật kính xám để so tương phản sáng–tối.');
      if(selected<0) return preview('Kính xám đã bật. Kéo mẫu muốn thử vào giá.');
      const appearance=['Xám nhạt và trắng khó tách ở cùng cự li.','Hai màu mất khác biệt qua kính xám.','Mũi tên trắng rõ trên nền đen ở chế độ xám.','Chữ đen chìm vào nền đen.'][selected];
      return handled.length<2?preview(appearance+' Đổi mẫu để có số liệu so sánh.'):result(appearance,selected+1);
    }
    case 39:{
      const pinned=slots.flatMap((slot,index)=>slot>=0?[index]:[]);
      if(pinned.length<2) return preview('Đã ghim '+pinned.length+'/2 nguồn.');
      return pinned.includes(2)?result('Mã ô D trong bản tin cũ không khớp nguồn còn lại.',2,2)
        :result('Bản đồ và bản tin hôm nay cùng chỉ ô C, mái đỏ.',1,1);
    }
    case 42:{
      const ordered=[0,1,2].map(slot=>slots.findIndex(x=>x===slot));
      if(!full) return preview('Đặt đủ ba thẻ lên thước.');
      const times=ordered.map(i=>[12,19,13][i]);
      return times[0]<times[1]&&times[1]<times[2]?result(times.join(' < ')+' phút · mốc giữa '+times[1]+' phút',times[1])
        :preview(times.join(' · ')+' phút · đổi vị trí cho tới khi tăng dần.');
    }
    case 45:
      return full?result('Cân cốc ảo · 5 g màu + 95 g nước = 100 g dung dịch · 5%',5/(5+95)*100)
        :preview((at(0,0)?'5 g chất màu':at(1,0)?'95 g nước':'Cốc trống')+' · thêm phần còn lại.');
    case 50:
      if(action!=='run') return preview('Đã đặt thanh giằng. Dùng cùng lực để thử lại.');
      if(!at(0,0)) return preview('Khung chưa giằng · lệch 9 cm. Lắp thanh rồi chạy lại.');
      return baseline?result('Cùng lực · không giằng lệch 9 cm, có giằng lệch 2 cm.',2,1)
        :preview('Thử khung chưa giằng để ghi số đo đối chứng.');
    default:return preview(tested?'Đã đo.':'Chưa đo.');
  }
}
export const switchStudies={
  38:guide('Chạm các công tắc bit. Bấm máy kiểm tra trước, rồi lật đúng hai bit và kiểm tra lại.',[0,1,2]),
  44:guide('Đổi quai, tải hoặc người ngay trên mô hình. Chạy hai lượt với chỉ một yếu tố khác nhau.'),
};
export function parityEvent(value:number,prior:number|null):FieldEvent {
  const bits=(n:number)=>n.toString(2).padStart(4,'0');
  const ones=(n:number)=>[...bits(n)].filter(bit=>bit==='1').length;
  const changed=prior===null?0:ones(value^prior);
  const count=ones(value);
  const reading=bits(value)+' có '+count+' bit 1 · '+(count%2?'không hợp lệ.':'hợp lệ.');
  if(prior===11&&changed===2) return result(reading+' Lật hai bit vẫn giữ tính chẵn lẻ.',1,2,1);
  return preview(reading+(prior===null&&value!==11?' Đặt lại chuỗi 1011 để có mẫu đối chiếu.':''));
}
export function comparisonEvent(variables:boolean[]):FieldEvent {
  const [strap,load,person,ground]=variables;
  if(!strap) return preview('Lượt A đã ghi. Mở khóa quai để đổi cách đeo ở lượt B.');
  if(load||person||ground) return {reading:'Lượt B đã đổi hơn một yếu tố; chưa thể quy chênh lệch cho cách đeo.',fields:{0:load?1:3},verify:true};
  return result('Lượt B chỉ đổi quai. Người, tải và mặt đường giữ nguyên.',2);
}
export const activityGuides:Partial<Record<number,Guide>>=Object.fromEntries([
  ...Object.entries({...instruments,...routeStudies,...assemblies}).flatMap(([id,spec])=>spec?[[id,spec.guide]]:[]),
  ...Object.entries(switchStudies),
]);
