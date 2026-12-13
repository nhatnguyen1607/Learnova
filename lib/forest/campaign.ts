import campaignData from './campaign.json';
import type { Control,Outcome } from './experiments';
import type { ForestEffect } from './progress';
import { fieldReadout,type fieldScenarios } from './field';

export const subjectLabels = {
  toán:'Toán', lý:'Vật lí', hóa:'Hóa học', sinh:'Sinh học', địa:'Địa lí', sử:'Lịch sử',
  tin:'Tin học', công:'Công nghệ', văn:'Ngữ văn', anh:'Tiếng Anh', gdcd:'Giáo dục công dân', mỹ:'Mĩ thuật',
} as const;
type Subject = keyof typeof subjectLabels;
type FieldStory = (typeof fieldScenarios)[number];
type Challenge =
  | { kind:'choice'; label:string; options:string[]; answer:number; outcomes:string[] }
  | { kind:'sequence'; items:string[]; answer:number[] }
  | { kind:'matching'; items:string[]; options:string[]; answer:number[] }
  | { kind:'measurement'; label:string;unit:string;min:number;max:number;step:number;initial:number;answer:number;observation:string };

type CampaignStory = {
  id:number; subject:Subject; band:'THCS'|'THPT'; topic:string; title:string;
  story:string; question:string; evidence:string[]; hints:[string,string]; explanation:string;
  source?:string; task:Challenge;
};

export const curriculumSources = [
  ['Chương trình tổng thể GDPT 2018','https://moet.gov.vn/content/tintuc/Lists/News/Attachments/8421/chuong-trinh-tong-the-ctgdpt-2018.pdf'],
  ['Chương trình môn Lịch sử','https://moet.gov.vn/content/vanban/Lists/VBPQ/Attachments/1483/vbhn-chuong-trinh-mon-lich-su.pdf'],
  ['Sửa đổi chương trình năm 2025','https://vanban.chinhphu.vn/?docid=215347&pageid=27160'],
] as const;

export const curriculumStories = campaignData as CampaignStory[];
const optionField=(label:string,options:string[]):Control=>({
  label,options:['Chọn…',...options],initial:0,min:0,max:options.length,step:1,
});
const feedback = {
  choice:'Đối chiếu lựa chọn với dữ kiện và điều kiện trong nhiệm vụ.',
  sequence:'Kiểm tra quan hệ giữa các bước rồi sửa vị trí chưa hợp lí.',
  matching:'Đọc lại đặc điểm của từng mẫu trước khi ghép.',
  measurement:'So lại phép tính và đơn vị rồi thử lần nữa.',
};

export function campaignControls(task:Challenge|FieldStory['task']):Control[] {
  switch (task.kind) {
    case 'choice': return [optionField(task.label,task.options)];
    case 'field': return task.fields;
    case 'sequence': return task.items.map((_,i)=>({...optionField('Bước '+(i+1),task.items),initial:i+1}));
    case 'matching': return task.items.map(item=>optionField(item,task.options));
    case 'measurement': {
      const {label,unit,min,max,step,initial}=task;
      return [{label,unit,min,max,step,initial}];
    }
  }
}

export function measureCampaign(story:CampaignStory|FieldStory,values:number[]):Outcome {
  const {task,explanation}=story;
  if(task.kind==='field') {
    const unmatched=task.fields.filter((field,i)=>!field.answers.some(answer=>Math.abs(answer-values[i])<=(field.tolerance??1e-8)));
    if(!unmatched.length) return {ok:true,reading:'Đã kiểm chứng tại hiện trường.',feedback:explanation};
    const first=unmatched[0];
    return {ok:false,reading:'Xem lại: '+first.label+'.',feedback:first.unit
      ? 'Đối chiếu phép tính hoặc số đo, rồi kiểm tra đơn vị '+first.unit+'. Bạn có thể thử lại.'
      : 'Đối chiếu với quan sát ở mốc này. Có thể sửa lựa chọn rồi kiểm chứng lại.'};
  }
  const report=(ok:boolean,reading:string):Outcome=>({ok,reading,feedback:ok?explanation:feedback[task.kind]});
  if(task.kind==='measurement') {
    const ok=Math.abs(values[0]-task.answer)<1e-8;
    const fmt=(n:number)=>n.toLocaleString('vi-VN')+' '+task.unit;
    return report(ok,task.observation+': '+fmt(task.answer)+(ok?'.':'. Bạn nhập '+fmt(values[0])+'.'));
  }
  if(values.includes(0)) return report(false,'Chọn đủ các ô để kiểm tra.');
  if(task.kind==='choice') return report(values[0]===task.answer+1,task.outcomes[values[0]-1]);
  if(task.kind==='sequence' && new Set(values).size!==task.items.length) {
    return report(false,'Có thẻ lặp lại. Mỗi thẻ chỉ dùng một lần.');
  }
  const matches=task.answer.filter((answer,i)=>values[i]===answer+1).length;
  const label=task.kind==='sequence'?'vị trí đúng':'cặp ghép đúng';
  return report(matches===task.answer.length,matches+'/'+task.answer.length+' '+label+'.');
}

export function campaignReadout(task:Challenge|FieldStory['task'],values:number[]) {
  if(task.kind==='field') return task.fields.map((field,i)=>fieldReadout(field,values[i]));
  if(task.kind==='measurement') return [values[0].toLocaleString('vi-VN')+' '+task.unit];
  const options=task.kind==='sequence'?task.items:task.options;
  return values.map(value=>options[value-1]??'Chưa chọn');
}

const effects:Partial<Record<number,ForestEffect>> = {
  1:{gear:{parts:1}},4:{gear:{stamina:4}},6:{flags:{braced:true},gear:{dry:8}},
  7:{flags:{savedCloth:true},gear:{cloth:1}},8:{flags:{highCamp:true}},9:{flags:{dryBox:true}},
  11:{gear:{water:3}},12:{gear:{parts:1}},16:{gear:{parts:1}},
  19:{flags:{stableCart:true},gear:{battery:3}},25:{flags:{surveyedSoil:true}},
  26:{flags:{highTrail:true},minutes:16},
  28:{flags:{mapWet:false,dryBox:true},gear:{dry:13}},31:{gear:{battery:3}},
  36:{gear:{stamina:5}},39:{flags:{verified:true}},42:{gear:{parts:1}},
  41:{flags:{shortRoute:true},minutes:17},46:{flags:{verified:true}},50:{gear:{stamina:7}},
};
export function campaignEffect(id:number):ForestEffect {
  const effect=effects[id];
  return {minutes:18,...effect,gear:{stamina:-3,...effect?.gear}};
}

export function campaignLabel(story:CampaignStory|FieldStory) {
  return 'gradeBand' in story
    ? story.subject+' · '+story.gradeBand
    : subjectLabels[story.subject]+' · '+story.band;
}

export function campaignFormat(subject:string) {
  if(subject.includes('Địa lí')) return 'terrain';
  if(subject.includes('Tin học')||subject.includes('Công nghệ')||subject.includes('KHTN')) return 'bench';
  return 'records';
}
