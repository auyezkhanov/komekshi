import Link from "next/link";
import { notFound } from "next/navigation";
import { IconLock, IconPhone } from "@tabler/icons-react";
import Avatar from "@/components/Avatar";
import ChatThread from "@/components/ChatThread";
import { AppPage, BackLink } from "@/components/Page";
import { Badge, Button, Card } from "@/components/ui";
import { chooseOfferAction } from "@/lib/actions";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from "@/lib/bookingStatus";
import { canSendInStatus, openChat } from "@/lib/chat";
import { formatChatTime, formatKzt } from "@/lib/format";
import { formatPhoneForDisplay } from "@/lib/phone";
import { requireUser } from "@/lib/session";

export default async function ChatPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  const user = await requireUser();
  const chat = await openChat(bookingId, user.id);
  if (!chat) notFound();

  const isClient = chat.role === "client";
  const back = chat.taskId
    ? { href: `/tasks/${chat.taskId}`, label: "К заявке" }
    : isClient
      ? { href: "/bookings", label: "Мои заявки" }
      : { href: "/master/dashboard", label: "Кабинет мастера" };
  const now = new Date();

  return (
    <AppPage>
      <div className="max-w-3xl">
        <BackLink href={back.href}>{back.label}</BackLink>

        <Card className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              {isClient ? (
                <Avatar name={chat.masterName} photoId={chat.masterAvatarId} size="md" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink-100 text-lg font-bold text-ink-600">
                  К
                </span>
              )}
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-bold text-ink-900">
                  {isClient ? (
                    <Link href={`/masters/${chat.masterId}`} className="hover:text-brand-700">
                      {chat.masterName}
                    </Link>
                  ) : (
                    "Клиент"
                  )}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Badge tone={BOOKING_STATUS_TONE[chat.status]}>{BOOKING_STATUS_LABEL[chat.status]}</Badge>
                  {chat.price && <span className="text-sm font-semibold text-ink-800">{formatKzt(chat.price)}</span>}
                </div>
              </div>
            </div>

            {isClient && chat.status === "offered" && chat.taskOpen && (
              <form action={chooseOfferAction} className="shrink-0">
                <input type="hidden" name="bookingId" value={chat.bookingId} />
                <Button type="submit" size="sm">
                  Выбрать мастера
                </Button>
              </form>
            )}
            {!isClient &&
              (chat.clientPhone ? (
                <a
                  href={`tel:${chat.clientPhone}`}
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-ink-900 hover:text-brand-700"
                >
                  <IconPhone size={16} stroke={2} className="text-brand-600" />
                  {formatPhoneForDisplay(chat.clientPhone)}
                </a>
              ) : (
                <p className="inline-flex shrink-0 items-center gap-1.5 text-sm text-ink-500">
                  <IconLock size={16} stroke={1.75} />
                  Номер откроется, если клиент выберет вас
                </p>
              ))}
          </div>

          {chat.note && (
            <p className="mt-4 whitespace-pre-line rounded-xl bg-ink-50 px-4 py-3 text-sm text-ink-700">
              <span className="font-semibold text-ink-800">Задача: </span>
              {chat.note}
            </p>
          )}
        </Card>

        <section aria-label="Чат" className="mt-6">
          <ChatThread
            bookingId={chat.bookingId}
            canSend={canSendInStatus(chat.status)}
            messages={chat.messages.map((m) => ({
              id: m.id,
              mine: m.senderId === user.id,
              body: m.body,
              time: formatChatTime(m.createdAt, now),
            }))}
          />
        </section>
      </div>
    </AppPage>
  );
}
