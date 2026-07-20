import { useQuery } from '@tanstack/react-query';
import type { EspecialidadRow } from '@uniceyesov/shared-types';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

// Especialidades que coordina el usuario actual (o todas, si es administracion).
export function useMisEspecialidades() {
  const { session, profile } = useAuth();

  return useQuery({
    queryKey: ['mis_especialidades', session?.user.id, profile?.role],
    enabled: Boolean(session?.user.id && profile),
    queryFn: async (): Promise<EspecialidadRow[]> => {
      if (profile?.role === 'administracion') {
        const { data, error } = await supabase.from('especialidades').select('*').eq('activo', true);
        if (error) throw new Error(error.message);
        return (data ?? []) as EspecialidadRow[];
      }

      const { data, error } = await supabase
        .from('coordinadores_especialidad')
        .select('especialidades(*)')
        .eq('user_id', session!.user.id);

      if (error) throw new Error(error.message);
      return (data ?? []).map((row: any) => row.especialidades).filter(Boolean) as EspecialidadRow[];
    },
  });
}
