'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { newForestProgress, readForestProgress, type ForestProgress, type ForestSave } from '@/lib/forest/progress';

type SyncStatus='cloud'|'saving'|'device'|'unavailable'|'signed-out'|'blocked';
type LocalSave = ForestSave & { pending:boolean };
const readLocal = (raw:string|null):LocalSave|null => {
  if (!raw) return null;
  try {
    const data=JSON.parse(raw);
    const progress=readForestProgress(data?.progress);
    return progress && Number.isSafeInteger(data.revision) && data.revision>=0
      ? { progress,revision:data.revision,pending:data.pending===true } : null;
  } catch { return null; }
};

export function useForestSave(owner:string,initial:ForestSave|null,cloudReady:boolean) {
  const key='learnova-forest-v1:'+owner;
  const [progress,setProgress]=useState(()=>initial?.progress ?? newForestProgress());
  const [synced,setSynced]=useState(progress);
  const [ready,setReady]=useState(false);
  const [revision,setRevision]=useState(initial?.revision ?? 0);
  const [status,setStatus]=useState<SyncStatus>(cloudReady?'cloud':'unavailable');
  const [conflict,setConflict]=useState<{save:ForestSave|null}|null>(null);
  const [retryCount,setRetryCount]=useState(0);
  const [busy,setBusy]=useState(false);
  const [canWriteLocally,setCanWriteLocally]=useState(true);
  const lastAttempt=useRef<ForestProgress|null>(null);
  const inFlight=useRef(false);
  const pending=progress!==synced;

  useEffect(()=>{
    try {
      const stored=readLocal(localStorage.getItem(key));
      if (stored && (!cloudReady || stored.pending)) {
        setProgress(stored.progress);
        setRevision(stored.revision);
        if (cloudReady && stored.revision!==(initial?.revision??0)) setConflict({save:initial});
      }
    } catch { setCanWriteLocally(false); }
    setReady(true);
  },[key,initial,cloudReady]);

  useEffect(()=>{
    if (!ready) return;
    try { localStorage.setItem(key,JSON.stringify({progress,revision,pending})); }
    catch { setCanWriteLocally(false); }
  },[key,ready,progress,revision,pending]);

  useEffect(()=>{
    if (!ready || !pending || conflict || busy || lastAttempt.current===progress) return;
    const timer=setTimeout(async()=>{
      if (inFlight.current) return;
      inFlight.current=true;
      lastAttempt.current=progress;
      setBusy(true);
      setStatus('saving');
      try {
        const response=await fetch('/api/forest-save',{ method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,progress}) });
        if (response.status===409) {
          const {save}=await response.json();
          setConflict({save});
          setStatus('device');
        } else if (response.ok) {
          const saved=await response.json();
          setRevision(saved.revision);
          setSynced(progress);
          setStatus('cloud');
        } else setStatus(response.status===401?'signed-out':'unavailable');
      } catch { setStatus('device'); }
      finally {
        inFlight.current=false;
        setBusy(false);
      }
    },350);
    return ()=>clearTimeout(timer);
  },[ready,pending,progress,revision,conflict,retryCount,busy]);

  const retry=useCallback(()=>{
    lastAttempt.current=null;
    setRetryCount(count=>count+1);
  },[]);
  useEffect(()=>{
    window.addEventListener('online',retry);
    return ()=>window.removeEventListener('online',retry);
  },[retry]);

  function resolve(useServer:boolean) {
    if (!conflict) return;
    const remote=conflict.save?.progress ?? newForestProgress();
    setRevision(conflict.save?.revision??0);
    setSynced(remote);
    if (useServer) { setProgress(remote); setStatus('cloud'); }
    setConflict(null);
    retry();
  }

  return {progress,setProgress,ready,status:!canWriteLocally&&status!=='cloud'?'blocked':status,pending,conflict,retry,resolve};
}
