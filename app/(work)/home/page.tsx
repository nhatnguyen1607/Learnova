import Link from 'next/link';
import { AnimatedNumber } from '@/components/animated-number';
import { HomeMeter } from '@/components/home-meter';
import { HomeMotion } from '@/components/home-motion';
import { ProgressSummary, StudyCard } from '@/components/study-cards';
import { WeeklyGoal } from '@/components/weekly-goal';
import { WorkspaceIcon } from '@/components/visuals';
import { isLessonId, lessons, lessonsForSubject, subjects, type LessonId, type SubjectId } from '@/lib/lessons';
import { loadStudyDashboard } from '@/lib/study-progress';
import { lessonHref, validStudyItem } from '@/lib/study-items';
import { readStudyIdentity, requireStudySession } from '@/lib/study-session';

export const metadata = { title: 'Trang chủ học tập' };
const courses = (Object.keys(subjects) as SubjectId[]).map(id => ({ id, ...subjects[id], route: lessonsForSubject(id) }));
const lessonCount = Object.keys(lessons).length;

function ActivityRow({ id, lesson, item }: { id: string; lesson: (typeof lessons)[LessonId]; item?: string | null }) {
  const subject = subjects[lesson.subjectId];
  return <li className={subject.tone}>
    <Link className="home-activity-row" href={lessonHref(id, item)}>
      <span className="home-row-icon"><WorkspaceIcon name={subject.tone}/></span>
      <span className="home-row-copy"><strong>{lesson.title}</strong><small>{subject.title} · {lesson.category}</small></span>
      {validStudyItem(id, item) && <span className="home-row-badge">Đang xem dở</span>}
      <span className="home-row-chevron"><WorkspaceIcon name="chevron"/></span>
    </Link>
  </li>;
}

