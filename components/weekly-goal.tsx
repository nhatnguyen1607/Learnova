'use client';

import { useActionState, useState } from 'react';
import { updateWeeklyGoal } from '@/app/actions';
import { AnimatedNumber } from './animated-number';
import { HomeMeter } from './home-meter';
import { WorkspaceIcon } from './visuals';

const minimum = 1;
const maximum = 14;

export function WeeklyGoal({ goal, completed }: { goal: number; completed: number }) {
  const [state, action, pending] = useActionState(updateWeeklyGoal, {});
  const [selection, setSelection] = useState<{ base: number; value: number }>();
  const currentGoal = state.goal ?? goal;
  const draft = selection?.base === currentGoal ? selection.value : currentGoal;
  const reached = completed >= currentGoal;

  const adjust = (delta: number) => setSelection({
    base: currentGoal,
    value: Math.min(maximum, Math.max(minimum, draft + delta)),
  });

  return <section className="dashboard-stat home-stat home-goal" data-home-reveal>
    <header className="home-stat-header">
      <span className="home-stat-icon"><WorkspaceIcon name="target"/></span>
      <h2>Mục tiêu tuần</h2>
    </header>
    <div className="home-goal-progress">
      <strong><AnimatedNumber value={completed}/> <span>/ {currentGoal} bài</span></strong>
      {reached && <span className="home-goal-badge"><WorkspaceIcon name="check"/>Đạt mục tiêu tuần!</span>}
    </div>
    <HomeMeter completed={completed} total={currentGoal} label="Số bài đã hoàn thành trong tuần"/>
    <form action={action} className="home-goal-form">
      <input type="hidden" name="goal" value={draft}/>
      <div className="home-goal-adjust">
        <span id="goal-label">Số bài mỗi tuần</span>
        <div className="home-stepper" role="group" aria-labelledby="goal-label">
          <button type="button" aria-label="Giảm mục tiêu một bài" disabled={pending || draft <= minimum} onClick={() => adjust(-1)}>−</button>
          <output aria-label="Mục tiêu đang chọn">{draft}</output>
          <button type="button" aria-label="Tăng mục tiêu một bài" disabled={pending || draft >= maximum} onClick={() => adjust(1)}>+</button>
        </div>
      </div>
      <button type="submit" className="btn btn-ghost home-goal-save" disabled={pending || draft === currentGoal}>
        {pending ? 'Đang lưu…' : 'Lưu'}
      </button>
    </form>
    {state.message && (state.goal === undefined || draft === currentGoal) && <p key={state.message} className="home-goal-feedback" role="status"
      data-error={state.goal === undefined}>{state.message}</p>}
  </section>;
}