import { useQuery } from '@tanstack/react-query';
import type { MotivoCatalogoRow } from '@uniceyesov/shared-types';
import { supabase } from '@/lib/supabase';

export function useMotivosCatalogo(reportType: 'uniforme' | 'bioseguridad' | 'especialidad', especialidadId?: string) {
  return useQuery({
    queryKey: ['motivos_catalogo', reportType, especialidadId ?? null],
    queryFn: async (): Promise<MotivoCatalogoRow[]> => {
      let query = supabase
        .from('motivos_catalogo')
        .select('*')
        .eq('report_type', reportType)
        .eq('activo', true)
        .order('orden', { ascending: true });

      query = especialidadId ? query.eq('especialidad_id', especialidadId) : query.is('especialidad_id', null);

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []) as MotivoCatalogoRow[];
    },
    staleTime: 5 * 60_000,
  });
}
