'use client';

import { useActionState, useState } from 'react';
import { updateStudyProfile } from '@/app/actions';
import { subjects } from '@/lib/lessons';
import { gradeOptions, profileNameLimit, type ProfileState, type StudyProfile } from '@/lib/study-profile';

export function StudyProfileForm({ profile, available }: { profile: StudyProfile; available: boolean }) {
  const [values, setValues] = useState(profile);
  const [state, submit, pending] = useActionState(async (previous: ProfileState, form: FormData) => {
    const result = await updateStudyProfile(previous, form);
    if (result.profile) setValues(result.profile);
    return result;
  }, {});
  const saved = state.profile && values.name === state.profile.name && values.grade === state.profile.grade && values.subject === state.profile.subject;

  return <form className="study-profile-form" action={submit} aria-busy={pending}>
    <fieldset disabled={pending || !available}>
      <label className="study-profile-name-field">Tên hiển thị
        <input name="displayName" autoComplete="nickname" required maxLength={profileNameLimit} value={values.name}
          onChange={event => setValues({ ...values, name: event.target.value })}/>
      </label>
      <label>Lớp
        <select name="grade" value={values.grade} onChange={event => setValues({ ...values, grade: event.target.value })}>
          <option value="">Chưa chọn</option>
          {gradeOptions.map(grade => <option key={grade} value={grade}>Lớp {grade}</option>)}
        </select>
      </label>
      <label>Môn yêu thích
        <select name="subject" value={values.subject} onChange={event => setValues({ ...values, subject: event.target.value })}>
          <option value="">Chưa chọn</option>
          {Object.entries(subjects).map(([id, subject]) => <option key={id} value={id}>{subject.title}</option>)}
        </select>
      </label>
      <div className="study-profile-actions">
        <button className="btn btn-dark" type="submit">{pending ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
        {!pending && state.error && <p className="status error" role="alert">{state.error}</p>}
        {!pending && saved && <p className="status success" role="status">Đã lưu hồ sơ.</p>}
      </div>
    </fieldset>
  </form>;
}
