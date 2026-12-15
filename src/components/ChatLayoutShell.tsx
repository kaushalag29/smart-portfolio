"use client";

import { ReactNode } from "react";
import { useChat } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";

// On large screens the chat opens as a side panel on the right, and the page
// makes room for it instead of being covered. Smaller screens use a
// full-screen chat sheet (see AIChatBoxImproved), so nothing shifts there.
// Keep lg:pr-[420px] in step with the panel's lg:w-[420px].

export default function ChatLayoutShell({ children }: { children: ReactNode }) {
  const { isOpen } = useChat();
  return (
    <div
      className={cn(
        "min-h-screen bg-background text-foreground transition-[padding] duration-300 ease-out",
        isOpen && "lg:pr-[420px]",
      )}
    >
      {children}
    </div>
  );
}
