import AIChatButton from "./AIChatButton";
import { CHAT_ENABLED } from "@/lib/features";

export default function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 w-full bg-white">
      {CHAT_ENABLED && <AIChatButton />}
    </footer>
  );
}