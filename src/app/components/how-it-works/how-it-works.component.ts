import { Component } from '@angular/core';

@Component({
  selector: 'app-how-it-works',
  standalone: true,
  templateUrl: './how-it-works.component.html'
})
export class HowItWorksComponent {
  readonly pasos = [
    {
      titulo: 'Crea tu cuenta',
      texto: 'Solo necesitas tu número de WhatsApp. Sin tarjeta.',
    },
    {
      titulo: 'Escríbele a Mia',
      texto: 'Cuéntale tus gastos e ingresos como te salga: por texto, audio o con la foto de la boleta.',
    },
    {
      titulo: 'Revisa tu mes',
      texto: 'Pregúntale cuánto llevas, o entra a la web para ver tus gráficos.',
    },
  ];
}
