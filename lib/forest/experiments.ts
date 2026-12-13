import type { ForestEffect, ForestProgress } from './progress';

export type ForestVisual = 'throw'|'map'|'balance'|'frame'|'ground'|'liquid'|'cart'|'leaves'|'chart'|'light'|'circuit'|'signal'|'notebook';
export type Control = { label:string; initial:number; options?:readonly string[]; unit?:string; min:number; max:number; step:number };
export type Outcome = { ok:boolean; reading:string; feedback:string };
type Assess = (values:number[],progress:ForestProgress)=>Outcome;
export type Experiment = { visual:ForestVisual; controls:Control[]; demonstration:number[]; assess:Assess; effect?: (values:number[], progress:ForestProgress)=>ForestEffect };

const range=(label:string,unit:string,min:number,max:number,step:number,initial:number):Control=>({ label,unit,min,max,step,initial });
const choose=(label:string,options:string[],initial=0):Control=>({ label,options,initial,min:0,max:options.length-1,step:1 });
const toggle=(label:string,initial=0)=>choose(label,['Tắt','Bật'],initial);
const result=(ok:boolean,reading:string,feedback:string):Outcome=>({ ok,reading,feedback });
function experiment(visual:ForestVisual,controls:Control[],demonstration:number[],assess:Assess,effect?:Experiment['effect']):Experiment {
  return { visual,controls,demonstration,assess,effect };
}
const fmt=(value:number)=>String(Math.round(value*100)/100).replace('.',',');
const rad=(degrees:number)=>degrees*Math.PI/180;
const time=(minutes:number)=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
export const SHOT={ x:8,y:1.6,angle:45,g:10,start:.73 };
export const WATER_HEIGHTS=[14,18,23,34,46,51];
export const BOX_SIDES=[[4,4,2],[6,2,2],[7,4,3]];
export const sunDirection=(hour:number)=>30+(hour-8)*10;
export const remainingParticles=(filter:number,runs:number)=>Math.max(0,12-runs*(filter?5:2));
export const deflection=(brace:number,wind:number,rope:number)=>wind*(brace===1||brace===2&&rope>0?1:3);
export const travelMinutes=(progress:ForestProgress)=>progress.flags.shortRoute?21:30;

export function flight(angle:number,speed:number,x:number,g=SHOT.g) {
  return x*Math.tan(rad(angle)) - g*x*x/(2*speed*speed*Math.cos(rad(angle))**2);
}

export function forestEvidence(page:number,progress:ForestProgress) {
  const note=progress.notes[page===0?6:44];
  if(!note) return;
  if(page===1) return {before:23,after:note.after[0]?19:23,unit:'s'};
  const measurements=[note.firstReading,note.reading].map(reading=>
    Number(reading.match(/^Độ lệch (\d+(?:,\d+)?)/)?.[1].replace(',','.')));
  if(!measurements.every(Number.isFinite)) return;
  return {before:measurements[0],after:measurements[1],unit:note.rules===2?'cm':'đv'};
}

