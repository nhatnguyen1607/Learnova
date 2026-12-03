import { cache } from 'react';
import { redirect } from 'next/navigation';
import { supabaseServer } from './supabase';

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
