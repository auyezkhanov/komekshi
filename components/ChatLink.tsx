import { IconMessageCircle } from "@tabler/icons-react";
import { LinkButton } from "./ui";

// Opens a booking's chat; the badge counts messages from the other side
// the viewer hasn't opened yet.
export default function ChatLink({ bookingId, unread }: { bookingId: string; unread: number }) {
  return (
    <LinkButton href={`/chat/${bookingId}`} variant="ghost" size="sm">
      <IconMessageCircle size={16} stroke={2} />
      Чат
      {unread > 0 && (
        <span className="rounded-full bg-brand-600 px-1.5 text-xs text-white" aria-label={`непрочитанных: ${unread}`}>
          {unread}
        </span>
      )}
    </LinkButton>
  );
}
