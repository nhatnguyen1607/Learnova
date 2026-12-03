import Link from 'next/link';
import { EcosystemMap } from '@/components/ecosystem-map';
import { LandingDemo } from '@/components/landing-demo';
import { ScrollReveal } from '@/components/scroll-reveal';
import { Mark, WorkspaceIcon } from '@/components/visuals';
import { lessonsForSubject, subjects, type SubjectId } from '@/lib/lessons';

const active = (Object.keys(subjects) as SubjectId[]).map((id) => ({ id, ...subjects[id], count: lessonsForSubject(id).length }));
const upcoming = [
  { id: 'tu-nhien', title: 'Khoa học tự nhiên', tone: 'nature', description: 'Khám phá những hiện tượng diễn ra trong thế giới quanh ta.' },
  { id: 'lich-su', title: 'Lịch sử', tone: 'history', description: 'Đặt sự kiện lên dòng thời gian và đối chiếu tư liệu.' },
] as const;
const catalog = [...active, ...upcoming];
const workflows = [
  ['rooms', 'Không gian môn học', 'Tìm bài theo môn và chủ đề bạn đang học ở trường.', '#mon-hoc', 'Xem các môn'],
  ['physics', 'Phòng thực hành', 'Thay đổi tham số, quan sát mô hình và kiểm chứng dự đoán.', '#cach-hoc', 'Xem cách học'],
  ['account', 'Hồ sơ học tập', 'Lưu những bài đã hoàn thành và tiếp tục trên thiết bị khác.', '/tai-khoan', 'Xem hồ sơ'],
] as const;
const steps = [
  ['Đặt câu hỏi', 'Bắt đầu từ điều bạn muốn hiểu.'],
  ['Thử và quan sát', 'Đổi một yếu tố để thấy kết quả thay đổi.'],
  ['Tự giải thích', 'Nói lại quy luật rồi đối chiếu với bài.'],
  ['Vận dụng', 'Trả lời câu hỏi ngắn và lưu tiến độ.'],
];
const questions = [
  ['Hiện Learnova có môn nào?', 'Toán, Vật lý và Hóa học đã có bài tương tác. Khoa học tự nhiên và Lịch sử nằm trong lộ trình mở rộng.'],
  ['Có cần tài khoản không?', 'Bạn có thể mở bản thử công khai. Bài đầy đủ và hồ sơ tiến độ mở sau khi đăng nhập.'],
  ['Điện thoại có dùng được mô phỏng không?', 'Đồ thị 2D dùng được trên điện thoại và máy tính. Mô hình 3D cần trình duyệt hỗ trợ WebGL.'],
];

