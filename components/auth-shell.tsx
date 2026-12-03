import Link from 'next/link';
import { Mark } from './visuals';
import { KnowledgeCarousel } from './knowledge-carousel';

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return <main id="noi-dung" className="auth-layout" tabIndex={-1}>
    <div className="auth-main">
      <header><Link className="brand public-brand" href="/"><Mark/>Learnova</Link></header>
      <section className="auth-panel"><h1>{title}</h1>{children}</section>
      <footer><Link className="back-link" href="/">Về trang giới thiệu</Link></footer>
    </div>
    <aside className="auth-aside" aria-label="Kiến thức Learnova"><KnowledgeCarousel/></aside>
  </main>;
}
