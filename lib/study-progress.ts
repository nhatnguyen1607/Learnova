import { isLessonId } from './lessons';
import type { requireStudySession } from './study-session';

type Session = Awaited<ReturnType<typeof requireStudySession>>;
export async function loadStudyProgress(session: Session) {
  const { data, error } = await session.client.from('lesson_progress').select('lesson_id,completed_at').eq('user_id', session.id);
  if (error) return null;
  return new Map((data ?? []).filter(row => isLessonId(row.lesson_id)).map(row => [row.lesson_id as string, row.completed_at as string]));
}

const day = 86_400_000;
const vnOffset = 7 * 3_600_000;
const dayKey = (index: number) => new Date(index * day).toISOString().slice(0, 10);

export async function loadStudyDashboard(session: Session) {
  const today = Math.floor((Date.now() + vnOffset) / day);
  const monday = today - (new Date(today * day).getUTCDay() + 6) % 7;
  const [progress, prefs, views, days] = await Promise.all([
    loadStudyProgress(session),
    session.client.from('study_preferences').select('weekly_goal,last_lesson_id,last_item_id').eq('user_id', session.id).maybeSingle(),
    session.client.from('study_lesson_views').select('lesson_id,last_item_id,last_viewed_at').eq('user_id', session.id).order('last_viewed_at', { ascending: false }),
    session.client.from('study_activity_days').select('activity_date').eq('user_id', session.id).order('activity_date', { ascending: false }).limit(1000),
  ]);
  const viewed = (views.data ?? []).filter(row => isLessonId(row.lesson_id));
  const activity = new Set((days.data ?? []).map(row => row.activity_date));
  for (const date of progress?.values() ?? []) {
    const timestamp = Date.parse(date);
    if (Number.isFinite(timestamp)) activity.add(dayKey(Math.floor((timestamp + vnOffset) / day)));
  }
  let consecutiveDay = activity.has(dayKey(today)) ? today : today - 1;
  let streak = 0;
  while (activity.has(dayKey(consecutiveDay))) {
    streak += 1;
    consecutiveDay -= 1;
  }
  const weekStart = monday * day - vnOffset;
  const weeklyCount = [...progress?.values() ?? []].filter(date => {
    const timestamp = Date.parse(date);
    return timestamp >= weekStart && timestamp < weekStart + 7 * day;
  }).length;
  return {
    progress, preferences: prefs.data, viewed, streak, weeklyCount,
    available: !prefs.error && !views.error && !days.error,
    week: Array.from({ length: 7 }, (_, index) => ({ key: dayKey(monday + index), active: activity.has(dayKey(monday + index)), today: monday + index === today })),
  };
}
