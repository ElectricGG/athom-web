import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { publicGuard } from './guards/public.guard';
import { premiumGuard } from './guards/premium.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent),
    canActivate: [publicGuard]
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    canActivate: [publicGuard]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/dashboard/home/home.component').then(m => m.DashboardHomeComponent)
      },
      {
        path: 'ingresos',
        loadComponent: () => import('./pages/dashboard/ingresos/ingresos.component').then(m => m.IngresosComponent)
      },
      {
        path: 'gastos',
        loadComponent: () => import('./pages/dashboard/gastos/gastos.component').then(m => m.GastosComponent)
      },
      {
        path: 'presupuestos',
        loadComponent: () => import('./pages/dashboard/presupuestos/presupuestos.component').then(m => m.PresupuestosComponent)
      },
      {
        path: 'deudas',
        loadComponent: () => import('./pages/dashboard/deudas/deudas.component').then(m => m.DeudasComponent)
      },
      {
        path: 'metas',
        loadComponent: () => import('./pages/dashboard/metas/metas.component').then(m => m.MetasComponent)
      },
      {
        path: 'recordatorios',
        loadComponent: () => import('./pages/dashboard/recordatorios/recordatorios.component').then(m => m.RecordatoriosComponent)
      },
      {
        path: 'categorias',
        loadComponent: () => import('./pages/dashboard/categorias/categorias.component').then(m => m.CategoriasComponent)
      },
      {
        path: 'asesoria-ia',
        loadComponent: () => import('./pages/dashboard/asesoria-ia/asesoria-ia.component').then(m => m.AsesoriaIaComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/dashboard/settings/settings.component').then(m => m.SettingsComponent)
      },
      {
        path: 'reportes/resumen',
        loadComponent: () => import('./pages/dashboard/reportes/resumen-financiero/resumen-financiero.component').then(m => m.ResumenFinancieroComponent),
        canActivate: [premiumGuard]
      },
      {
        path: 'reportes/gastos',
        loadComponent: () => import('./pages/dashboard/reportes/analisis-gastos/analisis-gastos.component').then(m => m.AnalisisGastosComponent),
        canActivate: [premiumGuard]
      },
      {
        path: 'reportes/presupuesto',
        loadComponent: () => import('./pages/dashboard/reportes/presupuesto-vs-real/presupuesto-vs-real.component').then(m => m.PresupuestoVsRealComponent),
        canActivate: [premiumGuard]
      },
      {
        path: 'reportes/tendencia',
        loadComponent: () => import('./pages/dashboard/reportes/tendencia-categoria/tendencia-categoria.component').then(m => m.TendenciaCategoriaComponent),
        canActivate: [premiumGuard]
      }
    ]
  },
  {
    path: 'terms',
    loadComponent: () => import('./pages/legal/terms.component').then(m => m.TermsComponent)
  },
  {
    path: 'privacy',
    loadComponent: () => import('./pages/legal/privacy.component').then(m => m.PrivacyComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
