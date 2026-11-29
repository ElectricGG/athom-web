import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SuscripcionService } from '../../services/suscripcion.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pricing.component.html'
})
export class PricingComponent {
  private authService = inject(AuthService);
  private suscripcionService = inject(SuscripcionService);

  isAnnual = false;
  isCheckingOut = false;

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  obtenerPremium(): void {
    this.isCheckingOut = true;
    this.suscripcionService.crearCheckout(2, this.isAnnual ? 2 : 1).subscribe({
      next: (res) => window.location.href = res.url,
      error: () => this.isCheckingOut = false,
    });
  }

  freeFeatures = [
    'Registro de gastos por texto',
    'Mia recuerda tus últimas conversaciones',
    'Resumen básico en la web',
    'Soporte estándar'
  ];

  premiumFeatures = [
    'Más mensajes por semana',
    'Registro con la foto de tu boleta',
    'Registro por audio',
    'Mia recuerda más de tus conversaciones',
    'Reportes avanzados y descarga en Excel',
    'Miembros familiares',
    'Soporte prioritario'
  ];

  togglePlan(annual: boolean): void {
    this.isAnnual = annual;
  }
}
