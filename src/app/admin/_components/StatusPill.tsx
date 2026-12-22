import type { MessageStatus } from "@/lib/admin/messages";

const STYLES: Record<MessageStatus, { label: string; className: string }> = {
  new: { label: "New", className: "border-gham/60 text-gham" },
  read: { label: "Read", className: "border-line text-silt" },
  replied: { label: "Replied", className: "border-water/50 text-water" },
  archived: { label: "Archived", className: "border-line text-silt/80" },
};

export function StatusPill({ status }: { status: MessageStatus }) {
  const s = STYLES[status];
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[0.8rem] ${s.className}`}>
      {s.label}
    </span>
  );
}
