import { cookies } from 'next/headers';
import { WorkspaceNav } from '@/components/workspace-nav';
import { profileInitials } from '@/lib/study-profile';
import { readStudyIdentity } from '@/lib/study-session';

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const [identity, jar] = await Promise.all([readStudyIdentity(), cookies()]);
  if (!identity) return children;

  const { email, profile } = identity;
  const name = profile.name || 'Thành viên Learnova';
  return <WorkspaceNav name={name} email={email} initials={profileInitials(profile.name, email)}
    initiallyCollapsed={jar.get('learnova-sidebar')?.value === 'compact'}>
    <main id="noi-dung" className="workspace-content min-w-0" tabIndex={-1}>{children}</main>
  </WorkspaceNav>;
}
