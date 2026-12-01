import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Layout } from './shared/layout/layout';
import { Dashboard } from './features/dashboard/dashboard';
import { Clientes } from './features/catalogos/clientes/clientes';
import { Servicios } from './features/catalogos/servicios/servicios';
import { Productos } from './features/catalogos/productos/productos';
import { Equipos } from './features/catalogos/equipos/equipos';
import { Solicitudes } from './features/operaciones/solicitudes/solicitudes';
import { Cotizaciones } from './features/operaciones/cotizaciones/cotizaciones';
import { OrdenesServicio } from './features/operaciones/ordenes-servicio/ordenes-servicio';
import { Alquileres } from './features/operaciones/alquileres/alquileres';
import { Ventas } from './features/facturacion/ventas/ventas';
import { Pagos } from './features/facturacion/pagos/pagos';
import { Gastos } from './features/facturacion/gastos/gastos';
import { Usuarios } from './features/admin/usuarios/usuarios';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guards';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'clientes', component: Clientes },
      { path: 'servicios', component: Servicios },
      { path: 'productos', component: Productos },
      { path: 'equipos', component: Equipos },
      { path: 'solicitudes', component: Solicitudes },
      { path: 'cotizaciones', component: Cotizaciones },
      { path: 'ordenes-servicio', component: OrdenesServicio },
      { path: 'alquileres', component: Alquileres },
      { path: 'ventas', component: Ventas },
      { path: 'pagos', component: Pagos },
      { path: 'gastos', component: Gastos },
      {
        path: 'usuarios',
        component: Usuarios,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'gerencia'] },
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];