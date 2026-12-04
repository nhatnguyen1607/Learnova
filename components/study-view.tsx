'use client';
import { useEffect, useRef, useState } from 'react';
import { recordStudyView } from '@/app/actions';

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
  const [selection, setSelection] = useState({ initial, item: initial });
  const selected = selection.initial === initial ? selection.item : initial;
  if (selection.initial !== initial) setSelection({ initial, item: selected });
  const recorded = useRef('');
  useEffect(() => {
    if (recorded.current === selected) return;
    recorded.current = selected;
    void recordStudyView(lesson, selected, new Date().toISOString()).catch(() => false);
  }, [lesson, selected]);
  return [selected, (item: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('muc', item);
    window.history.replaceState(null, '', url);
    setSelection({ initial, item });
  }] as const;
}
