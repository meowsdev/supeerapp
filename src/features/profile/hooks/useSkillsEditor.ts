import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { catalogService } from '@/features/catalog/catalog.service';
import { kindOf } from '@/features/catalog/catalog.types';
import { toast } from '@/lib/toast';
import { profileService } from '../profile.service';

/**
 * The work a Partner or Specialist takes orders for, as master-web's
 * `PartnerSkillsSection` sets it: pick a category, tick the main services
 * inside it. **The skill is the main service**, and ticking one saves every
 * sub-service under it, because an order is matched on sub-services — so a
 * main service with nothing under it yet cannot be ticked.
 *
 * `kind` narrows the categories to one side of the catalog, the way a
 * Home & Field partner only sees Home & Field work; left out, every category
 * is offered, which is what a Specialist gets (they are not a partner, so no
 * partner kind decides their work).
 */
export function useSkillsEditor(kind?: 'HOME' | 'DIGITAL') {
  const queryClient = useQueryClient();

  const groups = useQuery({
    queryKey: queryKeys.catalog.groups,
    queryFn: catalogService.groups,
    staleTime: 5 * 60_000,
  });
  const mains = useQuery({
    queryKey: queryKeys.catalog.services(),
    queryFn: () => catalogService.mainServices(),
    staleTime: 60_000,
  });
  const subs = useQuery({
    queryKey: queryKeys.profile.catalogSubServices,
    queryFn: profileService.catalogSubServices,
    staleTime: 60_000,
  });
  const mySkills = useQuery({
    queryKey: queryKeys.profile.skills,
    queryFn: profileService.mySkills,
    staleTime: 60_000,
  });

  const isLoading =
    groups.isLoading || mains.isLoading || subs.isLoading || mySkills.isLoading;

  /** Sub-services under each main service, which is what a tick really saves. */
  const subsByMain = useMemo(() => {
    const byMain = new Map<string, string[]>();
    (subs.data ?? []).forEach((sub) => {
      byMain.set(sub.categoryId, [...(byMain.get(sub.categoryId) ?? []), sub.id]);
    });
    return byMain;
  }, [subs.data]);

  const shownGroups = useMemo(
    () => (kind ? (groups.data ?? []).filter((group) => kindOf(group) === kind) : (groups.data ?? [])),
    [groups.data, kind]
  );

  const [groupId, setGroupId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string> | null>(null);

  // The saved skills, adopted once everything is in; after that the edits win.
  const saved = useMemo(
    () => new Set((mySkills.data ?? []).map((skill) => skill.serviceId)),
    [mySkills.data]
  );
  const selected = picked ?? saved;

  const isMainOn = (mainId: string) => {
    const inside = subsByMain.get(mainId) ?? [];
    return inside.length > 0 && inside.every((id) => selected.has(id));
  };

  const toggleMain = (mainId: string) => {
    const inside = subsByMain.get(mainId) ?? [];
    if (inside.length === 0) return;
    const turningOff = isMainOn(mainId);
    const next = new Set(selected);
    inside.forEach((id) => (turningOff ? next.delete(id) : next.add(id)));
    setPicked(next);
  };

  const openGroupId = shownGroups.some((group) => group.id === groupId) ? groupId : null;
  const shownMains = (mains.data ?? []).filter((main) => main.groupId === openGroupId);
  const chosenCount = (mains.data ?? []).filter((main) => isMainOn(main.id)).length;

  const save = useMutation({
    mutationFn: () => profileService.saveSkills([...selected]),
    onSuccess: (rows) => {
      queryClient.setQueryData(queryKeys.profile.skills, rows);
      setPicked(null);
      toast.success('Saved. New orders now reach you for these.');
    },
    onError: () => toast.error('Your services could not be saved.'),
  });

  return {
    isLoading,
    groups: shownGroups,
    groupId: openGroupId,
    setGroupId,
    mains: shownMains,
    isMainOn,
    toggleMain,
    /** A main service with no sub-service under it cannot be offered. */
    canPick: (mainId: string) => (subsByMain.get(mainId) ?? []).length > 0,
    chosenCount,
    hasChanges: picked !== null,
    save,
  };
}
