import { isLessonId, isSubjectId } from './lessons';
import { lessonHref, validStudyItem } from './study-items';

export function studyPath(value: unknown): string {
  if (typeof value !== 'string') return '/home';
  if (value === '/home' || value === '/tai-khoan' || value === '/game-sinh-ton') return value;
  const [path, query] = value.split('?');
  if (!query && path.startsWith('/mon-hoc/') && isSubjectId(path.slice('/mon-hoc/'.length))) return path;
  if (!path.startsWith('/bai-hoc/')) return '/home';
  const lesson = path.slice('/bai-hoc/'.length);
  if (!isLessonId(lesson)) return '/home';
  const item = new URLSearchParams(query).get('muc');
  return lessonHref(lesson, validStudyItem(lesson,item) ? item : undefined);
}
