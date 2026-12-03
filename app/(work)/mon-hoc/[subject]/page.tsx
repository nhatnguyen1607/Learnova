import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LessonCards, ProgressSummary } from '@/components/study-cards';
import { isSubjectId, lessonsForSubject, subjects } from '@/lib/lessons';
import { loadStudyProgress } from '@/lib/study-progress';
import { requireStudySession } from '@/lib/study-session';

type Props = { params: Promise<{ subject: string }> };
export async function generateMetadata({ params }: Props) {
  const { subject } = await params;
  return isSubjectId(subject) ? { title: subjects[subject].title, description: subjects[subject].description } : {};
}

export default async function SubjectPage({ params }: Props) {
  const { subject } = await params;
  if (!isSubjectId(subject)) notFound();
  const session = await requireStudySession('/mon-hoc/' + subject);
  const progress = await loadStudyProgress(session);
  const { title, description, tone } = subjects[subject];
  const items = lessonsForSubject(subject);
  return <section className={'wrap home study-area ' + tone} aria-labelledby="subject-title">
    <nav className="study-crumb" aria-label="Đường dẫn"><Link href="/home">Trang chủ</Link><span aria-current="page">{title}</span></nav>
    <header className="study-welcome subject-welcome"><div><h1 id="subject-title">{title}</h1><p>{description}</p></div>
      {progress && <ProgressSummary completed={items.filter(([id]) => progress.has(id)).length} total={items.length}/>}
    </header>
    <h2 className="study-section-title">Bài học</h2>
    <LessonCards items={items} done={progress ? new Set(progress.keys()) : null}/>
  </section>;
}
