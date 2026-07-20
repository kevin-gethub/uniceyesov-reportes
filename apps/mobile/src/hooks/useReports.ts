import { useQuery } from '@tanstack/react-query';
import type { ReportRow } from '@uniceyesov/shared-types';
import { supabase } from '@/lib/supabase';

export function useReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: async (): Promise<ReportRow[]> => {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw new Error(error.message);
      return (data ?? []) as ReportRow[];
    },
  });
}
