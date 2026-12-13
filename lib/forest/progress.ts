import { arrival, forestStories,journalStory,storiesFor,type ForestPoint } from './world';
import { isCharacterId,type CharacterId } from './characters';
import { campaignControls } from './campaign';

export type Gear = { water:number; stamina:number; dry:number; battery:number; rope:number; cloth:number; parts:number };
export const gearLimit: Gear = { water:8, stamina:100, dry:100, battery:12, rope:4, cloth:6, parts:8 };
const flags = ['spentRope','braced','savedCloth','highCamp','dryBox','surveyedSoil','stableCart','mapWet','highTrail','verified','shortRoute','missedMeeting'] as const;
export type ForestFlag = (typeof flags)[number];
export type ForestFlags = Partial<Record<ForestFlag,boolean>>;
export type ForestCheckpoint = { gear:Gear; flags:ForestFlags; time:number; position:ForestPoint };
export type ForestNote = {
  before:number[]; after:number[]; firstReading:string; reading:string; tried:boolean; designed:boolean; navigated:boolean;
  rules?:2|3|4;
  alternative?:'rope'|'meeting';
};
export type ForestRun = ForestCheckpoint & {
  schema:1; day:number; finished:boolean; notes:Partial<Record<number,ForestNote>>;
  checkpoints:Partial<Record<number,ForestCheckpoint>>; skin:number; hair:number; character?:CharacterId;
};
export type ForestProgress = ForestRun & { replay?:ForestRun };
export type ForestSave = { revision:number; progress:ForestProgress };
export type ForestEffect = { gear?:Partial<Gear>; flags?:ForestFlags; minutes?:number };

const bounded = (value:number,min:number,max:number) => Math.max(min,Math.min(max,value));

export function newForestProgress():ForestProgress {
  const checkpoint:ForestCheckpoint = {
    gear:{ water:2, stamina:100, dry:80, battery:4, rope:1, cloth:2, parts:2 },
    flags:{}, time:7*60+15, position:arrival(1),
  };
  return { ...checkpoint, schema:1, day:1, finished:false, notes:{}, checkpoints:{ 1:checkpoint }, skin:1, hair:0, character:'an' };
}

export function completedDay(progress:ForestProgress) {
  return storiesFor(progress.day).filter(story=>story.required).every(story=>Boolean(progress.notes[story.id]));
}

export function completeActivity(progress:ForestProgress,id:number,note:ForestNote,effect:ForestEffect):ForestProgress {
  const story = forestStories[id-1];
  if (progress.finished || story?.day!==progress.day || progress.notes[id]) return progress;
  const gear = { ...progress.gear };
  for (const key of Object.keys(gearLimit) as (keyof Gear)[]) {
    gear[key] = bounded(gear[key] + (effect.gear?.[key] ?? 0),0,gearLimit[key]);
  }
  return { ...progress, gear, flags:{ ...progress.flags,...effect.flags }, time:bounded(progress.time+(effect.minutes??18),0,23*60+59),
    notes:{ ...progress.notes,[id]:note } };
}

export function drinkSealedWater(progress:ForestProgress):ForestProgress {
  if (!progress.gear.water || progress.finished) return progress;
  return { ...progress, gear:{ ...progress.gear, water:progress.gear.water-1, stamina:Math.min(100,progress.gear.stamina+18) } };
}

export function advanceForest(progress:ForestProgress):ForestProgress {
  if (progress.finished || !completedDay(progress)) return progress;
  if (progress.day===10) return { ...progress, finished:true };
  const day=progress.day+1;
  const checkpoint:ForestCheckpoint = { flags:{ ...progress.flags },
    gear:{ ...progress.gear, stamina:Math.max(72,progress.gear.stamina), dry:day===6 && !progress.flags.braced ? 48 : progress.gear.dry },
    time: day===6 ? 8*60+5 : day===10 ? 6*60+30 : 7*60+15, position:arrival(day),
  };
  return { ...progress, ...checkpoint, day, checkpoints:{ ...progress.checkpoints,[day]:checkpoint } };
}

