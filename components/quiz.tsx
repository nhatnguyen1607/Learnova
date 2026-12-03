'use client';

import { WorkspaceIcon } from './visuals';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { completeLesson, type SaveResult } from '@/app/actions';
import { lessons, type LessonId } from '@/lib/lessons';

export function Quiz({ id }: { id: LessonId }) {
  const lesson = lessons[id];
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState<SaveResult | null>(null);
  const [pending, startTransition] = useTransition();
  const correct = checked && choice === lesson.answer;
  return <section className="quiz" aria-labelledby="quiz-title">
    <h2 id="quiz-title">Thử sức</h2>
    <form onSubmit={(event) => { event.preventDefault(); setChecked(true); }}>
      <fieldset><legend>{lesson.question}</legend>
        {lesson.options.map((option, index) => <label className="quiz-option" data-selected={choice === index} data-result={checked && choice === index ? (correct ? 'correct' : 'wrong') : undefined} key={option}>
          <input type="radio" name="answer" checked={choice === index} onChange={() => { setChoice(index); setChecked(false); setSaved(null); }}/>
          <span>{option}</span>{checked && choice === index && <WorkspaceIcon name={correct ? 'check' : 'info'}/>}
        </label>)}
      </fieldset>
      <button type="submit" className="btn btn-dark" disabled={choice === null || checked}>Kiểm tra đáp án</button>
    </form>
    {checked && <p className={'status ' + (correct ? 'success' : 'error')} role="status"><strong>{correct ? 'Chính xác' : 'Chưa đúng'}</strong><span>{correct ? lesson.explanation : 'Hãy thử lại trên mô phỏng rồi chọn đáp án khác.'}</span></p>}
    {correct && saved !== 'saved' && saved !== 'guest' && <button type="button" className="btn btn-ghost" disabled={pending} onClick={() => {
      startTransition(async () => {
        try { setSaved(await completeLesson(id, lesson.answer)); }
        catch { setSaved('failed'); }
      });
    }}>{pending ? 'Đang lưu…' : saved === 'failed' ? 'Thử lưu lại' : 'Lưu tiến độ'}</button>}
    {correct && saved === 'saved' && <p className="status success" role="status">Đã lưu tiến độ. <Link href="/tai-khoan">Xem tiến độ học</Link></p>}
    {correct && saved === 'guest' && <p className="status" role="status"><Link href="/dang-nhap">Đăng nhập</Link> để lưu tiến độ học.</p>}
    {correct && saved === 'failed' && <p className="status error" role="alert">Chưa lưu được tiến độ. Vui lòng thử lại.</p>}
  </section>;
}
