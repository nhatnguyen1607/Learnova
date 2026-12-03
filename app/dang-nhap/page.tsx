import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { studyPath } from '@/lib/study-path';
import { readStudySession } from '@/lib/study-session';

export const metadata = { title: 'Đăng nhập' };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = studyPath((await searchParams).next);
  if (await readStudySession()) redirect(next);

  return <AuthShell title="Đăng nhập">
    <p className="auth-subtitle">Đăng nhập để mở phòng học và tiếp tục bài của bạn.</p>
    <AuthForm mode="login" next={next}/>
    <p className="auth-switch">Chưa có tài khoản? <Link href="/dang-ky">Đăng ký</Link></p>
  </AuthShell>;
}
