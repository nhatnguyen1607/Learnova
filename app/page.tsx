import Image from 'next/image';
import Link from 'next/link';
import { EcosystemMap } from '@/components/ecosystem-map';
import { LandingDemo } from '@/components/landing-demo';
import { ScrollReveal } from '@/components/scroll-reveal';
import { Mark, WorkspaceIcon } from '@/components/visuals';
import { lessonsForSubject, subjects, type SubjectId } from '@/lib/lessons';
import forestAdventure from './_assets/forest-adventure.webp';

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

const glyphs = ['∫', 'π', 'F = ma', 'Ω', 'H₂O', 'λ', 'mol', '⬡', '∑', 'Δ', 'f′(x)', '1831 ─ 1869'];

function LearningGlyphs({ band = false }: { band?: boolean }) {
  const symbols = band ? ['∑', 'λ', 'H₂O', 'π', 'Δ', 'mol'] : glyphs;
  return <div className={band ? 'learning-glyphs learning-glyphs-band' : 'learning-glyphs'} data-landing-parallax aria-hidden="true">
    {symbols.map((symbol, index) => <span key={symbol} className={'glyph-' + index}>{symbol}</span>)}
  </div>;
}

export default function Landing() {
  return <ScrollReveal>
    <header className="landing-header"><div className="scroll-meter" aria-hidden="true"><span/></div><div className="public-wrap landing-nav">
      <Link className="brand public-brand" href="/"><Mark/>Learnova</Link>
      <nav className="desktop-landing-nav" aria-label="Điều hướng trang giới thiệu"><a href="#he-sinh-thai">Hệ sinh thái</a><a href="#game-sinh-ton">Game sinh tồn</a><a href="#mon-hoc">Môn học</a><a href="#cach-hoc">Cách học</a></nav>
      <div className="flex items-center gap-[.45rem] min-[781px]:gap-[.65rem]">
        <Link href="/dang-nhap" className="ecosystem-login" prefetch={false}>Đăng nhập</Link>
        <Link href="/home" className="btn ecosystem-primary" prefetch={false}>Vào phòng học</Link>
        <details className="mobile-landing-nav">
          <summary aria-label="Điều hướng trang giới thiệu">
            <WorkspaceIcon name="menu"/><WorkspaceIcon name="close"/>
          </summary>
          <nav aria-label="Điều hướng điện thoại">
            <a href="#he-sinh-thai">Hệ sinh thái</a><a href="#game-sinh-ton">Game sinh tồn</a><a href="#mon-hoc">Môn học</a><a href="#cach-hoc">Cách học</a>
            <Link href="/dang-nhap">Đăng nhập</Link>
          </nav>
        </details>
      </div>
    </div></header>
    <main id="noi-dung" tabIndex={-1}>
      <section className="public-wrap ecosystem-hero" aria-labelledby="landing-title">
        <LearningGlyphs/>
        <h1 id="landing-title">Nhiều môn học.<br/>Một nơi để khám phá.</h1>
        <p>Learnova là hệ sinh thái học tập trực quan dành cho học sinh trung học. Khám phá kiến thức theo từng môn, thực hành với mô phỏng và theo dõi tiến độ của mình.</p>
        <div className="flex flex-wrap items-center justify-center gap-[.65rem]"><Link className="btn ecosystem-primary" href="/home" prefetch={false}>Vào phòng học</Link><a className="btn ecosystem-secondary" href="#mon-hoc">Khám phá các môn</a></div>
        <EcosystemMap items={catalog.map(item => ({ ...item, href: 'count' in item ? '/mon-hoc/' + item.id : '#lo-trinh' }))}/>
      </section>
      <section id="he-sinh-thai" className="public-wrap ecosystem-section" data-reveal>
        <div className="ecosystem-heading"><h2>Từ khám phá đến vận dụng</h2><p>Chọn môn, thử điều mình chưa hiểu và ghi lại phần đã làm chủ.</p></div>
        <div className="ecosystem-workflows">{workflows.map(([icon,title,body,href,label]) => <article key={title} data-reveal-item>
          <span className="workflow-icon"><WorkspaceIcon name={icon}/></span><h3>{title}</h3><p>{body}</p>
          {href.startsWith('/') ? <Link href={href} prefetch={false}>{label}</Link> : <a href={href}>{label}</a>}
        </article>)}</div>
      </section>
      <section id="game-sinh-ton" className="public-wrap landing-forest" aria-labelledby="landing-forest-title" data-reveal>
        <div className="landing-forest-feature">
          <div className="landing-forest-copy">
            <h2 id="landing-forest-title">10 ngày trong rừng</h2>
            <p>Trong game sinh tồn 3D này, bạn bị lạc sau một trận mưa. Đọc bản đồ và thử mô hình để tìm đường về trạm kiểm lâm.</p>
            <ul>
              <li><WorkspaceIcon name="compass"/>50 tình huống</li>
              <li><WorkspaceIcon name="account"/>4 nhân vật</li>
            </ul>
            <Link className="btn landing-forest-cta" href="/game-sinh-ton" prefetch={false}>
              Vào game <WorkspaceIcon name="arrow"/>
            </Link>
            <p className="landing-forest-note">Đăng nhập để chơi và lưu tiến độ.</p>
          </div>
          <Image
            className="landing-forest-image"
            src={forestAdventure}
            alt="Nhân vật Thảo Vy gặp cô kiểm lâm bên các mốc trong khu rừng 3D"
            sizes="(max-width: 740px) calc(100vw - 28px), (max-width: 1440px) 53vw, 760px"
          />
        </div>
      </section>
      <section id="mon-hoc" className="ecosystem-band ecosystem-catalog-band" data-reveal>
        <LearningGlyphs band/>
        <div className="public-wrap ecosystem-section">
          <div className="ecosystem-heading"><h2>Mỗi môn, một cách tiếp cận</h2><p>Đồ thị để nhìn ra quy luật, mô hình để quan sát hiện tượng, tư liệu để đặt sự kiện vào bối cảnh.</p></div>
          <div className="ecosystem-catalog">
            <div className="catalog-open" role="group" aria-label="Môn học đang mở">
              {active.map(item => <Link className={'ecosystem-subject ' + item.tone} href={'/mon-hoc/' + item.id} prefetch={false} key={item.id} data-reveal-item>
                <div className="subject-meta"><span className="subject-accent"><WorkspaceIcon name={item.tone}/></span><small>Đang mở · {item.count} bài</small></div>
                <h3>{item.title}</h3><p>{item.description}</p>
                <span className="subject-action">Vào môn học <WorkspaceIcon name="arrow"/></span>
              </Link>)}
            </div>
            <div className="catalog-upcoming" role="group" aria-label="Môn học trong lộ trình">
              {upcoming.map(item => <article className={'ecosystem-subject ' + item.tone} key={item.id} data-reveal-item>
                <div className="subject-meta"><span className="subject-accent"><WorkspaceIcon name={item.tone === 'nature' ? 'compass' : 'clock'}/></span>
                  <small>Trong lộ trình</small></div>
                <h3>{item.title}</h3><p>{item.description}</p>
              </article>)}
            </div>
          </div>
        </div>
      </section>
      <section id="cach-hoc" className="public-wrap ecosystem-section ecosystem-method" data-reveal>
        <div><h2>Tự tìm câu trả lời</h2><p>Một nhịp học có thể áp dụng khi chuyển từ môn này sang môn khác.</p></div>
        <ol className="ecosystem-steps" role="list">{steps.map(([title, detail], index) => <li key={title} data-reveal-item>
          <span className="ecosystem-step-index" aria-hidden="true">{index + 1}</span>
          <h3>{title}</h3><p>{detail}</p>
        </li>)}</ol>
        <LandingDemo/>
      </section>
      <section id="lo-trinh" className="ecosystem-band ecosystem-roadmap" data-reveal><LearningGlyphs band/><div className="public-wrap ecosystem-section">
        <div><h2>Learnova đang mở rộng</h2><p>Định hướng tiếp theo là bổ sung học liệu theo môn và hỗ trợ học sinh đặt câu hỏi ngay tại nội dung đang xem.</p></div>
        <article className="roadmap-ai" data-reveal-item>
          <h3><span className="ai-icon"><WorkspaceIcon name="spark"/></span>Gia sư AI theo ngữ cảnh</h3>
          <p>Trong lộ trình. Gia sư sẽ dựa trên bài bạn học để chỉ ra kiến thức có thể dùng.</p>
          <div className="ai-exchange" aria-label="Ví dụ hội thoại">
            <small>Ví dụ hội thoại</small>
            <p className="ai-question">Vì sao tầm xa lại thay đổi theo góc ném?</p>
            <p className="ai-answer">Hãy giữ nguyên tốc độ, thử 30° và 60° rồi so sánh tầm xa.</p>
          </div>
        </article>
      </div></section>
      <section id="cau-hoi" className="public-wrap ecosystem-section ecosystem-faq" data-reveal>
        <h2>Câu hỏi thường gặp</h2><div>{questions.map(([q,a]) => <details key={q} data-reveal-item><summary>{q}<WorkspaceIcon name="chevron"/></summary><p>{a}</p></details>)}</div>
      </section>
      <section className="public-wrap ecosystem-final-wrap" data-reveal><div className="ecosystem-final" data-reveal-item>
        <h2>Môn nào khiến bạn tò mò nhất?</h2><p>Chọn một môn và bắt đầu từ câu hỏi bạn muốn hiểu.</p>
        <div className="flex flex-wrap items-center justify-center gap-[.65rem]"><Link className="btn ecosystem-primary" href="/dang-ky" prefetch={false}>Tạo tài khoản</Link><Link className="btn ecosystem-secondary" href="/home" prefetch={false}>Vào phòng học</Link></div>
      </div></section>
    </main>
    <footer className="ecosystem-footer"><div className="public-wrap">
      <div><Link href="/" className="brand public-brand"><Mark/>Learnova</Link><p>Hệ sinh thái học tập trực quan dành cho học sinh trung học.</p></div>
      <div><strong>Môn học</strong>{active.map(item=><Link key={item.id} href={'/mon-hoc/'+item.id} prefetch={false}>{item.title}{item.id === 'hoa-hoc' && <span className="footer-new">Mới</span>}</Link>)}<a href="#lo-trinh">Lộ trình</a></div>
      <div><strong>Khám phá</strong><a href="#he-sinh-thai">Hệ sinh thái</a><a href="#game-sinh-ton">Game sinh tồn</a><a href="#cach-hoc">Cách học</a><a href="#cau-hoi">Câu hỏi thường gặp</a></div>
      <div><strong>Tài khoản</strong><Link href="/dang-nhap" prefetch={false}>Đăng nhập</Link><Link href="/dang-ky" prefetch={false}>Đăng ký</Link><Link href="/home" prefetch={false}>Vào phòng học</Link></div>
    </div><div className="public-wrap footer-credit"><small>© 2026 Learnova</small></div></footer>
  </ScrollReveal>;
}
