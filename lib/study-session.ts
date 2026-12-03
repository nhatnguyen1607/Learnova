import { cache } from 'react';
import { redirect } from 'next/navigation';
import { supabaseServer } from './supabase';
import { studyProfile } from './study-profile';

export const readStudySession = cache(async () => {
  const client = await supabaseServer();
  if (!client) return null;

  const { data, error } = await client.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub || claims.role !== 'authenticated') return null;

  return { client, id: claims.sub, email: claims.email };
});

export async function requireStudySession(path: string) {
  const session = await readStudySession();
  if (!session) redirect('/dang-nhap?next=' + encodeURIComponent(path));
  return session;
}

export const readStudyIdentity = cache(async () => {
  const session = await readStudySession();
  if (!session) return null;

  const { data, error } = await session.client.auth.getUser();
  return {
    email: data.user?.email ?? session.email ?? '',
    profile: studyProfile(data.user?.user_metadata),
    available: !error && data.user?.id === session.id,
  };
});
