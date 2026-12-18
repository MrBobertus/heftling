import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Alle Seiten die keine AUthentifizierung brauchen
const OEFFENTLICHE_SEITEN = ["/login", "/registrieren", "/passwort-vergessen", "/passwort-neu"];

export const createClient = async (request: NextRequest) => {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // User herausfinden und checken auf welche View er will
  const { data: { user } } = await supabase.auth.getUser();
  const pfad = request.nextUrl.pathname;
  const istOeffentlich = OEFFENTLICHE_SEITEN.some((seite) => pfad.startsWith(seite));

  // Hilfsfunktion: hat KI gemacht kp
  function weiterleiten(ziel: string) {
    const antwort = NextResponse.redirect(new URL(ziel, request.url));
    supabaseResponse.cookies.getAll().forEach((cookie) => antwort.cookies.set(cookie));
    return antwort;
  }

  // check ob User bereits eingeloggt ist
  if (!user) {
    if (istOeffentlich) return supabaseResponse;
    return weiterleiten("/login");
  }

  // 
  if (istOeffentlich) {
    return weiterleiten("/");
  }

  // User hat noch kein Profil eingerichtet
  const { data: profil } = await supabase
    .from("profil")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profil && !pfad.startsWith("/einrichtung")) {
    return weiterleiten("/einrichtung");
  }

  // Wenn alles passt hier erst an die view weiterleiten
  return supabaseResponse;
};