export default async function StudyHome() {
  const session = await requireStudySession('/home');
  const [data, identity] = await Promise.all([loadStudyDashboard(session), readStudyIdentity()]);
  const { progress, preferences, viewed, streak, week } = data;
  const last = preferences?.last_lesson_id;
  const recommendations = courses.flatMap(({ route }) => route.filter(([id]) => !progress?.has(id)).slice(0, 1));
  const firstRecommended = recommendations[0];
  const next = typeof last === 'string' && isLessonId(last) ? last : firstRecommended?.[0];
  const nextLesson = next && isLessonId(next) ? lessons[next] : undefined;
  const explored = new Set([...viewed.map(row => row.lesson_id), ...(progress?.keys() ?? [])]);
  const studiedToday = week.some(day => day.today && day.active);
  const name = identity?.profile.name || session.email?.split('@')[0];

  return <HomeMotion><section className="wrap home study-area home-dashboard" aria-labelledby="home-title">
    <header className="study-welcome home-welcome" data-home-reveal="hero">
      <div className="home-welcome-art" aria-hidden="true">
        <span>∫</span><span className="home-vector-glyph">v</span><span>⚛</span><span>π</span>
      </div>
      <div className="home-welcome-copy">
        <span className="home-welcome-label"><i aria-hidden="true"/>Không gian học tập cá nhân</span>
        <h1 id="home-title">{name ? 'Chào ' + name + ', học gì hôm nay?' : 'Chào bạn, học gì hôm nay?'}</h1>
        <p>{courses.length} môn học <span aria-hidden="true">·</span> {lessonCount} bài tương tác</p>
        {next && nextLesson && <Link className="btn btn-lime home-welcome-cta" href={lessonHref(next, last === next ? preferences?.last_item_id : undefined)}>
          <span>{last === next ? 'Tiếp tục ' : 'Bắt đầu '}{nextLesson.title}</span><WorkspaceIcon name="arrow"/>
        </Link>}
      </div>
      {progress && <ProgressSummary appearance="home" completed={progress.size} total={lessonCount}/>}
    </header>

    {!data.available && <p className="status" role="status">Chưa đọc được lịch sử và mục tiêu học. Hãy thử tải lại sau.</p>}
    <div className="dashboard-grid home-stats">
      <section className="dashboard-stat home-stat home-streak" data-home-reveal>
        <header className="home-stat-header">
          <span className="home-stat-icon" data-streak={streak > 0}><WorkspaceIcon name="flame"/></span>
          <h2>Chuỗi ngày học</h2>
        </header>
        <strong><AnimatedNumber value={streak}/> <span>ngày</span></strong>
        <ul className="dashboard-days" aria-label="Hoạt động học tập trong tuần">
          {week.map((date, index) => <li key={date.key} data-active={date.active} aria-current={date.today ? 'date' : undefined}>
            <span aria-hidden="true">{date.active ? <WorkspaceIcon name="check"/> : '·'}</span>
            <small>{index === 6 ? 'CN' : 'T' + (index + 2)}</small>
            <span className="sr-only">{date.active ? 'Đã học' : 'Chưa học'}</span>
          </li>)}
        </ul>
        <p className="home-stat-note">{studiedToday ? 'Bạn đã học hôm nay.' : streak > 0 ? 'Học hôm nay để giữ nhịp.' : 'Mở một bài để bắt đầu chuỗi học.'}</p>
      </section>

      {data.available && <WeeklyGoal goal={preferences?.weekly_goal ?? 3} completed={data.weeklyCount}/>}

      <section className="dashboard-stat home-stat home-explored" data-home-reveal>
        <header className="home-stat-header"><span className="home-stat-icon"><WorkspaceIcon name="compass"/></span><h2>Đã khám phá</h2></header>
        <strong><AnimatedNumber value={explored.size}/> <span>bài</span></strong>
        {progress && <p className="home-stat-note"><AnimatedNumber value={progress.size}/> bài đã hoàn thành quiz</p>}
        <ul className="home-breakdown" aria-label="Số bài đã mở theo môn">{courses.map(({id, title, tone, route}) => {
          const count = route.filter(([slug]) => explored.has(slug)).length;
          return <li className={tone} key={id}><span>{title}</span><strong>{count}/{route.length}</strong></li>;
        })}</ul>
      </section>
    </div>

    <div className="dashboard-lists home-activity">
      <section className="dashboard-stat home-list" data-home-reveal>
        <header className="home-list-header">
          <span className="home-list-icon"><WorkspaceIcon name="clock"/></span><h2>Đã xem gần đây</h2>
        </header>
        {viewed.length ? <ul>{viewed.slice(0, 4).map(row => <ActivityRow key={row.lesson_id} id={row.lesson_id}
          lesson={lessons[row.lesson_id as LessonId]} item={row.last_item_id}/>)}</ul>
          : <div className="home-empty">
            <span className="home-empty-icon"><WorkspaceIcon name="book"/></span>
            <p>{data.available ? 'Bài bạn mở sẽ xuất hiện ở đây.' : 'Lịch sử xem đang không khả dụng.'}</p>
            {data.available && firstRecommended && <Link href={lessonHref(firstRecommended[0])}>Mở bài đầu tiên <WorkspaceIcon name="arrow"/></Link>}
          </div>}
      </section>
      <section className="dashboard-stat home-list" data-home-reveal>
        <header className="home-list-header"><span className="home-list-icon"><WorkspaceIcon name="compass"/></span><h2>Gợi ý học tiếp</h2></header>
        {recommendations.length ? <ul>{recommendations.map(([id, lesson]) => <ActivityRow key={id} id={id} lesson={lesson}/>)}</ul>
          : <p className="home-stat-note">Bạn đã hoàn thành các bài hiện có.</p>}
      </section>
    </div>

    <section className="home-roadmaps" aria-labelledby="home-roadmap-title" data-home-reveal>
      <h2 id="home-roadmap-title" className="study-section-title">Lộ trình học tập</h2>
      <div className="dashboard-grid home-roadmap-grid">{courses.map(({ id, title, tone, route }) => {
        const completed = route.filter(([slug]) => progress?.has(slug)).length;
        const recommended = route.find(([slug]) => !progress?.has(slug))?.[0];
        return <section className={'dashboard-stat roadmap-list home-roadmap ' + tone} key={id}>
          <header>
            <div><span className="home-row-icon"><WorkspaceIcon name={tone}/></span><h3>{title}</h3>
              {progress && <small>{completed} / {route.length} bài</small>}
            </div>
            {progress && <HomeMeter completed={completed} total={route.length} label={'Tiến độ lộ trình ' + title}/>}
          </header>
          <ol>{route.map(([slug, lesson], index) => {
            const done = progress?.has(slug) ?? false;
            const suggested = slug === recommended;
            return <li key={slug}><Link href={lessonHref(slug)} data-next={suggested} data-done={done}>
              <span className="home-roadmap-step">{done ? <WorkspaceIcon name="check"/> : index + 1}</span>
              <span className="home-roadmap-name">{lesson.title}<small>{done ? 'Đã xong' : lesson.category}</small></span>
              {suggested && <span className="home-roadmap-next">Tiếp theo</span>}
            </Link></li>;
          })}</ol>
        </section>;
      })}</div>
    </section>

    <section className="home-subjects" aria-labelledby="home-subject-title" data-home-reveal>
      <h2 id="home-subject-title" className="study-section-title">Môn học</h2>
      <ul className="study-card-grid" aria-label="Danh sách môn học">
        {courses.map(({ id, title, description, route, tone }) => <StudyCard key={id} title={title} description={description}
          label={route.length + ' bài học'} href={'/mon-hoc/' + id} tone={tone}
          progress={progress ? { completed: route.filter(([slug]) => progress.has(slug)).length, total: route.length } : undefined}/>)}
      </ul>
    </section>
  </section></HomeMotion>;
}
