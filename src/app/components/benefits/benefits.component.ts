import { Component } from '@angular/core';

@Component({
  selector: 'app-benefits',
  standalone: true,
  templateUrl: './benefits.component.html'
})
export class BenefitsComponent {
  benefits = [
    {
      icon: 'pi pi-mobile',
      title: 'No instalas nada',
      description: 'Usas el WhatsApp que ya tienes. No hay otra app que aprender ni otra contraseña que recordar.',
    },
    {
      icon: 'pi pi-users',
      title: 'Las cuentas de la casa, entre todos',
      description: 'Con Premium, agrega a tu pareja o a tu familia y cada uno anota desde su propio WhatsApp.',
    },
    {
      icon: 'pi pi-clock',
      title: 'Recordatorios de pagos',
      description: 'Pídele que te avise del recibo de luz, la cuota del banco o lo que le debes a tu primo.',
    },
    {
      icon: 'pi pi-calendar',
      title: 'Un resumen cada semana',
      description: 'Te mandamos un resumen de cuánto gastaste y en qué, para que veas cómo vas sin tener que preguntar.',
    },
    {
      icon: 'pi pi-lock',
      title: 'Tus datos son tuyos',
      description: 'No vendemos ni compartimos tu información con terceros.',
    },
  ];
}
