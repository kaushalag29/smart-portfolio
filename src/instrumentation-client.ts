import { initBotId } from "botid/client/core";

// Vercel BotID: the browser attaches a proof-of-browser token to these
// requests, and /api/chat rejects requests without a valid one.
initBotId({
  protect: [{ path: "/api/chat", method: "POST" }],
});
