"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);

  const router = useRouter();

  async function einloggen(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setFehler(error.message);
      return;
    }

    router.push("/test");
    router.refresh();
  }

  return (
    <main>
      <h1>Login</h1>

      <form onSubmit={einloggen}>
        <div>
          <label htmlFor="email">E-Mail</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="password">Passwort</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit">Einloggen</button>
      </form>

      {fehler && <p>{fehler}</p>}

      <p>
        <Link href="/passwort-vergessen">Passwort vergessen?</Link>
      </p>
    </main>
  );
}