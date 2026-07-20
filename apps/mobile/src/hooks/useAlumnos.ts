import { useQuery } from '@tanstack/react-query';
import type { ProfileRow } from '@uniceyesov/shared-types';
import { supabase } from '@/lib/supabase';

export function useAlumnos() {
  return useQuery({
    queryKey: ['alumnos'],
    queryFn: async (): Promise<ProfileRow[]> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'alumno')
        .order('full_name', { ascending: true });

      if (error) throw new Error(error.message);
      return (data ?? []) as ProfileRow[];
    },
    staleTime: 5 * 60_000,
  });
}
