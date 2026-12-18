import type { Nachweis } from "@/lib/models";

export function StatusBadge({ status }: { status: Nachweis["status"] }) {
  return status === "fertig" ? (
    <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">fertig</span>
  ) : (
    <span className="shrink-0 rounded-full border border-primary px-3 py-1 text-xs font-semibold text-primary">offen</span>
  );
}
