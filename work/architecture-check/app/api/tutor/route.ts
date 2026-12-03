import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { gravity, projectile } from "../../model";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  if (input?.lessonId !== "nem-xien" || typeof input.angle !== "number" ||
      !Number.isFinite(input.angle) || input.angle < 15 || input.angle > 75) {
    return Response.json({ error: "Dữ liệu bài học không hợp lệ" }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    const jar = await cookies();
    const client = createServerClient(url, key, {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (values) => values.forEach(({ name, value, options }) => jar.set(name, value, options)),
      },
    });
    const { data, error } = await client.auth.getClaims();
    if (error || !data?.claims?.sub) return Response.json({ error: "Cần đăng nhập" }, { status: 401 });
  } else if (process.env.LEARNOVA_LOCAL_SMOKE !== "1") {
    return Response.json({ error: "Thiếu cấu hình Supabase" }, { status: 503 });
  }
  const peak = projectile(input.angle, projectile(input.angle, 0).vy / gravity);
  return Response.json({ mode: "stub", simulation: peak,
    hint: "Ở đỉnh cú ném, thành phần nào của vận tốc bằng 0?" });
}