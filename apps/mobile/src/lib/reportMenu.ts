import type { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Role } from '@uniceyesov/shared-types';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface ReportMenuItem {
  key: string;
  icon: IconName;
  label: string;
  route: string;
  visibleTo?: Role[];
}

export const REPORT_MENU: ReportMenuItem[] = [
  { key: 'uniforme', icon: 'tshirt-crew', label: 'Reportar uniforme', route: '/reportes/uniforme/nuevo' },
  { key: 'bioseguridad', icon: 'shield-alert', label: 'Reportar bioseguridad', route: '/reportes/bioseguridad/nuevo' },
  {
    key: 'especialidad',
    icon: 'school',
    label: 'Reporte de especialidad',
    route: '/reportes/especialidad/nuevo',
    visibleTo: ['catedratico', 'administracion'],
  },
  {
    key: 'carrito_rojo',
    icon: 'medical-bag',
    label: 'Carrito rojo',
    route: '/reportes/carrito-rojo/nuevo',
    visibleTo: ['catedratico', 'administracion'],
  },
  { key: 'caso_clinico', icon: 'clipboard-text', label: 'Caso clínico', route: '/reportes/proximamente' },
  {
    key: 'consolidado',
    icon: 'chart-box',
    label: 'Consolidado mensual',
    route: '/reportes/proximamente',
    visibleTo: ['administracion'],
  },
];

export function visibleReportMenu(role?: Role | null): ReportMenuItem[] {
  return REPORT_MENU.filter((item) => !item.visibleTo || (role && item.visibleTo.includes(role)));
}