export default function Landing() {
  return <ScrollReveal>
    <header className="landing-header"><div className="scroll-meter" aria-hidden="true"><span/></div><div className="public-wrap landing-nav">
      <Link className="brand public-brand" href="/"><Mark/>Learnova</Link>
      <nav className="desktop-landing-nav" aria-label="Điều hướng trang giới thiệu"><a href="#he-sinh-thai">Hệ sinh thái</a><a href="#mon-hoc">Môn học</a><a href="#cach-hoc">Cách học</a></nav>
      <div className="flex items-center gap-[.65rem]"><Link href="/dang-nhap" className="ecosystem-login" prefetch={false}>Đăng nhập</Link>
        <Link href="/home" className="btn ecosystem-primary" prefetch={false}>Vào phòng học</Link></div>
      <details className="mobile-landing-nav"><summary>Menu</summary><nav aria-label="Điều hướng điện thoại"><a href="#he-sinh-thai">Hệ sinh thái</a><a href="#mon-hoc">Môn học</a><a href="#cach-hoc">Cách học</a><Link href="/dang-nhap">Đăng nhập</Link></nav></details>
    </div></header>
    <main id="noi-dung" tabIndex={-1}>
      <section className="public-wrap ecosystem-hero" aria-labelledby="landing-title">
        <div className="learning-glyphs" aria-hidden="true">{['∫','π','F = ma','Ω','H₂O','λ','mol','⬡','∑','Δ','f′(x)','1831 ─ 1869'].map((symbol, i) => <span key={symbol} className={'glyph-' + i}>{symbol}</span>)}</div>
        <h1 id="landing-title">Nhiều môn học.<br/>Một nơi để khám phá.</h1>
        <p>Learnova là hệ sinh thái học tập trực quan dành cho học sinh trung học. Khám phá kiến thức theo từng môn, thực hành với mô phỏng và theo dõi tiến độ của mình.</p>
        <div className="flex flex-wrap items-center justify-center gap-[.65rem]"><Link className="btn ecosystem-primary" href="/home" prefetch={false}>Vào phòng học</Link><a className="btn ecosystem-secondary" href="#mon-hoc">Khám phá các môn</a></div>
        <EcosystemMap items={catalog.map(item => ({ ...item, href: 'count' in item ? '/mon-hoc/' + item.id : '#lo-trinh' }))}/>
      </section>
      <section id="he-sinh-thai" className="public-wrap ecosystem-section" data-reveal>
        <div className="ecosystem-heading"><h2>Từ khám phá đến vận dụng</h2><p>Chọn môn, thử điều mình chưa hiểu và ghi lại phần đã làm chủ.</p></div>
        <div className="ecosystem-workflows">{workflows.map(([icon,title,body,href,label]) => <article key={title}>
          <span className="workflow-icon"><WorkspaceIcon name={icon}/></span><h3>{title}</h3><p>{body}</p>
          {href.startsWith('/') ? <Link href={href} prefetch={false}>{label}</Link> : <a href={href}>{label}</a>}
        </article>)}</div>
      </section>
      <section id="mon-hoc" className="ecosystem-band" data-reveal><div className="public-wrap ecosystem-section">
        <div className="ecosystem-heading"><h2>Mỗi môn, một cách tiếp cận</h2><p>Đồ thị để nhìn ra quy luật, mô hình để quan sát hiện tượng, tư liệu để đặt sự kiện vào bối cảnh.</p></div>
        <div className="ecosystem-catalog">
          {active.map((item) => <Link className={'ecosystem-subject ' + item.tone} href={'/mon-hoc/' + item.id} prefetch={false} key={item.id}>
            <span className="subject-accent"><WorkspaceIcon name={item.tone}/></span><small>Đang mở · {item.count} bài</small>
            <h3>{item.title}</h3><p>{item.description}</p><span className="subject-action">Vào môn học</span>
          </Link>)}
          {upcoming.map((item) => <article className={'ecosystem-subject ' + item.tone} key={item.id}>
            <span className="subject-accent" aria-hidden="true"><i/></span><small>Trong lộ trình</small><h3>{item.title}</h3><p>{item.description}</p>
          </article>)}
        </div>
      </div></section>
      <section id="cach-hoc" className="public-wrap ecosystem-section ecosystem-method" data-reveal>
        <div><h2>Tự tìm câu trả lời</h2><p>Một nhịp học có thể áp dụng khi chuyển từ môn này sang môn khác.</p></div>
        <ol>{steps.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}</ol>
        <LandingDemo/>
      </section>
      <section id="lo-trinh" className="ecosystem-band ecosystem-roadmap" data-reveal><div className="public-wrap ecosystem-section">
        <div><h2>Learnova đang mở rộng</h2><p>Định hướng tiếp theo là bổ sung học liệu theo môn và hỗ trợ học sinh đặt câu hỏi ngay tại nội dung đang xem.</p></div>
        <article><h3>Gia sư AI theo ngữ cảnh</h3><p>Trong lộ trình. Gia sư sẽ dựa trên bài đang học và chỉ ra phần kiến thức để học sinh tự đối chiếu.</p></article>
      </div></section>
      <section id="cau-hoi" className="public-wrap ecosystem-section ecosystem-faq" data-reveal>
        <h2>Câu hỏi thường gặp</h2><div>{questions.map(([q,a]) => <details key={q}><summary>{q}<WorkspaceIcon name="chevron"/></summary><p>{a}</p></details>)}</div>
      </section>
      <section className="public-wrap ecosystem-final-wrap" data-reveal><div className="ecosystem-final">
        <h2>Môn nào khiến bạn tò mò nhất?</h2><p>Chọn một môn và bắt đầu từ câu hỏi bạn muốn hiểu.</p>
        <div className="flex flex-wrap items-center justify-center gap-[.65rem]"><Link className="btn ecosystem-primary" href="/dang-ky" prefetch={false}>Tạo tài khoản</Link><Link className="btn ecosystem-secondary" href="/home" prefetch={false}>Vào phòng học</Link></div>
      </div></section>
    </main>
    <footer className="ecosystem-footer"><div className="public-wrap">
      <div><Link href="/" className="brand public-brand"><Mark/>Learnova</Link><p>Hệ sinh thái học tập trực quan dành cho học sinh trung học.</p></div>
      <div><strong>Môn học</strong>{active.map(item=><Link key={item.id} href={'/mon-hoc/'+item.id} prefetch={false}>{item.title}</Link>)}<a href="#lo-trinh">Lộ trình</a></div>
      <div><strong>Khám phá</strong><a href="#he-sinh-thai">Hệ sinh thái</a><a href="#cach-hoc">Cách học</a><a href="#cau-hoi">Câu hỏi thường gặp</a></div>
      <div><strong>Tài khoản</strong><Link href="/dang-nhap" prefetch={false}>Đăng nhập</Link><Link href="/dang-ky" prefetch={false}>Đăng ký</Link><Link href="/home" prefetch={false}>Vào phòng học</Link></div>
    </div><div className="public-wrap footer-credit"><small>© 2026 Learnova</small><small>Toán · Vật lý · Hóa học</small></div></footer>
  </ScrollReveal>;
}
