import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { DomainRecord, DomainVerificationHistoryEntry } from '../backend';

export function useVerifyDomain() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (domain: string) => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.verifyAndStoreDomain(domain);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['domains'] });
      queryClient.invalidateQueries({ queryKey: ['domainRecord'] });
      queryClient.invalidateQueries({ queryKey: ['verificationHistory'] });
    },
  });
}

export function useGetAllDomains() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, DomainRecord]>>({
    queryKey: ['domains'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDomainRecords();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useGetDomainRecord(domain: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<DomainRecord | null>({
    queryKey: ['domainRecord', domain],
    queryFn: async () => {
      if (!actor || !domain) return null;
      try {
        return await actor.getDomainRecord(domain);
      } catch (error) {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!domain,
  });
}

export function useGetVerificationHistory() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, Array<DomainVerificationHistoryEntry>]>>({
    queryKey: ['verificationHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVerificationHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePerformDailyMonitoring() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.performDailyMonitoring();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['domains'] });
      queryClient.invalidateQueries({ queryKey: ['verificationHistory'] });
    },
  });
}
