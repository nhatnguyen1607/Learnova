import { LessonCards, ProgressSummary } from '@/components/study-cards';
import { lessons } from '@/lib/lessons';
import { loadStudyDashboard } from '@/lib/study-progress';
import { requireStudySession } from '@/lib/study-session';
import { signOut } from '@/app/actions';

export const metadata = { title: 'Hồ sơ học tập', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function Account({ searchParams }: { searchParams: Promise<{ signout?: string }> }) {
  const session = await requireStudySession('/tai-khoan');
  const [data, { signout }] = await Promise.all([loadStudyDashboard(session), searchParams]);
  const { progress } = data;
  const items = Object.entries(lessons);
  const email = session.email ?? '';
  return <section className="wrap account study-area">
    <h1>Hồ sơ học tập</h1>
    <section className="study-profile" aria-label="Thông tin tài khoản">
      <div className="study-profile-id"><span className="study-avatar" aria-hidden="true">{email.charAt(0).toUpperCase() || 'L'}</span>
        <div><h2>Tài khoản Learnova</h2>{email && <p>{email}</p>}</div></div>
      <form action={signOut}><button className="btn btn-ghost">Đăng xuất</button></form>
    </section>
    {signout === 'error' && <p className="status error" role="alert">Chưa đăng xuất được. Hãy thử lại.</p>}
    {progress ? <div className="profile-progress"><ProgressSummary completed={progress.size} total={items.length}/></div>
      : <p className="status error" role="alert">Chưa tải được tiến độ. Bạn vẫn có thể mở bài học.</p>}
    {data.available && <div className="dashboard-grid" aria-label="Thống kê học tập">
      <div className="dashboard-stat"><h2>Chuỗi ngày học</h2><strong>{data.streak} ngày</strong></div>
      <div className="dashboard-stat"><h2>Mục tiêu tuần</h2><strong>{data.weeklyCount} / {data.preferences?.weekly_goal ?? 3} bài</strong></div>
      <div className="dashboard-stat"><h2>Đã khám phá</h2><strong>{new Set([...data.viewed.map(row => row.lesson_id), ...progress?.keys() ?? []]).size} bài</strong></div>
    </div>}
    <h2 className="study-section-title">Các bài học của bạn</h2>
    <LessonCards items={items} done={progress ? new Set(progress.keys()) : null} action="Tiếp tục học"/>
  </section>;
}
