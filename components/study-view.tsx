'use client';
import { useEffect, useRef, useState } from 'react';
import { recordStudyView } from '@/app/actions';
import { lessonHref } from '@/lib/study-items';

export function StudyView({ lesson }: { lesson: string }) {
  const recorded = useRef(false);
  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    void recordStudyView(lesson, null, new Date().toISOString()).catch(() => false);
  }, [lesson]);
  return null;
}

export function useStudyItem(lesson: string, initial: string) {
  const [selected, setSelected] = useState(initial);
  const recorded = useRef('');
  useEffect(() => {
    if (recorded.current === selected) return;
    recorded.current = selected;
    void recordStudyView(lesson, selected, new Date().toISOString()).catch(() => false);
  }, [lesson, selected]);
  return [selected, (item: string) => {
    window.history.replaceState(null, '', lessonHref(lesson, item));
    setSelected(item);
  }] as const;
}
