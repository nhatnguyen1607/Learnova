import storyRows from './story.json';
import dayRows from './days.json';
import { curriculumStories } from './campaign';
import { fieldScenarios } from './field';

export const LANDMARKS = [
  { id:'fall', label:'Bãi Rơi', x:-30, z:4, color:'#d48558', unlock:1 },
  { id:'camp', label:'Trại Gốc', x:0, z:1, color:'#e7ae62', unlock:1 },
  { id:'creek', label:'Khe Sương', x:11, z:28, color:'#8fafb9', unlock:3 },
  { id:'fern', label:'Rừng Dương Xỉ', x:-21, z:-24, color:'#8cb482', unlock:4 },
  { id:'hill', label:'Đồi Gió', x:16, z:-37, color:'#d9c98a', unlock:7 },
  { id:'station', label:'Trạm Kiểm Lâm', x:43, z:-13, color:'#de896b', unlock:9 },
] as const;

export type ForestPoint = [x:number, z:number];
export const ROUTES: readonly [number,number][] = [[0,1],[0,3],[1,2],[1,3],[1,5],[2,4],[3,4],[4,5]];
const zoneIndex = [0,1,2,3,3,2,4,4,5,5];
const endings=[
  'Ba lô đã xuống đất. Cọc vàng dẫn nhóm về Trại Gốc trước khi trời tối.',
  'Khung đã được giằng, vải vừa phủ hai mặt mái. Nhóm chuyển đồ khỏi chỗ đọng nước.',
  'Can đã có vạch và sổ mẫu có ghi chú về phần lọc. Nhóm chỉ mang nước niêm phong để uống.',
  'Thùng thiết bị qua được đoạn dốc. Nhóm đặt lại kiện trên mặt đỡ rộng rồi đi tiếp.',
  'An đánh dấu lối mòn phía ngoài ô phục hồi. Các mẫu cây còn nguyên cho lượt quan sát sau.',
  'Nhóm cất bản đồ rồi đi theo lối còn mở. Số đo mực nước được gửi lại cho trạm.',
  'Tia sáng phản xạ tới bảng thử. Đội ghi lượng pin còn lại trước khi sang ca liên lạc.',
  'Trạm nhận đúng mã và đối chiếu bản tin với bản đồ. Điểm hẹn mái đỏ hiện rõ trong sổ.',
  'Các lượt thử và thời gian hai tuyến đã được ghi. Nhóm dùng số liệu để chuẩn bị chặng cuối.',
  'Cô Linh đọc hai số đo về khung mái và nghe An giải thích quyết định của nhóm.',
];
export const forestDays=(dayRows as [number,string,string,string,string][]).map(([number,zoneLabel,title,story,objective],i)=>({
  number,zoneLabel,title,story,objective,zone:zoneIndex[i],ending:endings[i],
}));
type PaperProblem={problem:string;given:string[];hints:[string,string]};
type StoryRow=[number,boolean,string,string,string,string,PaperProblem];
export const legacyForestStories = (storyRows as StoryRow[]).map(([id,required,title,task,topic,detail,paper]) => ({
  id, required, title, task:task.replaceAll('**',''), topic, detail:detail.replaceAll('**',''), day: Math.ceil(id / 5), ...paper,
}));
const archiveForestStories = curriculumStories.map((story,i)=>({
  ...story,day:legacyForestStories[i].day,required:legacyForestStories[i].required,
}));
export const forestStories=fieldScenarios;
export const dayInfo = (day:number) => forestDays[day - 1];
export const storiesFor = (day:number) => forestStories.slice((day - 1) * 5, day * 5);
export function journalStory(id:number,rules?:2|3|4) {
  return rules===4?forestStories[id-1]:rules===3?archiveForestStories[id-1]:legacyForestStories[id-1];
}

export function arrival(day:number): ForestPoint {
  const { x,z } = LANDMARKS[dayInfo(day).zone];
  return [x, z + 6];
}
const offsets: ForestPoint[] = [[-3,2],[3,-1],[-6,-2],[0,-6],[6,-4]];
export function activityPoint(day:number,id:number): ForestPoint {
  const { x,z } = LANDMARKS[dayInfo(day).zone];
  const [dx,dz] = offsets[(id - 1) % 5];
  return [x + dx,z + dz];
}
export function heightAt(x:number,z:number) {
  const hill = 5 * Math.exp(-((x-16)**2+(z+37)**2)/185);
  const creek = 1.3 * Math.exp(-((x-12)**2+(z-26)**2)/112);
  return .35*Math.sin(x*.17)*Math.cos(z*.19)+hill-creek;
}

export function canWalkForest(day:number,x:number,z:number) {
  if (LANDMARKS.some(mark=>mark.unlock<=day&&Math.hypot(x-mark.x,z-mark.z)<10.7)) return true;
  if (day===6 && z>14 && z<21 && x>2 && x<10) return false;
  for (const [from,to] of ROUTES) {
    const a=LANDMARKS[from], b=LANDMARKS[to];
    if (a.unlock>day || b.unlock>day || day===6 && from===1 && to===2) continue;
    const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
    if (Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<4.3) return true;
  }
  return false;
}