export function replayForestDay(progress:ForestProgress,day:number):ForestRun | undefined {
  const snapshot=progress.checkpoints[day];
  if (!progress.finished || !snapshot) return;
  const { replay: _previousReplay, ...completedRun } = progress;
  return { ...completedRun,...snapshot,day,finished:false,
    notes:Object.fromEntries(Object.entries(progress.notes).filter(([id])=>Number(id)<day*5-4)),
    checkpoints:Object.fromEntries(Object.entries(progress.checkpoints).filter(([value])=>Number(value)<=day)),
  };
}

export function forestAwards(progress:ForestProgress) {
  const notes = Object.values(progress.notes).filter(note=>!!note);
  return [
    ['Người thử nghiệm',notes.filter(note=>note.tried).length>=3],
    ['Nhà thiết kế',notes.filter(note=>note.designed).length>=2],
    ['Người điều hướng',notes.filter(note=>note.navigated).length>=3],
  ] as const;
}

function record(value:unknown):value is Record<string,unknown> { return !!value && typeof value==='object' && !Array.isArray(value); }
function num(value:unknown,max:number,min=0):value is number { return typeof value==='number' && Number.isFinite(value) && value>=min && value<=max; }
function checkpoint(value:unknown):value is ForestCheckpoint {
  if (!record(value) || !num(value.time,1439) || !record(value.gear) || !record(value.flags)) return false;
  const values=value.gear;
  return Object.entries(gearLimit).every(([key,max])=>num(values[key],max) && Number.isInteger(values[key])) &&
    Object.entries(value.flags).every(([key,flag])=>flags.some(f=>f===key) && typeof flag==='boolean') &&
    Array.isArray(value.position) && value.position.length===2 && value.position.every(coord=>num(coord,70,-70));
}
function goodNote(value:unknown,id:number):value is ForestNote {
  if (!record(value)) return false;
  const story=journalStory(id,value.rules===3||value.rules===4?value.rules:undefined);
  const fields='explanation' in story?campaignControls(story.task):null;
  return (value.rules===undefined||value.rules===2||value.rules===3||value.rules===4) &&
    (value.alternative===undefined||value.rules===4&&(
      (id===1&&value.alternative==='rope')||(id===48&&value.alternative==='meeting'))) &&
    [value.before,value.after].every(list=>Array.isArray(list) && list.length<=8 && list.every(v=>num(v,10000,-10000)) &&
      (!fields || list.length===fields.length && list.every((v,i)=>{
        const {min,max,step}=fields[i],offset=(v-min)/step;
        return num(v,max,min)&&Math.abs(offset-Math.round(offset))<1e-8;
      }))) &&
    [value.firstReading,value.reading].every(entry=>typeof entry==='string' && entry.length<=300) &&
    [value.tried,value.designed,value.navigated].every(flag=>typeof flag==='boolean');
}

function readForestRun(value:unknown):ForestRun | null {
  if (!record(value) || value.schema!==1 || !num(value.day,10,1) || !Number.isInteger(value.day) ||
    !num(value.skin,2) || !Number.isInteger(value.skin) || !num(value.hair,1) || !Number.isInteger(value.hair) ||
    (value.character!==undefined && !isCharacterId(value.character)) ||
    typeof value.finished!=='boolean' || !record(value.notes) || !record(value.checkpoints) || !checkpoint(value)) return null;
  const { day,finished,notes,checkpoints } = value as ForestRun;
  if (finished && day!==10) return null;
  if (!(Object.entries(notes).every(([key,note])=>/^[1-9][0-9]?$/.test(key) && Number(key)<=day*5 && goodNote(note,Number(key))) &&
    Object.entries(checkpoints).every(([key,snapshot])=>/^(?:[1-9]|10)$/.test(key) && Number(key)<=day && checkpoint(snapshot)))) return null;
  for (let previous=1;previous<=day;previous++) {
    if (!checkpoints[previous] || ((previous<day || finished) && storiesFor(previous).some(story=>story.required && !notes[story.id]))) return null;
  }
  return value as ForestRun;
}

export function readForestProgress(value:unknown):ForestProgress | null {
  const run=readForestRun(value);
  if (!run || !record(value)) return null;
  if (value.replay===undefined) return run;
  if (!run.finished || !record(value.replay) || 'replay' in value.replay) return null;
  const replay=readForestRun(value.replay);
  return replay&&!replay.finished ? {...run,replay} : null;
}
