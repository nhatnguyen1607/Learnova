import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
export const metadata = { title: 'Đăng ký' };

export default function Signup() {
  return <AuthShell title="Tạo tài khoản">
    <p className="auth-subtitle">Lưu tiến độ học để tiếp tục ở bất kỳ thiết bị nào.</p>
    <AuthForm mode="register"/>
    <p className="auth-switch">Đã có tài khoản? <Link href="/dang-nhap">Đăng nhập</Link></p>
  </AuthShell>;
}
