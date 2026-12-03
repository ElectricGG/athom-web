import { Component, signal, inject, computed } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { DrawerModule } from 'primeng/drawer';
import { AuthService } from '../../services/auth.service';
import { PerfilService } from '../../services/perfil.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  icono: string;
  exacto?: boolean;
}

interface GrupoMenu {
  titulo: string;
  items: ItemMenu[];
}

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, NgTemplateOutlet, DrawerModule, AsyncPipe],
  templateUrl: './dashboard-layout.component.html'
})
export class DashboardLayoutComponent {
  private authService = inject(AuthService);
  private perfilService = inject(PerfilService);
  private router = inject(Router);

  sidebarVisible = signal(false);
  userMenuVisible = signal(false);
  reportesMenuOpen = signal(this.router.url.includes('/reportes'));

  // Plan derivado del estado compartido del perfil; se actualiza solo cuando el
  // perfil cambia (ej: tras confirmar la suscripción al volver del checkout).
  esPremium = computed(() => {
    const plan = this.perfilService.perfil()?.planNombre?.toLowerCase();
    return plan === 'premium' || plan === 'max';
  });

  // Evita mostrar la etiqueta del plan mientras el perfil todavía está cargando.
  perfilCargado = computed(() => !!this.perfilService.perfil());

  /** Sin prueba ni suscripción vigente: la web queda en solo lectura. */
  sinAcceso = computed(() => this.perfilService.perfil()?.tieneAcceso === false);

  etiquetaPlan = computed(() => {
    const perfil = this.perfilService.perfil();
    if (!perfil?.tieneAcceso) return 'Sin plan activo';
    if (perfil.esTrialActivo) return 'Prueba Premium';
    return perfil.planNombre ?? 'Premium';
  });

  readonly grupos: GrupoMenu[] = [
    {
      titulo: 'Tu dinero',
      items: [
        { ruta: '/dashboard', etiqueta: 'Inicio', icono: 'pi-home', exacto: true },
        { ruta: '/dashboard/gastos', etiqueta: 'Gastos', icono: 'pi-arrow-down' },
        { ruta: '/dashboard/ingresos', etiqueta: 'Ingresos', icono: 'pi-arrow-up' },
        { ruta: '/dashboard/presupuestos', etiqueta: 'Presupuestos', icono: 'pi-calculator' },
        { ruta: '/dashboard/deudas', etiqueta: 'Deudas', icono: 'pi-credit-card' },
        { ruta: '/dashboard/categorias', etiqueta: 'Categorías', icono: 'pi-tags' },
      ]
    },
    {
      titulo: 'Planifica',
      items: [
        { ruta: '/dashboard/metas', etiqueta: 'Metas de ahorro', icono: 'pi-flag' },
        { ruta: '/dashboard/recordatorios', etiqueta: 'Recordatorios', icono: 'pi-clock' },
        { ruta: '/dashboard/asesoria-ia', etiqueta: 'Pregúntale a Mia', icono: 'pi-comments' },
      ]
    }
  ];

  readonly reportes: ItemMenu[] = [
    { ruta: '/dashboard/reportes/resumen', etiqueta: 'Resumen financiero', icono: 'pi-chart-line' },
    { ruta: '/dashboard/reportes/gastos', etiqueta: 'Análisis de gastos', icono: 'pi-chart-pie' },
    { ruta: '/dashboard/reportes/presupuesto', etiqueta: 'Presupuesto vs. real', icono: 'pi-sliders-h' },
    { ruta: '/dashboard/reportes/tendencia', etiqueta: 'Tendencia por categoría', icono: 'pi-chart-scatter' },
  ];

  constructor() {
    // Carga inicial del perfil al estado compartido.
    this.perfilService.refreshPerfil();
  }

  userName$: Observable<string> = this.authService.currentUserData.pipe(
    map(user => user ? user.nombreUsuario : 'Invitado')
  );

  userInitial$: Observable<string> = this.userName$.pipe(
    map(name => name ? name.charAt(0).toUpperCase() : '?')
  );

  closeSidebar(): void {
    this.sidebarVisible.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuVisible.update(v => !v);
  }

  closeUserMenu(): void {
    this.userMenuVisible.set(false);
  }

  toggleReportesMenu(): void {
    this.reportesMenuOpen.update(v => !v);
  }

  logout(): void {
    this.closeUserMenu();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
