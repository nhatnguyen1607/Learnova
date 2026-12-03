import Link from 'next/link';
import { AuthShell } from '@/components/auth-shell';
import { ConfirmForm } from '@/components/auth-form';
export const metadata = { title: 'Xác nhận email', robots: { index: false } };

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash: token } = await searchParams;
  const valid = typeof token === 'string' && /^[a-zA-Z0-9_-]{24,256}$/.test(token);
  return <AuthShell title="Xác nhận email">
    {valid ? <ConfirmForm token={token}/> : <p className="status error">Hãy mở liên kết trong email đăng ký.</p>}
    <p className="auth-switch"><Link href="/dang-nhap">Về trang đăng nhập</Link></p>
  </AuthShell>;
}
