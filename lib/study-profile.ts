import { subjects } from './lessons';

export const gradeOptions = [6, 7, 8, 9, 10, 11, 12];
export const profileNameLimit = 60;

export type StudyProfile = { name: string; grade: string; subject: string };
export type ProfileState = { error?: string; profile?: StudyProfile };

export function isProfileGrade(value: string) {
  return value === '' || gradeOptions.some(grade => String(grade) === value);
}

export function isProfileSubject(value: string) {
  return value === '' || Object.hasOwn(subjects, value);
}

export function studyProfile(metadata: Record<string, unknown> = {}): StudyProfile {
  const displayName = metadata.display_name ?? metadata.full_name ?? metadata.name;
  const grade = typeof metadata.study_grade === 'number' || typeof metadata.study_grade === 'string' ? String(metadata.study_grade) : '';
  const subject = typeof metadata.favorite_subject === 'string' ? metadata.favorite_subject : '';

  return {
    name: typeof displayName === 'string' ? displayName.trim().slice(0, profileNameLimit) : '',
    grade: isProfileGrade(grade) ? grade : '',
    subject: isProfileSubject(subject) ? subject : '',
  };
}

export function profileInitials(name: string, email: string) {
  const words = name.split(/\s+/u).filter(Boolean);
  const initials = words.length ? [words[0], words.at(-1)].slice(0, words.length > 1 ? 2 : 1) : [email];
  return initials.map(word => Array.from(word ?? '')[0] ?? '').join('').toLocaleUpperCase('vi') || 'L';
}
