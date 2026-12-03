'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { Mark, WorkspaceIcon } from '@/components/visuals';
import { isLessonId, lessons, subjects } from '@/lib/lessons';

export function WorkspaceNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const lessonId = pathname.startsWith('/bai-hoc/') ? pathname.slice('/bai-hoc/'.length) : '';
  const activeSubject = isLessonId(lessonId) ? lessons[lessonId].subjectId : null;

  const close = () => setOpen(false);

  return <aside className="workspace-sidebar bg-forest" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      close();
      toggle.current?.focus();
    }
  }}>
    <div className="workspace-header">
      <Link href="/home" className="brand" onClick={close}><Mark/>Learnova</Link>
      <button ref={toggle} type="button" className="workspace-toggle" aria-controls="workspace-navigation"
        aria-expanded={open} aria-label={open ? 'Đóng menu' : 'Mở menu'} onClick={() => setOpen(!open)}>
        <WorkspaceIcon name={open ? 'close' : 'menu'}/>
      </button>
    </div>
    {open && <button type="button" className="workspace-backdrop" tabIndex={-1} aria-label="Đóng điều hướng" onClick={() => { close(); toggle.current?.focus(); }}/>}
    <nav id="workspace-navigation" className="workspace-navigation" aria-label="Điều hướng chính" data-expanded={open}>
      <div className="workspace-learning">
        <p className="workspace-group">Không gian học</p>
        <Link className="workspace-link" href="/home" onClick={close} aria-current={pathname === '/home' ? 'page' : undefined}>
          <WorkspaceIcon name="rooms"/>Trang chủ
        </Link>
        <p className="workspace-group">Môn học</p><ul className="workspace-subjects" aria-label="Môn học">
          {Object.entries(subjects).map(([id, subject]) => {
            const href = '/mon-hoc/' + id;
            return <li key={id}><Link className={'workspace-link workspace-subject ' + subject.tone} href={href} onClick={close}
              aria-current={pathname === href ? 'page' : activeSubject === id ? 'location' : undefined}>
              <span className="workspace-symbol"><WorkspaceIcon name={subject.tone}/></span>{subject.title}
            </Link></li>;
          })}
        </ul>
      </div>
      <div className="workspace-account"><p className="workspace-group">Tài khoản</p>
        <Link className="workspace-link" href="/tai-khoan" onClick={close}
          aria-current={pathname === '/tai-khoan' ? 'page' : undefined}>
          <WorkspaceIcon name="account"/>Hồ sơ học tập
        </Link>
      </div>
    </nav>
  </aside>;
}
