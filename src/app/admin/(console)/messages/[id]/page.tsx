import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { deleteMessage, updateMessageStatus } from "@/app/admin/actions";
import { ActionButton } from "@/app/admin/_components/ActionButton";
import { DeleteMessage } from "@/app/admin/_components/DeleteMessage";
import { StatusPill } from "@/app/admin/_components/StatusPill";
import { requireAdmin } from "@/lib/admin/auth";
import {
  describeDevice,
  displayPath,
  formatAbsolute,
  formatRelative,
  opportunityLabel,
} from "@/lib/admin/format";
import { getMessage, type Message } from "@/lib/admin/messages";

export const metadata: Metadata = { title: "Message" };
export const instant = false;

const REPLY_SUBJECT = "Re: your message on nirmalkhadka1.com.np";

type Params = PageProps<"/admin/messages/[id]">["params"];

export default function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  return (
    <>
      <Link href="/admin" className="link text-[0.95rem] text-silt hover:text-husk">
        Back to inbox
      </Link>
      <Suspense fallback={<MessageSkeleton />}>
        <MessageView params={params} />
      </Suspense>
    </>
  );
}

async function loadMessage(params: Params): Promise<{ message: Message; now: number }> {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const message = await getMessage(supabase, id);
  if (!message) notFound();

  // Opening a new message marks it read.
  if (message.status === "new") {
    const { error } = await supabase
      .from("contact_submissions")
      .update({ status: "read" })
      .eq("id", message.id)
      .eq("status", "new");
    if (error) console.error("[admin] mark read:", error.message);
    else message.status = "read";
  }
  return { message, now: Date.now() };
}

function mailto(m: Message) {
  const first = m.name.split(" ")[0] ?? m.name;
  const quoted = m.message
    .split(/\r?\n/)
    .map((l) => `> ${l}`)
    .join("\n");
  const body = `Hi ${first},\n\n\n\n${quoted}`;
  return `mailto:${m.email}?subject=${encodeURIComponent(REPLY_SUBJECT)}&body=${encodeURIComponent(body)}`;
}

async function MessageView({ params }: { params: Params }) {
  const { message: m, now } = await loadMessage(params);
  const source = displayPath(m.source_path);

  const details: { term: string; value: ReactNode }[] = [
    {
      term: "Email",
      value: (
        <a href={`mailto:${m.email}`} className="link break-all text-husk">
          {m.email}
        </a>
      ),
    },
    { term: "Company", value: m.company ?? <span className="text-silt">Not given</span> },
    { term: "Type of role", value: opportunityLabel(m.opportunity) },
    {
      term: "Received",
      value: (
        <time dateTime={m.created_at}>
          {formatAbsolute(m.created_at)}{" "}
          <span className="text-silt">({formatRelative(m.created_at, now)})</span>
        </time>
      ),
    },
    { term: "Sent from", value: source ?? <span className="text-silt">Unknown page</span> },
    { term: "Device", value: describeDevice(m.user_agent) },
  ];

  return (
    <article className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[1.9rem] font-semibold leading-tight tracking-tight sm:text-[2.3rem]">
            {m.name}
          </h1>
          <StatusPill status={m.status} />
        </div>
        <p className="mt-1 text-silt">
          {m.company ? `${m.company} · ` : ""}
          {opportunityLabel(m.opportunity)}
        </p>

        <div className="mt-6 rounded-2xl border border-line bg-ridge p-5 sm:p-7">
          <p className="whitespace-pre-wrap break-words text-[1.05rem] leading-relaxed">{m.message}</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href={mailto(m)} className="btn btn-primary !min-h-10 !px-4">
            Reply by email
          </a>
          {m.status !== "replied" ? (
            <ActionButton
              action={updateMessageStatus.bind(null, m.id, "replied")}
              label="Mark replied"
              pendingLabel="Saving…"
            />
          ) : null}
          {m.status === "archived" ? (
            <ActionButton
              action={updateMessageStatus.bind(null, m.id, "read")}
              label="Move to inbox"
              pendingLabel="Moving…"
            />
          ) : (
            <ActionButton
              action={updateMessageStatus.bind(null, m.id, "archived")}
              label="Archive"
              pendingLabel="Archiving…"
            />
          )}
          <ActionButton
            action={updateMessageStatus.bind(null, m.id, "new")}
            label="Mark unread"
            pendingLabel="Saving…"
          />
          <DeleteMessage action={deleteMessage.bind(null, m.id)} />
        </div>
      </div>

      <aside aria-label="Details" className="lg:pt-[4.6rem]">
        <dl className="divide-y divide-line rounded-2xl border border-line">
          {details.map((d) => (
            <div key={d.term} className="grid gap-0.5 px-5 py-3.5">
              <dt className="text-[0.875rem] text-silt">{d.term}</dt>
              <dd className="min-w-0 break-words">{d.value}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </article>
  );
}

function MessageSkeleton() {
  return (
    <div aria-hidden className="mt-6 animate-pulse">
      <div className="h-10 w-64 rounded bg-ridge" />
      <div className="mt-3 h-5 w-40 rounded bg-ridge" />
      <div className="mt-6 h-48 rounded-2xl bg-ridge" />
    </div>
  );
}
