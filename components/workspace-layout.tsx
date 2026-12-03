import { WorkspaceNav } from '@/components/workspace-nav';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <div className="workspace">
    <WorkspaceNav/>
    <main id="noi-dung" className="workspace-content min-w-0" tabIndex={-1}>{children}</main>
  </div>;
}
