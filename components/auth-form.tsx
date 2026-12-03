'use client';

import { useActionState, useState } from 'react';
import { WorkspaceIcon } from './visuals';
import Link from 'next/link';
import { authenticate, confirmSignup, resendSignup } from '@/app/actions';

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const [state, action, pending] = useActionState(authenticate.bind(null, mode), {});
  const [email, setEmail] = useState('');
  const [visible, setVisible] = useState(false);
  const [resend, setResend] = useState(false);

  if (state.message) return <div className="auth-form"><p className="status success auth-feedback" role="status"><WorkspaceIcon name="check"/><span>{state.message}</span></p>
    <Link className="btn btn-dark" href="/dang-nhap">Về trang đăng nhập</Link>
  </div>;

  return <>
    <form action={action} className="auth-form">
      {next && <input type="hidden" name="next" value={next}/>}
      <label>Email<input type="email" name="email" required maxLength={254} spellCheck={false} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ten@example.com"/></label>
      <div className="password-group"><label htmlFor="account-password">Mật khẩu</label><span className="password-field">
        <input id="account-password" type={visible ? 'text' : 'password'} name="password" required minLength={8} maxLength={72} autoComplete={mode === 'register' ? 'new-password' : 'current-password'}/>
        <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Ẩn' : 'Hiện'}</button>
      </span></div>
      {mode === 'register' && <label>Nhập lại mật khẩu<input type={visible ? 'text' : 'password'} name="confirm" required minLength={8} maxLength={72} autoComplete="new-password"/></label>}
      {state.error && <p className="status error auth-feedback" role="alert"><WorkspaceIcon name="info"/><span>{state.error}</span></p>}
      <button className="btn btn-dark" type="submit" disabled={pending}>{pending ? 'Đang xử lý…' : mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
    </form>
    {mode === 'login' && <div className="resend">
      <button className="text-button" type="button" aria-expanded={resend} onClick={() => setResend(!resend)}>Gửi lại email xác nhận</button>
      {resend && <ResendForm initialEmail={email}/>}
    </div>}
  </>;
}

function ResendForm({ initialEmail }: { initialEmail: string }) {
  const [state, action, pending] = useActionState(resendSignup, {});
  return <form className="auth-form" action={action}>
    <label>Email<input type="email" name="email" maxLength={254} required defaultValue={initialEmail} autoComplete="email"/></label>
    <button className="btn btn-ghost" disabled={pending}>{pending ? 'Đang gửi…' : 'Gửi liên kết'}</button>
    {state.error && <p className="status error auth-feedback" role="alert"><WorkspaceIcon name="info"/><span>{state.error}</span></p>}
    {state.message && <p className="status success auth-feedback" role="status"><WorkspaceIcon name="check"/><span>{state.message}</span></p>}
  </form>;
}

export function ConfirmForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmSignup, {});
  return <form action={action} className="auth-form">
    <input type="hidden" name="token" value={token}/>
    <button className="btn btn-dark" type="submit" disabled={pending}>{pending ? 'Đang xác nhận…' : 'Xác nhận email'}</button>
    {state.error && <p className="status error auth-feedback" role="alert"><WorkspaceIcon name="info"/><span>{state.error}</span></p>}
  </form>;
}
