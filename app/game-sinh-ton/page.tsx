import type { Metadata } from 'next';
import { requireStudySession } from '@/lib/study-session';
import { loadForestSave } from '@/lib/forest/persistence';
import { ForestGame } from '@/components/forest/forest-game';
import './forest.css';

export const metadata:Metadata={ title:'10 ngày trong rừng',description:'Chuyến phiêu lưu 3D của An trong khu rừng Learnova.',robots:{index:false} };
export const dynamic='force-dynamic';

export default async function ForestPage() {
  const session=await requireStudySession('/game-sinh-ton');
  const initial=await loadForestSave(session);
  return <ForestGame owner={session.id} initial={initial.save} cloudReady={initial.available}/>;
}
