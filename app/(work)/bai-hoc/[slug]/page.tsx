import { WorkspaceIcon } from '@/components/visuals';
import { requireStudySession } from '@/lib/study-session';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLessonId, lessons, subjects } from '@/lib/lessons';
import { Derivative } from '@/components/derivative';
import { Projectile } from '@/components/projectile';
import { Quiz } from '@/components/quiz';

import { StudyView } from '@/components/study-view';
import { ChemistryBasics, ReactionLibrary } from '@/components/labs/chemistry-labs';
import { OrganicChemistry } from '@/components/labs/organic-lab';
import { FunctionGrapher, VectorLab } from '@/components/labs/math-plots';
import { InclinedPlane, SpringOscillator } from '@/components/labs/motion-labs';
import { Circuit3D, MagneticForce, SolidGeometry } from '@/components/labs/spatial-labs';
import { concepts, lessonHref, validStudyItem } from '@/lib/study-items';
import { organicCompounds } from '@/lib/organic-catalog';
import type { LessonId } from '@/lib/lessons';
import { lessonNotes } from '@/lib/lesson-notes';

const labs: Record<LessonId, React.ComponentType<{ initial: string }>> = {
  'dao-ham': Derivative, 'nem-xien': Projectile,
  've-do-thi': FunctionGrapher, 'hinh-khong-gian': SolidGeometry, vector: VectorLab,
  'mach-dien-3d': Circuit3D, 'luc-tu-ban-tay': MagneticForce,
  'mat-phang-nghieng': InclinedPlane, 'con-lac-lo-xo': SpringOscillator,
  'phan-ung-hoa-hoc': ReactionLibrary, 'hoa-huu-co': OrganicChemistry, 'khai-niem-hoa-hoc': ChemistryBasics,
};
const defaultItems: Partial<Record<LessonId,string>> = {
  'phan-ung-hoa-hoc': 'rx-001', 'hoa-huu-co': organicCompounds[0].id, 'khai-niem-hoa-hoc': concepts[0][0],
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return isLessonId(slug) ? { title: lessons[slug].title, description: lessons[slug].description } : {};
}

export default async function LessonPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ muc?: string | string[] }> }) {
  const { slug } = await params;
  if (!isLessonId(slug)) notFound();
  const { muc } = await searchParams;
  const item = validStudyItem(slug, muc) ? muc : undefined;
  await requireStudySession(lessonHref(slug, item));
  const Lab = labs[slug];
  const initial = item ?? defaultItems[slug] ?? '';
  const lesson = lessons[slug];
  const subject = subjects[lesson.subjectId];
  return <article className={'wrap lesson ' + subject.tone}>
    <nav className="study-crumb" aria-label="Đường dẫn"><Link href="/home">Trang chủ</Link><Link href={'/mon-hoc/' + lesson.subjectId}>{subject.title}</Link><span aria-current="page">{lesson.title}</span></nav>
    <header className="lesson-heading lesson-title"><span className="study-subject-tag">{subject.title}</span><h1>{lesson.title}</h1><p>{lesson.description}</p></header>
    {!initial && <StudyView key={slug} lesson={slug}/>}
    <Lab key={slug} initial={initial}/>
    <section className="takeaway" aria-labelledby="takeaway-title">
      <h2 id="takeaway-title"><WorkspaceIcon name="book"/>Điều cần nhớ</h2>
      <div className="lesson-notes">
        {lessonNotes[slug].map(([title, detail]) => <div key={title}>
          <h3>{title}</h3><p>{detail}</p>
        </div>)}
      </div>
    </section>
    <Quiz id={slug}/>
  </article>;
}
