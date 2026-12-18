import { Navigation } from "@/components/Navigation";

// Navigation für alle Seiten. Auf Login, Registrierung usw. blendet sie sich selbst aus.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navigation />
      {children}
    </>
  );
}
