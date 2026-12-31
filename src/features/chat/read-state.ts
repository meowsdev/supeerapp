import type { ChatReadPerson } from '@/features/chat/chat.types';

/** The people who had read the chat past this message, and those who had not. */
export function splitBySeen(people: ChatReadPerson[], messageAt: string, senderId: string) {
  const at = new Date(messageAt).getTime();
  const others = people.filter((person) => person.userId !== senderId);
  const hasSeen = (person: ChatReadPerson) =>
    person.lastReadAt !== null && new Date(person.lastReadAt).getTime() >= at;

  return { seen: others.filter(hasSeen), notSeen: others.filter((one) => !hasSeen(one)) };
}
