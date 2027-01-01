import { useState } from 'react';
import { kindOf, type ServiceKind } from '@/features/catalog/catalog.types';
import {
  useMainService,
  useMainServices,
  useServiceGroups,
} from '@/features/catalog/hooks/useCatalog';

/**
 * The "what do you need" half of a custom request, the same three answers the
 * web asks for: which kind of service, which category, which main service, and
 * the problem in words. The price is not one of them — the partner sends it in
 * the chat after seeing the job.
 *
 * `openedFor` is the main service whose page the person came from: it is
 * chosen from the start, and its kind and category open with it.
 *
 * `limitTo` is the partner the client picked before the form (owner, 2027-01-01): the request may then
 * only be for work that partner actually does, so their kind is the form's and the Service list holds
 * their main services alone. The kind tabs and the category chips have nothing left to choose, so the
 * form drops them rather than showing choices that cannot be made.
 */
export function useCustomProblem(
  openedFor?: string,
  limitTo?: { kind: ServiceKind; categoryIds: string[] }
) {
  const [kindChoice, setKindChoice] = useState<ServiceKind | null>(null);
  const [groupChoice, setGroupChoice] = useState<string | null>(null);
  const [chosenId, setChosenId] = useState(openedFor ?? '');
  const [description, setDescription] = useState('');

  const opened = useMainService(openedFor ?? '').data;
  const kind = limitTo?.kind ?? kindChoice ?? (opened ? kindOf(opened) : 'HOME');

  const { groups, isLoading: groupsLoading } = useServiceGroups(kind);
  // The category the person came from, while they are still on its kind.
  const openedGroupId = opened && kindOf(opened) === kind ? opened.groupId : null;
  // With a partner picked, the chips are gone: every main service of theirs is offered at once.
  const groupId = limitTo
    ? undefined
    : (groupChoice ?? openedGroupId ?? groups[0]?.id ?? undefined);
  const { services: ofKind, isLoading: servicesLoading } = useMainServices(kind, groupId);
  const services = limitTo
    ? ofKind.filter((service) => limitTo.categoryIds.includes(service.id))
    : ofKind;

  const chosen = services.find((service) => service.id === chosenId);
  // The circle at the top: the chosen service's own picture, else its category's.
  const picture =
    chosen?.iconUrl || chosen?.imageUrl || groups.find((group) => group.id === groupId)?.iconUrl;

  const isDigital = kind === 'DIGITAL';
  // A digital job has no "problem": the box is where the work itself is described.
  const describeLabel = isDigital ? 'Project description' : 'Problem';
  const isDone = Boolean(chosenId) && description.trim().length >= 5;
  const missing = [
    !chosenId && 'Service',
    description.trim().length < 5 && describeLabel,
  ].filter((field): field is string => Boolean(field));

  /** The other kind: the category and the service both belong to the old one. */
  const selectKind = (next: ServiceKind) => {
    if (next === kind) return;
    setKindChoice(next);
    setGroupChoice(null);
    setChosenId('');
  };

  const selectGroup = (next: string) => {
    if (next === groupId) return;
    setGroupChoice(next);
    setChosenId('');
  };

  return {
    kind,
    isDigital,
    /** A partner was picked first, so the kind and the category are theirs and not on offer. */
    locked: Boolean(limitTo),
    selectKind,
    groups,
    groupsLoading,
    groupId,
    selectGroup,
    services,
    servicesLoading,
    chosenId,
    setChosenId,
    chosen,
    picture,
    description,
    setDescription,
    describeLabel,
    isDone,
    missing,
  };
}

export type CustomProblem = ReturnType<typeof useCustomProblem>;
