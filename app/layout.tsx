import type { Metadata } from 'next';
import './tailwind.css';
import './globals.css';
import './landing.css';
import './study.css';
import './ecosystem.css';
import './upgrade.css';
import './workspace.css';

export const metadata: Metadata = {
  title: { default: 'Learnova — Hệ sinh thái học tập trực quan', template: '%s · Learnova' },
  description: 'Khám phá kiến thức theo từng môn, thực hành qua mô phỏng và theo dõi tiến độ trên Learnova.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body className="m-0 bg-paper font-manrope text-base/[1.6] font-medium text-ink">
    <a href="#noi-dung" className="skip">Tới nội dung</a>
    {children}
  </body></html>;
}
