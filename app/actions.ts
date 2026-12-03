'use server';

import { refresh, revalidatePath } from 'next/cache';
import { validStudyItem } from '@/lib/study-items';
import { readStudySession } from '@/lib/study-session';
import { redirect } from 'next/navigation';
import { isLessonId, lessons } from '@/lib/lessons';
import { studyPath } from '@/lib/study-path';
import { isProfileGrade, isProfileSubject, profileNameLimit, type ProfileState } from '@/lib/study-profile';
import { supabaseServer } from '@/lib/supabase';

export type AuthState = { error?: string; message?: string };
const unavailable = 'Chưa thể kết nối tài khoản. Hãy thử lại sau.';

export async function authenticate(mode: 'login' | 'register', _: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: 'Vui lòng nhập email hợp lệ.' };
  if (password.length < 8 || password.length > 72) return { error: 'Mật khẩu cần từ 8 đến 72 ký tự.' };
  if (mode === 'register' && password !== form.get('confirm')) return { error: 'Hai mật khẩu chưa khớp.' };

  const client = await supabaseServer();
  if (!client) return { error: unavailable };
  const result = await (mode === 'register'
    ? client.auth.signUp({ email, password })
    : client.auth.signInWithPassword({ email, password }));

  if (result.error) {
    const code = result.error.code;
    if (code === 'invalid_credentials') return { error: 'Email hoặc mật khẩu chưa đúng.' };
    if (code === 'email_not_confirmed') return { error: 'Hãy xác nhận email trước khi đăng nhập.' };
    if (code === 'weak_password') return { error: 'Hãy chọn một mật khẩu mạnh hơn.' };
    if (result.error.status === 429) return { error: 'Bạn đã thử nhiều lần. Hãy đợi một chút rồi thử lại.' };
    return { error: 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.' };
  }

  if (!result.data.session && mode === 'register') {
    return { message: 'Hãy kiểm tra hộp thư và mở email xác nhận để kích hoạt tài khoản.' };
  }

  redirect(studyPath(form.get('next')));
}

export async function confirmSignup(_: AuthState, form: FormData): Promise<AuthState> {
  const token = String(form.get('token') ?? '');
  if (!/^[a-zA-Z0-9_-]{24,256}$/.test(token)) return { error: 'Liên kết xác nhận không hợp lệ.' };
  const client = await supabaseServer();
  if (!client) return { error: unavailable };
  const { error } = await client.auth.verifyOtp({ token_hash: token, type: 'email' });
  if (error) return { error: 'Liên kết đã hết hạn hoặc đã được dùng. Hãy đăng nhập hoặc yêu cầu email xác nhận mới.' };
  redirect('/home');
}

export async function resendSignup(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: 'Vui lòng nhập email hợp lệ.' };
  const client = await supabaseServer();
  if (!client) return { error: unavailable };
  const { error } = await client.auth.resend({ type: 'signup', email });
  if (error?.status === 429) return { error: 'Hãy đợi một chút rồi yêu cầu lại.' };
  if (error && error.status && error.status >= 500) return { error: 'Chưa thể gửi email. Hãy thử lại.' };
  return { message: 'Nếu email đang chờ xác nhận, Learnova sẽ gửi một liên kết mới.' };
}

export async function signOut() {
  const client = await supabaseServer();
  const result = await client?.auth.signOut({ scope: 'local' });
  if (result?.error) redirect('/tai-khoan?signout=error');
  redirect('/');
}

export async function updateStudyProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const name = String(form.get('displayName') ?? '').trim().replace(/\s+/gu, ' ');
  const grade = String(form.get('grade') ?? '');
  const subject = String(form.get('subject') ?? '');
  if (!name || name.length > profileNameLimit) return { error: `Tên hiển thị cần từ 1 đến ${profileNameLimit} ký tự.` };
  if (!isProfileGrade(grade) || !isProfileSubject(subject)) return { error: 'Hãy chọn lớp và môn học trong danh sách.' };

  const session = await readStudySession();
  if (!session) return { error: 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại để lưu hồ sơ.' };
  const { error } = await session.client.auth.updateUser({ data: {
    display_name: name, study_grade: grade || null, favorite_subject: subject || null,
  } });
  if (error) return { error: 'Chưa lưu được hồ sơ. Hãy thử lại.' };

  refresh();
  return { profile: { name, grade, subject } };
}

export type SaveResult = 'saved' | 'guest' | 'failed';

export async function completeLesson(id: string, choice: number): Promise<SaveResult> {
  if (!isLessonId(id) || choice !== lessons[id].answer) return 'failed';
  const client = await supabaseServer();
  if (!client) return 'guest';
  const { data, error: authError } = await client.auth.getUser();
  if (authError && authError.name !== 'AuthSessionMissingError') {
    if (authError.status && authError.status >= 500) return 'failed';
  }
  if (!data.user) return 'guest';
  const { error } = await client.from('lesson_progress').upsert(
    { user_id: data.user.id, lesson_id: id }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true },
  );
  if (!error) { revalidatePath('/home'); revalidatePath('/tai-khoan'); }
  return error ? 'failed' : 'saved';
}

export async function recordStudyView(lessonId: string, itemId: string | null, clientTimestamp?: string) {
  if (!isLessonId(lessonId) || (itemId !== null && !validStudyItem(lessonId, itemId))) return false;
  const session = await readStudySession();
  if (!session) return false;
  const timestamp = clientTimestamp ? Date.parse(clientTimestamp) : NaN;
  const { error } = await session.client.rpc('record_study_view', {
    p_lesson: lessonId,
    p_item: itemId,
    p_viewed_at: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null,
  });
  if (!error) revalidatePath('/home');
  return !error;
}

export async function updateWeeklyGoal(_: { goal?: number; message?: string }, form: FormData): Promise<{ goal?: number; message?: string }> {
  const goal = Number(form.get('goal'));
  if (!Number.isInteger(goal) || goal < 1 || goal > 14) return { message: 'Chọn từ 1 đến 14 bài mỗi tuần.' };
  const session = await readStudySession();
  if (!session) return { message: 'Đăng nhập lại để lưu mục tiêu.' };
  const { error } = await session.client.from('study_preferences').upsert({
    user_id: session.id, weekly_goal: goal, updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' });
  if (error) return { message: 'Chưa lưu được mục tiêu. Hãy thử lại.' };
  revalidatePath('/home');
  return { goal, message: 'Đã lưu mục tiêu.' };
}
