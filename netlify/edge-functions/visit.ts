// Registra uma visita no Supabase. O país vem do próprio Netlify (context.geo),
// então o visitante não consegue enviar um país falso. Nenhum IP é guardado.
export default async (req: Request, context: any) => {
  if (req.method !== "POST") {
    return new Response("Método não permitido", { status: 405 });
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch (_) {
    body = {};
  }

  const country = context?.geo?.country?.code || "??";
  const visitor = String(body.did ?? "").slice(0, 64);
  const page = String(body.page ?? "").slice(0, 32);
  if (!visitor) return new Response("sem id", { status: 400 });

  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !key) return new Response("configuração ausente", { status: 500 });

  try {
    await fetch(`${url}/rest/v1/visits`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ visitor_id: visitor, country, page }),
    });
  } catch (_) {
    return new Response("falha ao gravar", { status: 502 });
  }

  return new Response("ok");
};

export const config = { path: "/api/visit" };
