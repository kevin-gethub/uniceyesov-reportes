import { useQuery } from '@tanstack/react-query';
import type { CarritoRojoCatalogoInsumoRow, CarritoRojoRow } from '@uniceyesov/shared-types';
import { supabase } from '@/lib/supabase';

export function useCarritosRojos() {
  return useQuery({
    queryKey: ['carritos_rojos'],
    queryFn: async (): Promise<CarritoRojoRow[]> => {
      const { data, error } = await supabase
        .from('carritos_rojos')
        .select('*')
        .eq('activo', true)
        .order('nombre', { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as CarritoRojoRow[];
    },
    staleTime: 5 * 60_000,
  });
}

export function useCarritoRojoCatalogo() {
  return useQuery({
    queryKey: ['carrito_rojo_catalogo'],
    queryFn: async (): Promise<CarritoRojoCatalogoInsumoRow[]> => {
      const { data, error } = await supabase
        .from('carrito_rojo_catalogo_insumos')
        .select('*')
        .eq('activo', true)
        .order('orden', { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as CarritoRojoCatalogoInsumoRow[];
    },
    staleTime: 5 * 60_000,
  });
}
