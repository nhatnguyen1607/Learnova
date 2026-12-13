export const fieldTools:Partial<Record<number,{instruction:string;inputs:number[]}>>={
  3:{instruction:'Kéo túi mẫu đến cân để đọc khối lượng, hoặc chạm vào dụng cụ muốn thử.',inputs:[0]},
  4:{instruction:'Kéo từng món lên bàn cân. Kéo ngược ra để bỏ món khỏi cân.',inputs:[0]},
  6:{instruction:'Kéo thanh gỗ vào cặp khớp cùng màu. Chạm quả nặng để đẩy thử khung.',inputs:[0]},
  12:{instruction:'Kéo vòng vàng lên xuống theo vạch chia của can.',inputs:[0]},
  15:{instruction:'Thả viên sỏi vào bình nước rồi đọc chênh lệch hai vạch.',inputs:[]},
  31:{instruction:'Kéo núm vàng trên cung để xoay gương. Quan sát điểm tia phản xạ chạm bảng.',inputs:[0]},
  35:{instruction:'Bấm công tắc nhánh A và quan sát bóng còn lại.',inputs:[0]},
  37:{instruction:'Chạm từng công tắc để bật hoặc tắt bit. Đọc từ trái sang phải.',inputs:[0]},
  43:{instruction:'Kéo kiện vào từng hộp. Bấm núm xoay để đổi hướng kiện 90°.',inputs:[0]},
  46:{instruction:'Chạm một ô trên bản đồ nổi để đặt chốt.',inputs:[0,1]},
};

export const packingItems=[
  {name:'Ống mẫu',mass:1250},{name:'Dây',mass:750},{name:'Áo',mass:1500},{name:'Hộp đồ',mass:2000},
] as const;
export const packLimit=6000;
export const packMass=(loaded:boolean[])=>packingItems.reduce((sum,item,i)=>sum+(loaded[i]?item.mass:0),0);
export const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
export const mirrorAngle=(x:number,y:number)=>clamp(Math.round(Math.atan2(x,y)*180/Math.PI),0,90);
export const toggleBit=(value:number,bit:number)=>Math.max(0,value)^(1<<(2-bit));
export const boxFits=(box:number,rotated:boolean)=>{
  const inner=box===0?[22,10,9]:[25,9,8];
  return (rotated?[8,24,7]:[24,8,7]).every((side,i)=>side<=inner[i]);
};
