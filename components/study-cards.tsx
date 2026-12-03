import Link from 'next/link';
import { WorkspaceIcon } from './visuals';
import { AnimatedNumber } from './animated-number';
import { HomeMeter } from './home-meter';
import { lessons, subjects } from '@/lib/lessons';

type Tone = 'math' | 'physics' | 'chemistry';

export function ProgressSummary({ completed, total, appearance }: { completed: number; total: number; appearance?: 'home' }) {
  if (appearance === 'home') {
    const percent = total ? Math.round(100 * Math.min(completed, total) / total) : 0;
    return <section className="study-progress home-progress" aria-label="Tiến độ học">
      <div className="home-progress-heading"><strong>Tiến độ học</strong><span className="home-progress-percent"><AnimatedNumber value={percent} suffix="%"/></span></div>
      <HomeMeter completed={completed} total={total} label="Tiến độ hoàn thành bài học"/>
      <p><b>{completed} / {total}</b> bài đã hoàn thành</p>
    </section>;
  }
  return <div className="study-progress">
    <div><strong>Tiến độ học</strong><span>{completed} / {total} bài đã hoàn thành</span></div>
    <progress value={completed} max={Math.max(1, total)} aria-label="Tiến độ hoàn thành bài học"/>
  </div>;
}

export function StudyCard({ title, description, label, href, tone, completed, progress, action = 'Mở bài học' }: {
  title: string; description: string; label: string; href: string; tone: Tone; completed?: boolean; progress?: { completed: number; total: number }; action?: string;
}) {
  return <li className={tone}><Link className={progress ? 'study-card home-subject-card' : 'study-card'} href={href}>
    <div className="study-card-top"><span className="lesson-symbol"><WorkspaceIcon name={tone}/></span><span>{label}</span></div>
    <h3>{title}</h3><p>{description}</p>
    {progress && <div className="home-subject-progress">
      <small>{progress.completed} / {progress.total} bài đã xong</small>
      <HomeMeter completed={progress.completed} total={progress.total} label={'Tiến độ môn ' + title}/>
    </div>}
    <div className="study-card-foot"><span>{completed === true ? <span className="study-state success">Đã hoàn thành</span>
      : completed === false ? <span className="study-state pending">Chưa hoàn thành</span> : null}</span>
      <span className="study-card-action">{completed === true ? 'Xem lại' : completed === false ? action : 'Khám phá'}<WorkspaceIcon name="chevron"/></span></div>
  </Link></li>;
}

export function LessonCards({ items, done, action }: {
  items: [string, (typeof lessons)[keyof typeof lessons]][];
  done: { has(id: string): boolean } | null; action?: string;
}) {
  return <ul className="study-card-grid">
    {items.map(([id, lesson]) => <StudyCard key={id} title={lesson.title} description={lesson.description}
      label={lesson.category} tone={subjects[lesson.subjectId].tone}
      href={'/bai-hoc/' + id} completed={done?.has(id)} action={action}/>)}
  </ul>;
}
