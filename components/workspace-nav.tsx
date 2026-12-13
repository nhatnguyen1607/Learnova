'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { signOut } from '@/app/actions';
import { Mark, WorkspaceIcon } from '@/components/visuals';
import { isLessonId, lessons, subjects } from '@/lib/lessons';

function SidebarLinks({ pathname, onNavigate, compact = false }: { pathname: string; onNavigate?: () => void; compact?: boolean }) {
  const lessonId = pathname.startsWith('/bai-hoc/') ? pathname.slice('/bai-hoc/'.length) : '';
  const activeSubject = isLessonId(lessonId) ? lessons[lessonId].subjectId : null;

  return <nav className="workspace-navigation" aria-label="Điều hướng không gian học">
    <Link className="workspace-link" href="/home" onClick={onNavigate} title={compact ? 'Trang chủ' : undefined}
      aria-current={pathname === '/home' ? 'page' : undefined}>
      <span className="workspace-symbol workspace-symbol-home"><WorkspaceIcon name="rooms"/></span>
      <span className="workspace-link-text">Trang chủ</span>
    </Link>
    <p className="workspace-group" aria-hidden="true">Môn học</p>
    <ul className="workspace-subjects" aria-label="Môn học">
      {Object.entries(subjects).map(([id, subject]) => {
        const href = '/mon-hoc/' + id;
        return <li key={id}><Link className={'workspace-link workspace-subject ' + subject.tone} href={href}
          onClick={onNavigate} title={compact ? subject.title : undefined}
          aria-current={pathname === href ? 'page' : activeSubject === id ? 'location' : undefined}>
          <span className="workspace-symbol"><WorkspaceIcon name={subject.tone}/></span>
          <span className="workspace-link-text">{subject.title}</span>
        </Link></li>;
      })}
    </ul>
    <Link className="workspace-link workspace-forest-link" href="/game-sinh-ton" onClick={onNavigate}
      title={compact ? 'Game sinh tồn' : undefined} prefetch={false}>
      <span className="workspace-symbol workspace-symbol-home"><WorkspaceIcon name="compass"/></span>
      <span className="workspace-link-text">Game sinh tồn</span>
    </Link>
  </nav>;
}

function ProfileMenu({ name, email, initials, onProfile }: { name: string; email: string; initials: string; onProfile: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    const closeOutside = (event: Event) => {
      const details = menu.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) details.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  return <details ref={menu} className="workspace-profile-menu" onKeyDown={event => {
    if (event.key === 'Escape' && menu.current?.open) {
      menu.current.open = false;
      trigger.current?.focus();
    }
  }}>
    <summary ref={trigger} className="workspace-profile-trigger" aria-label="Hồ sơ của bạn">
      <span className="workspace-avatar" aria-hidden="true">{initials}</span>
      <span className="workspace-profile-name"><strong>{name}</strong><small>Hồ sơ học tập</small></span>
      <WorkspaceIcon name="down"/>
    </summary>
    <div className="workspace-profile-popover">
      <div className="workspace-profile-summary"><strong>{name}</strong>{email && <span>{email}</span>}</div>
      <Link href="/tai-khoan" aria-current={onProfile ? 'page' : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}>
        <WorkspaceIcon name="account"/>Hồ sơ học tập
      </Link>
      <form action={signOut}>
        <button type="submit"><WorkspaceIcon name="logout"/>Đăng xuất</button>
      </form>
    </div>
  </details>;
}

export function WorkspaceNav({ name, email, initials, initiallyCollapsed, children }: {
  name: string; email: string; initials: string; initiallyCollapsed: boolean; children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initiallyCollapsed);
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 741px)');
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `learnova-sidebar=${next ? 'compact' : 'expanded'}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return <div className="workspace" data-collapsed={collapsed}>
    <header className="workspace-header">
      <div className="workspace-header-start">
        <button type="button" className="workspace-toggle workspace-toggle-mobile" aria-label="Mở điều hướng"
          aria-haspopup="dialog" aria-controls="workspace-drawer" onClick={() => drawer.current?.showModal()}>
          <WorkspaceIcon name="menu"/>
        </button>
        <Link href="/home" className="brand workspace-brand"><Mark/>Learnova</Link>
        <span className="workspace-header-label">Không gian học tập</span>
      </div>
      <ProfileMenu key={pathname} name={name} email={email} initials={initials} onProfile={pathname === '/tai-khoan'}/>
    </header>
    <aside className="workspace-sidebar" id="workspace-sidebar">
      <SidebarLinks pathname={pathname} compact={collapsed}/>
      <div className="workspace-sidebar-foot">
        <button type="button" className="workspace-toggle workspace-toggle-desktop" onClick={toggleSidebar}
          aria-controls="workspace-sidebar" aria-expanded={!collapsed} title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}>
          <WorkspaceIcon name="panel"/><span className="workspace-link-text">Thu gọn</span>
        </button>
      </div>
    </aside>
    {children}
    <dialog ref={drawer} id="workspace-drawer" className="workspace-drawer" aria-labelledby="workspace-drawer-title"
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="workspace-drawer-body">
        <div className="workspace-drawer-head">
          <span id="workspace-drawer-title" className="brand"><Mark/>Learnova</span>
          <button type="button" className="workspace-toggle" aria-label="Đóng điều hướng" onClick={() => drawer.current?.close()}>
            <WorkspaceIcon name="close"/>
          </button>
        </div>
        <SidebarLinks pathname={pathname} onNavigate={() => drawer.current?.close()}/>
      </div>
    </dialog>
  </div>;
}