export const forestExperiments:Experiment[] = [
  // Ngày 1
  experiment('throw',[range('Góc ném','°',15,75,1,45),range('Vận tốc','m/s',8,14,.5,8),choose('Cách lấy ba lô',['Ném túi vải','Dùng dây trong game'])],[45,10,0],
    ([angle,speed,method],p)=>{const y=flight(angle,speed,SHOT.x);return method
      ? result(angle===SHOT.angle&&Math.abs(y-SHOT.y)<.05&&p.gear.rope>0,p.gear.rope?'Đã thử vệt ném ở '+fmt(y)+' m; có dây để hạ ba lô.':'Trong túi không còn dây.','Vẫn cần đặt vệt ném đúng trước khi hạ ba lô bằng dây.')
      : result(angle===SHOT.angle&&Math.abs(y-SHOT.y)<.05,'Góc '+angle+'°, vận tốc '+fmt(speed)+' m/s: ở x = 8 m, quỹ đạo cho y = '+fmt(y)+' m'+(y<-SHOT.start?' (túi chạm mặt đất trước đích).':'.'),'Giữ góc đã cho và so độ cao đo được với cành.');},
    ([,,method])=>({gear:{rope:method?-1:0,parts:1},flags:{spentRope:Boolean(method)}})),
  experiment('map',[range('Khoảng cách trên giấy','cm',1,6,.5,2),choose('Cọc mốc',['Cọc gần · 40 m','Cọc vàng · 60 m','Cọc xa · 90 m'])],[3,1],
    ([cm,mark])=>result(cm===3 && mark===1,fmt(cm*20)+' m ngoài bản đồ mô hình.','Đặt đầu thước vào ký hiệu cọc vàng ở vạch 3 cm. Tỷ lệ là 1:2.000.'),
    ()=>({gear:{stamina:4}})),
  experiment('balance',[range('Túi cố định bên trái','kg',0,4,.5,3),range('Túi cần treo bên phải','kg',0,4,.5,1)],[3,2],
    ([left,right])=>result(left===3&&Math.abs(left*.4-right*.6)<1e-8,'Mômen trái '+fmt(left*4)+' N·m · phải '+fmt(right*6)+' N·m (lấy g = 10 m/s²).','So hai mômen quanh trục.'),()=>({gear:{stamina:8}})),
  experiment('balance',[toggle('Bộ sơ đồ',1),toggle('Vải',1),toggle('Thanh ghép',1),toggle('Bộ đồ nặng',1)],[1,1,1,0],
    ([map,cloth,parts,heavy])=>result(map===1&&cloth===1&&parts===1&&heavy===0,'Tải '+(map+2*cloth+3*parts+4*heavy)+' / 6 kg.','Kiểm tra các món bắt buộc và giới hạn khối lượng.'),
    ([,cloth,parts])=>({gear:{cloth,parts,stamina:-4}})),
  experiment('map',[choose('Tuyến',['Đường tắt qua nền trơn','Đường vòng nền khô']),range('Thời gian dự đoán','phút',3,10,1,7)],[1,5],
    ([route,predicted])=>{const duration=route?150/30:80/20+60/30;return result(route===1&&predicted===duration,'Tuyến đã chọn mất '+duration+' phút.','So lại thời gian của từng chặng và của đường vòng.');},()=>({gear:{stamina:6},minutes:5})),
  // Ngày 2
  experiment('frame',[choose('Vật giằng',['Khung trống','Thanh cứng','Dây dự trữ']),range('Mức gió mô phỏng','nấc',1,5,1,3)],[1,3],
    ([brace,wind],p)=>{const available=brace===1||brace===2&&p.gear.rope>0;const bend=deflection(brace,wind,p.gear.rope);return result(wind===3&&available&&bend<=4,'Độ lệch '+bend+' cm.'+(brace===2&&!available?' Hết dây dự trữ.':''),'Giữ cùng mức gió và so với giới hạn.');},
    ([brace])=>({flags:{braced:true},gear:{dry:8,rope:brace===2?-1:0}})),
  experiment('frame',[range('Cạnh ngang tấm vải','m',1,4,.5,2),range('Cạnh dọc tấm vải','m',1,4,.5,1.5),choose('Cách đặt',['Hoán đổi hai cạnh','Cạnh ngang theo sườn'])],[3,2,1],
    ([a,b,orientation])=>result((orientation?a:b)===3&&(orientation?b:a)===2,'Đã căng '+fmt(a*b)+' m²; cạnh theo sườn '+fmt(orientation?a:b)+' m.','Xem chiều đặt và so cả hai cạnh với phần mái trải phẳng.'),
    ()=>({flags:{savedCloth:true},gear:{cloth:1}})),
  experiment('ground',[choose('Ô đặt trại',['Lòng trũng','Bậc ngang','Gờ cao']),range('Cao độ nước','m',100,104,1,102)],[2,102],
    ([spot,water])=>{const clearance=[100,103,105][spot]-water;return result(water===102&&clearance>=2,'Nền trại '+(clearance>=0?'cao hơn hoặc ngang mặt nước '+clearance:'thấp hơn mặt nước '+(-clearance))+' m.','So chênh cao với khoảng an toàn.');},()=>({flags:{highCamp:true},minutes:14})),
  experiment('frame',[range('Dài','khối',1,5,1,2),range('Rộng','khối',1,4,1,2),range('Cao','khối',1,4,1,2)],[3,2,2],
    ([a,b,c])=>result(a*b*c===12&&a===3&&b<=2&&c<=2,'Hộp '+a+' × '+b+' × '+c+' chứa '+(a*b*c)+' khối đơn vị.','So từng cạnh với khay và tìm chiều dài ngắn nhất.'),()=>({gear:{dry:12},flags:{dryBox:true}})),
  experiment('light',[range('Giờ phơi','h',6,17,1,10),range('Hướng pháp tuyến của vải','°',0,180,10,120)],[10,50],
    ([hour,angle])=>{const diff=Math.abs(angle-sunDirection(hour));return result(hour===10&&diff===0,'Lúc '+time(hour*60)+', pháp tuyến lệch tia '+diff+'°.','Tính lại hướng tia vào đúng giờ cần phơi.');},()=>({gear:{cloth:1,dry:7}})),
  // Ngày 3
  experiment('balance',[range('Chai dùng sớm','chai',0,6,1,4),range('Chai giữ dự trữ','chai',0,6,1,0)],[4,2],
    ([used,spare])=>result(used===4&&spare===2,'Dùng '+used+' chai, giữ '+spare+' chai ('+fmt(spare*100/6)+'% tổng số).','Đối chiếu số chai với hai phần được giao.'),([,spare])=>({gear:{water:spare}})),
  experiment('liquid',[range('Nước mẫu','mL',0,1000,50,300),choose('Vạch can',['0,25 L','0,50 L','0,75 L'])],[500,1],
    ([ml,mark])=>result(mark===1&&ml===500,fmt(ml/1000)+' L cạnh vạch '+[250,500,750][mark]+' mL.','Đổi đơn vị và đọc lại dung tích được yêu cầu.'),()=>({gear:{parts:1}})),
  experiment('liquid',[choose('Lớp lọc mô phỏng',['Lưới thưa','Lưới mịn']),choose('Mẫu quan sát',['Hạt lơ lửng','Màu hòa tan']),range('Lượt lọc','lượt',1,3,1,1)],[1,0,2],
    ([filter,sample,runs])=>result(sample===0&&runs===2&&remainingParticles(filter,runs)<=2,sample?'Màu hòa tan vẫn đi qua.':'Còn '+remainingParticles(filter,runs)+' hạt rắn trong nước.','Giữ hai lượt và đếm phần hạt rắn đi qua.')),
  experiment('liquid',[range('Nhiệt độ kính','°C',4,30,1,21),range('Thời gian quan sát','giây mô phỏng',1,12,1,4)],[16,4],
    ([t,seconds])=>result(t===16&&seconds===4,'Kính '+t+' °C sau '+seconds+' giây: '+(t<17&&seconds>=4?'có giọt.':'chưa thấy giọt.'),'Tìm mức giảm nguyên nhỏ nhất cho phép ngưng tụ.'),()=>({minutes:9})),
  experiment('liquid',[range('Mực ban đầu','mL',50,250,10,100),range('Mực dự đoán sau khi thả','mL',70,300,10,110)],[100,140],
    ([before,after])=>result(before===100&&after===before+40,'Bình đo '+(before+40)+' mL sau khi thả. Bạn đặt '+after+' mL.','Đổi thể tích mẫu sang mL rồi cộng với mực ban đầu.'),()=>({gear:{parts:1}})),
  // Ngày 4
  experiment('cart',[range('Góc kéo','°',0,65,1,60),range('Lực kéo','N',10,60,1,30)],[60,40],
    ([angle,force])=>{const horizontal=force*Math.cos(rad(angle));return result(angle===60&&force===40,'Thành phần ngang '+fmt(horizontal)+' N: '+(horizontal>=20-1e-8?'đủ lực.':'chưa đủ lực.'),'Giữ góc trong đề rồi tìm lực nhỏ nhất.');},()=>({gear:{stamina:-5}})),
  experiment('cart',[choose('Dốc cùng độ cao',['Dốc ngắn · 4 m','Dốc dài · 8 m']),range('Lực kéo','N',15,70,1,30)],[1,25],
    ([route,force])=>{const length=route?8:4;return result(route===1&&force===200/length,'Lực đặt '+force+' N qua '+length+' m, tương ứng '+force*length+' J.','So công kéo với công nâng và tìm dốc cần lực nhỏ nhất.');},
    ([route])=>({minutes:route?26:15,gear:{stamina:route?-4:-9}})),
  experiment('cart',[choose('Cách chuyển tải',['Một nhánh đỡ','Hai nhánh đỡ']),range('Dịch chuyển đầu kéo','m',1,6,.5,1),range('Lực ở đầu kéo','N',20,100,5,30)],[1,4,40],
    ([mode,pull,force])=>{const branches=mode+1;return result(mode===1&&pull===4&&force===40,'Ở '+force+' N, tải '+(force*branches>=80?'lên '+fmt(pull/branches)+' m.':'chưa nhấc lên.'),'So cả lực và quãng đường của đầu kéo.');},
    ()=>({gear:{parts:1,stamina:4},minutes:9})),
  experiment('balance',[range('Độ cao kiện (mỗi nấc 0,28 m)','nấc',1,3,1,3),range('Độ lệch ngang (mỗi nấc 0,21 m)','nấc',0,4,1,1),range('Nghiêng xe','°',0,45,1,45)],[1,1,45],
    ([height,offset,angle])=>{const projection=offset*.21+height*.28*Math.tan(rad(angle));return result(height===1&&offset===1&&angle===45&&projection<.72,'Hình chiếu cách giữa '+fmt(projection)+' m: '+(projection<.72?'trong':'ngoài')+' mép đỡ.','Giữ độ lệch và góc trong đề rồi tìm mức cao nhất còn ổn định.');},
    ()=>({flags:{stableCart:true},gear:{battery:3,parts:1}})),
  experiment('cart',[range('Bán kính bánh','cm',10,35,1,25),range('Số vòng','vòng',1,4,1,1)],[25,2],
    ([radius,turn])=>result(radius===25&&turn===2,fmt(2*3.14*radius*turn)+' cm lăn không trượt.','So với quãng đường trong đề.'),()=>({gear:{stamina:5}})),
  // Ngày 5
  experiment('leaves',[choose('Mẫu lá',['Mẫu A','Mẫu B','Mẫu C']),choose('Mép lá quan sát',['Răng cưa','Trơn']),choose('Cách mọc',['Đối','So le'])],[1,1,1],
    ([sample,edge,growth])=>result(sample===1&&edge===1&&growth===1,'Mẫu '+['A','B','C'][sample]+' có mép '+['răng cưa','trơn'][sample===1?1:0]+' và mọc '+['đối','so le'][sample===0?0:1]+'.','Đối chiếu lần lượt từng nhánh của khóa.')),
  experiment('leaves',[range('Số ô 1 m²','ô',1,4,1,3),range('Tổng số cây đếm được','cây',0,20,1,8),range('Mật độ dự đoán','cây/m²',0,10,.5,3)],[3,12,4],
    ([tiles,count,density])=>{const observed=[3,8,12,15][tiles-1];return result(tiles===3&&count===observed&&density===observed/tiles,observed+' cây trên '+tiles+' m², mật độ đo '+fmt(observed/tiles)+' cây/m².','Cộng số cây của đúng ba ô để tính mật độ.');},()=>({gear:{parts:1}})),
  experiment('leaves',[choose('Hoa có phấn',['Hoa trái','Hoa giữa','Hoa phải']),choose('Hoa nhận',['Hoa trái','Hoa giữa','Hoa phải']),range('Tua dấu vết','mốc',1,3,1,1)],[0,2,3],
    ([source,dest,phase])=>result(source===0&&dest===2&&phase===3,'Dấu màu di chuyển '+['ở hoa trái','trên vật trung gian','đến hoa phải'][phase-1]+'.','Dấu màu bắt đầu ở mẫu bên trái và được theo dõi đến mốc cuối.'),()=>({minutes:8})),
  experiment('map',[choose('Đường khảo sát',['Cắt qua lùm','Vòng theo mép']),toggle('Nắn lại đoạn giữa'),range('Diện tích dự đoán','m²',0,16,4,4)],[1,0,0],
    ([path,reroute,area])=>{const measured=(path?0:reroute?1:3)*4;return result(path===1&&area===measured,'Tuyến dài '+(path?125:reroute?104:80)+' m; ảnh hưởng '+measured+' m².','Đếm số ô bị cắt và so diện tích ảnh hưởng.');},()=>({minutes:23,gear:{stamina:-3}})),
  experiment('ground',[choose('Bề mặt mẫu',['Cát','Đất có phủ lá']),range('Cùng lượng mưa','vạch',1,10,1,10),toggle('So cùng thời gian'),range('Chảy mặt dự đoán','vạch',0,10,1,4)],[0,10,1,2],
    ([surface,rain,same,runoff])=>{const measured=rain*(surface?.4:.2);return result(surface===0&&rain===10&&same===1&&runoff===measured,'Chảy mặt '+fmt(measured)+' vạch.','Giữ lượng mưa và thời gian giống nhau ở hai bề mặt.');},()=>({flags:{surveyedSoil:true}})),
  // Ngày 6
  experiment('chart',[range('Mốc đầu','h',6,10,1,7),range('Mốc sau','h',7,11,1,8),range('Tốc độ dự đoán','cm/h',0,16,.5,6)],[7,9,8],
    ([start,end,rate])=>{const measured=(WATER_HEIGHTS[end-6]-WATER_HEIGHTS[start-6])/(end-start);return result(start===7&&end===9&&rate===measured,end>start?fmt(measured)+' cm/h trung bình.':'Hai mốc chưa theo thứ tự.','Dùng chênh lệch giữa đúng hai mốc được giao.');}),
  experiment('liquid',[range('Tải trong hộp','g',100,1250,50,600),choose('Đặt tải',['Ở mép','Ở giữa'],1),range('Thể tích dời chỗ dự đoán','mL',100,1000,50,400)],[600,1,600],
    ([load,place,volume])=>result(load===600&&place===1&&volume===load,load>1000?'Tải vượt khả năng nổi của hộp.':'Hộp dời '+load+' mL, lực đẩy '+fmt(load/100)+' N'+(load===1000?' khi ngập hết thể tích.':'.'),'Dùng điều kiện cân bằng lực theo phương thẳng đứng.'),()=>({gear:{parts:1}})),
  experiment('frame',[choose('Lớp ngoài',['Vải thường','Tấm ít thấm','Túi dự phòng']),toggle('Ghép kín mép'),range('Thời gian mưa thử','phút',1,5,1,4)],[1,1,4],
    ([shell,sealed,minutes])=>{const leaked=(shell&&sealed?1:3)*minutes;return result(minutes===4&&leaked<6,'Thấm '+leaked+' mL; bản đồ '+(leaked<6?'còn khô.':'bị ướt trong mô hình.'),'Giữ đúng thời gian và so lượng thấm với ngưỡng.');},
    (_values,p)=>({flags:{mapWet:false},gear:{dry:13},minutes:p.flags.braced||p.flags.savedCloth?10:24})),
  experiment('ground',[choose('Lối đi',['Lối thấp đã đóng','Lối cao qua đài','Đường vòng có cọc']),toggle('Bật mặt cắt'),range('Độ dốc dự đoán','%',0,25,1,10)],[2,1,8],
    ([route,section,slope])=>{const measured=route===1?100*12/80:100*10/125;return result(route===2&&section===1&&slope===measured,route===0?'Lối thấp đã đóng.':'Độ dốc đo '+measured+'%.','So chiều cao với khoảng cách ngang của các lối mở.');},()=>({flags:{highTrail:true},minutes:24})),
  experiment('balance',[choose('Chất liệu',['Vải sợi','Tấm ít thấm']),range('Khối lượng trước thử','g',80,150,5,100),range('Khối lượng sau thử','g',90,200,5,115)],[1,100,105],
    ([material,before,after])=>result(material===1&&before===100&&after===105,'Tăng '+(material?5:25)+' g trong phép đo; dự đoán '+(after-before)+' g.','So cả độ tăng và chất liệu.'),()=>({gear:{stamina:7,dry:8}})),
  // Ngày 7
  experiment('light',[range('Xoay gương','°',-45,45,1,0),toggle('Hiện pháp tuyến')],[22,1],
    ([angle])=>result(2*angle===44,'Tia lệch '+2*angle+'° so với vạch xuất phát.','So với hướng mới của tia trong đề.')),
  experiment('circuit',[choose('Chế độ bóng',['Tiết kiệm · 1 W','Rõ · 2 W','Mạnh · 4 W'],1),range('Thời gian bật','h',1,6,.5,4),choose('Nguồn điện',['Pin đã mang','Pin dự phòng 6 Wh'],1)],[1,2.5,1],
    ([lamp,hours,backup],p)=>{const capacity=backup?6:p.gear.battery,energy=[1,2,4][lamp]*hours;return result(lamp===1&&hours===2.5&&capacity===6,'Dùng '+fmt(energy)+' Wh; dự trữ '+fmt(capacity-energy)+' Wh.','Dùng nguồn 6 Wh và giữ công suất trong đề.');},
    ([lamp,hours,backup])=>({gear:{battery:backup?0:-Math.ceil([1,2,4][lamp]*hours)}})),
  experiment('light',[choose('Nền và hình',['Vàng trên trắng','Trắng trên chàm','Đỏ trên xanh']),choose('Chế độ xem',['Màu thường','Độ sáng xám'])],[1,1],
    ([color,mode])=>{const [bright,dark]=[[.9,.75],[.9,.1],[.6,.3]][color];return result(bright/dark>=4&&mode===1,'Tỉ lệ độ chói '+fmt(bright/dark)+':1.','So tỉ lệ mẫu với ngưỡng, rồi kiểm tra ở chế độ xám.');},()=>({gear:{parts:1}})),
  experiment('map',[range('Chiều cao bảng','cm',10,100,5,25),range('Khoảng nhìn','m',5,45,5,20)],[60,20],
    ([size,distance])=>{const angle=2*Math.atan(size/200/distance)*180/Math.PI;return result(distance===20&&size===60&&angle>=1.7,fmt(angle)+'° góc nhìn biểu kiến.','Giữ khoảng nhìn và tìm chiều cao thấp nhất trên thang.');}),
  experiment('circuit',[choose('Kiểu nối',['Nối tiếp','Song song']),toggle('Ngắt bóng bên trái'),range('Dòng bóng phải dự đoán','A',0,2,.5,.5)],[1,1,1],
    ([parallel,open,demand])=>{const current=parallel?6/6:open?0:6/12;return result(open===1&&current===1&&demand===current,'Bóng phải có dòng '+fmt(current)+' A.','Tìm nhánh kín còn lại rồi tính dòng qua bóng.');},()=>({gear:{battery:1}})),
  // Ngày 8
  experiment('signal',[choose('Vị trí phát mô phỏng',['Đỉnh sau vách','Bậc đồi thoáng','Thung lũng']),toggle('Hiện mặt cắt'),range('Chiều cao tia dự đoán','m',2,10,.5,5)],[1,1,6],
    ([place,section,height])=>{const line=2+(10-2)*20/40,wall=[8,5,9][place];return result(line>wall&&section===1&&height===line,'Đường ngắm cao '+line+' m ở giữa; vật cản cao '+wall+' m.','So độ cao ở điểm giữa với vật cản của từng vị trí.');},()=>({gear:{stamina:-3}})),
  experiment('signal',[toggle('Bit 4'),toggle('Bit 2'),toggle('Bit 1')],[1,0,1],
    ([a,b,c])=>result(4*a+2*b+c===5,'Bên nhận đọc ô số '+(4*a+2*b+c)+'.','Bản đồ ghi điểm hẹn sơ bộ là ô 5. Ba nút có giá trị 4, 2 và 1.')),
  experiment('signal',[toggle('Xung thứ nhất',1),toggle('Xung thứ hai',1),toggle('Xung thứ ba',1),toggle('Xung chẵn lẻ')],[1,1,1,1],
    ([a,b,c,p])=>result((a+b+c+p)%2===0 && a+b+c===3,'Nhận '+(a+b+c+p)+' xung bật.','Giữ nguyên ba xung thông tin. Đổi bit kiểm tra để có tổng chẵn.'),()=>({minutes:8})),
  experiment('notebook',[choose('Bản tin',['07:10 · ô 4 · cây đổ','07:20 · ô 5 · mái đỏ']),toggle('Khớp mã và địa hình')],[1,1],
    ([message,check])=>result(message===1&&check===1,'Đã đọc bản tin '+(message?'07:20 · ô 5.':'07:10 · ô 4.'),'So mã ô 5 ở lượt phát với mái đỏ nhìn thấy từ Đồi Gió.'),()=>({flags:{verified:true}})),
  experiment('signal',[range('Dữ liệu','ký hiệu',4,64,4,24),range('Tốc độ','ký hiệu/s',2,10,1,4)],[24,6],
    ([units,rate])=>result(units===24&&units/rate<=4&&units/(rate-1)>4,fmt(units/rate)+' giây bận kênh.','Tìm tốc độ nguyên nhỏ nhất vẫn đạt hạn.'),()=>({gear:{battery:1}})),
  // Ngày 9
  experiment('map',[choose('Chọn tuyến trên đồ thị',['Qua cầu đóng','Lối cao ngắn','Lối vòng qua mốc']),toggle('Hiện cạnh đang mở')],[1,1],
    ([route,show])=>result(route===1&&show===1,route===0?'Một cạnh đang đóng.':(route===1?'12 + 9 = 21 phút.':'11 + 19 = 30 phút.'),'So tổng thời gian của các tuyến không qua cầu.'),
    ()=>({flags:{shortRoute:true}})),
  experiment('chart',[range('Số lượt chạy thử','lượt',1,3,1,1),range('Thời gian đại diện','phút',12,44,1,25)],[3,21],
    ([runs,median])=>result(runs===3&&median===21,'Số liệu '+[42,19,21].slice(0,runs).join(' · ')+' phút.','Xếp cả ba kết quả rồi lấy số ở giữa.')),
  experiment('frame',[choose('Hộp',['Hẹp và cao','Vừa và dài','Thùng lớn']),choose('Xoay linh kiện',['Đặt dọc','Xoay ngang'])],[1,1],
    ([size,rotate])=>{const sides=BOX_SIDES[size],part=rotate?[6,2,2]:[2,6,2],fits=part.every((side,i)=>side<=sides[i]);return result(size===1&&fits,(fits?'Linh kiện lọt':'Linh kiện vướng')+' hộp '+sides.join(' × ')+'; thể tích '+sides.reduce((a,b)=>a*b,1)+' khối.','So từng cạnh, rồi chọn hộp vừa nhỏ nhất.');},
    ([size])=>({gear:{stamina:size===1?5:0}})),
  experiment('cart',[choose('Cách mang lượt B',['Như lượt A','Chia đều hai bên']),choose('Tải lượt B',['Cùng 4 kg','Đổi thành 6 kg']),choose('Địa hình lượt B',['Cùng đường khô','Đổi sang nền ướt'])],[1,0,0],
    ([method,load,surface])=>result(method===1&&load===0&&surface===0,load||surface?'Hai yếu tố trở lên thay đổi.':method?'A  qua đoạn mẫu 23 s · B 19 s.':'Cả A và B đều 23 s.',
      'Giữ tải và đường như lượt A. Chỉ đổi cách mang, rồi so thời gian.'),()=>({gear:{stamina:6}})),
  experiment('liquid',[range('Khối lượng mẫu màu','g',1,10,1,2),range('Thể tích cốc A','mL',50,400,50,100),range('Thể tích cốc B','mL',50,400,50,200),range('Dự đoán cốc A','g/L',0,60,1,10),range('Dự đoán cốc B','g/L',0,60,1,5)],[2,100,200,20,10],
    ([mass,a,b,guessA,guessB])=>{const ca=1000*mass/a,cb=1000*mass/b;return result(mass===2&&a===100&&b===200&&guessA===ca&&guessB===cb,fmt(ca)+' g/L ở A · '+fmt(cb)+' g/L ở B.','Đổi thể tích từng cốc sang lít trước khi chia.');},()=>({minutes:9})),
  // Ngày 10
  experiment('map',[range('Cột','ô',1,5,1,2),range('Hàng','ô',1,5,1,2),toggle('Đối chiếu bảng mốc')],[4,3,1],
    ([column,row,marks],p)=>result(column===4&&row===3&&(!p.flags.mapWet||marks===1),'Chốt ở ('+column+', '+row+').',
      p.flags.mapWet?'Bản đồ ướt. Bảng mốc cho biết mái đỏ ở cột 4, biển H ở hàng 3.':'Đối chiếu mái đỏ ở cột 4 và biển H ở hàng 3.'),()=>({flags:{verified:true}})),
  experiment('map',[range('Chênh ngang','m',10,60,10,30),range('Chênh dọc','m',10,60,10,40),range('Khoảng cách dự đoán','m',20,90,1,45)],[30,40,50],
    ([a,b,d])=>result(a===30&&b===40&&d===Math.hypot(a,b),fmt(Math.hypot(a,b))+' m theo đường thẳng.','Bình phương hai độ chênh theo phương vuông góc.')),
  experiment('map',[range('Giờ rời đi','phút sau 07:00',0,85,1,40),choose('Điểm hội quân',['Điểm chính · 08:00','Điểm phụ · 08:30'])],[25,0],
    ([start,route],p)=>{const travel=travelMinutes(p);return result(start+travel+5===(route?90:60),'Đi '+travel+' phút, đến '+time(420+start+travel)+' · đệm 5 phút.','Kiểm tra giờ đến cộng đệm có đúng giờ hẹn đã chọn không.');},
    ([,route])=>({flags:{missedMeeting:route===1},minutes:12})),
  experiment('ground',[choose('Hai đường đồng mức',['Sát nhau','Xa nhau']),toggle('Góc nhìn bên'),range('Độ dốc dự đoán','%',0,70,5,35)],[0,1,50],
    ([near,side,slope])=>{const horizontal=near?50:20;return result(near===0&&side===1&&slope===1000/horizontal,'Chênh 10 m trong '+horizontal+' m ngang → '+1000/horizontal+'%.','So hai độ dốc có cùng chênh cao.');},()=>({minutes:9})),
  experiment('notebook',[choose('Trang sổ làm căn cứ',['Giằng mái','Cách mang đồ']),choose('Kết luận',['Số đo giảm','Số đo không đổi','Số đo tăng'],1)],[0,0],
    ([page,conclusion],p)=>{const evidence=forestEvidence(page,p);return result(!!evidence&&conclusion===Math.sign(evidence.after-evidence.before)+1,
      evidence?'Trước '+fmt(evidence.before)+' '+evidence.unit+' · sau '+fmt(evidence.after)+' '+evidence.unit+'.':'Trang này chưa có số liệu.','Chọn kết luận đúng với hai phép đo trên trang đã lưu.');}),
];

export function forestExperiment(id:number) { return forestExperiments[id-1]; }
export function initialValues(id:number) { return forestExperiment(id).controls.map(control=>control.initial); }
export function trialEffect(id:number,values:number[],progress:ForestProgress):ForestEffect {
  const specific=forestExperiment(id).effect?.(values,progress);
  return { minutes:18, ...specific, gear:{stamina:-3,...specific?.gear} };
}
