import { NextResponse } from 'next/server';
import { readStudySession } from '@/lib/study-session';
import { loadForestSave } from '@/lib/forest/persistence';
import { readForestProgress } from '@/lib/forest/progress';

const reply=(value:object,status=200)=>NextResponse.json(value,{ status,headers:{'Cache-Control':'private, no-store'} });

export async function POST(request:Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return reply({error:'forbidden'},403);
  const session=await readStudySession();
  if (!session) return reply({error:'sign-in'},401);
  let data;
  try {
    const body=await request.text();
    if (body.length>96_000) return reply({error:'large-save'},413);
    data=JSON.parse(body);
  } catch { return reply({error:'invalid-save'},400); }
  const revision=data?.revision;
  const state=readForestProgress(data?.progress);
  if (!state || !Number.isSafeInteger(revision) || revision<0 || revision>=2_147_483_647) return reply({error:'invalid-save'},400);

  const next=revision+1;
  const table=session.client.from('forest_game_saves');
  const {data:row,error}=revision===0
    ? await table.insert({user_id:session.id,revision:next,state}).select('revision').single()
    : await table.update({revision:next,state,updated_at:new Date().toISOString()}).eq('user_id',session.id).eq('revision',revision).select('revision').maybeSingle();
  if (row && !error) return reply({revision:row.revision});
  if (error && error.code!=='23505') return reply({error:'storage-unavailable'},503);
  const current=await loadForestSave(session);
  return current.available ? reply({save:current.save},409) : reply({error:'storage-unavailable'},503);
}
