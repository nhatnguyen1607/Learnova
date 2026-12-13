import 'server-only';
import type { readStudySession } from '@/lib/study-session';
import { readForestProgress, type ForestSave } from './progress';

type Session = NonNullable<Awaited<ReturnType<typeof readStudySession>>>;

export async function loadForestSave(session:Session):Promise<{ save:ForestSave|null; available:boolean }> {
  const { data,error }=await session.client.from('forest_game_saves').select('revision,state').eq('user_id',session.id).maybeSingle();
  if (error) return {save:null,available:false};
  if (!data) return {save:null,available:true};
  const progress=readForestProgress(data.state);
  if (!progress || !Number.isSafeInteger(data.revision) || data.revision<1) return {save:null,available:false};
  return {save:{ revision:data.revision,progress },available:true};
}
