/**
 * Whether the Support chat is the screen in front of the person right now.
 * A message arriving in a chat they are reading must not also ring as a
 * notification — the web keeps the same flag (`useOpenChatStore`).
 */
let openThreadId: string | null = null;

export const setOpenSupportThread = (threadId: string | null) => {
  openThreadId = threadId;
};

export const isSupportThreadOpen = (threadId: string) => openThreadId === threadId;
