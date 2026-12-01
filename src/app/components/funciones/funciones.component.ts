import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';

interface Burbuja {
  de: 'yo' | 'mia';
  texto?: string;
  /** Mensaje de voz o foto en lugar de texto. */
  adjunto?: 'audio' | 'foto';
}

interface Funcion {
  titulo: string;
  texto: string;
  nota?: string;
  /** Solo se muestra si la integración de correo está habilitada. */
  soloConEmail?: boolean;
  chat: Burbuja[];
}

@Component({
  selector: 'app-funciones',
  standalone: true,
  templateUrl: './funciones.component.html'
})
export class FuncionesComponent {
  private readonly todas: Funcion[] = [
    {
      titulo: 'Como te salga: texto, audio o foto.',
      texto: 'Mia entiende «taxi 12», «me pagaron 1500» o un audio contándole tu almuerzo. Si le mandas la foto de la boleta, lee el total por ti.',
      nota: 'Audio y foto vienen con Premium.',
      chat: [
        { de: 'yo', adjunto: 'audio' },
        { de: 'mia', texto: 'Anotado: S/ 18.00 en Comida (almuerzo).' },
        { de: 'yo', adjunto: 'foto' },
        { de: 'mia', texto: 'Leí tu boleta: S/ 64.30 en Supermercado.' },
      ],
    },
    {
      titulo: 'Ponle un tope a cada categoría.',
      texto: 'Dile a Mia cuánto quieres gastar al mes en comida, transporte o lo que sea. Te avisa cuando llegas al 80 %, antes de que se te pase.',
      chat: [
        { de: 'yo', texto: 'Presupuesto comida 600 al mes' },
        { de: 'mia', texto: 'Listo: S/ 600.00 al mes para Comida.' },
        { de: 'mia', texto: 'Ojo: ya usaste el 85 % de Comida (S/ 510 de S/ 600) y faltan 9 días.' },
      ],
    },
    {
      titulo: 'Tus tarjetas y deudas, bajo control.',
      texto: 'Registra tu tarjeta de crédito, un préstamo o lo que le debes a alguien. Mia lleva cuánto debes, cuánto crédito te queda y te avisa un día antes de la fecha de pago.',
      nota: 'Tú eliges si las compras con tarjeta cuentan en tu presupuesto o solo el pago de fin de mes.',
      chat: [
        { de: 'yo', texto: 'pañales 100 con la Falabella' },
        { de: 'mia', texto: 'Anotado: S/ 100.00 en Bebés con TC Falabella. Debes S/ 200.00 y te quedan S/ 100.00 de línea.' },
        { de: 'yo', texto: 'pagué 200 de la Falabella' },
        { de: 'mia', texto: 'Pago registrado. TC Falabella quedó en S/ 0.00. ¡Al día!' },
      ],
    },
    {
      titulo: 'Pregúntale cuánto llevas.',
      texto: '«¿Cuánto gasté en comida este mes?», «resumen de la semana». Mia te responde con el número exacto, en el mismo chat.',
      chat: [
        { de: 'yo', texto: '¿cuánto gasté en comida este mes?' },
        { de: 'mia', texto: 'En noviembre llevas S/ 412.60 en Comida, en 23 gastos. Es tu categoría más alta.' },
      ],
    },
    {
      soloConEmail: true,
      titulo: 'Conecta tu correo y anota menos.',
      texto: 'Si vinculas Gmail u Outlook, Mia revisa solo las notificaciones de consumo de tu banco y registra esos gastos sin que se lo pidas.',
      chat: [
        { de: 'mia', texto: 'Llegó un aviso de tu banco: S/ 120.00 en un grifo. Lo anoté en Transporte.' },
        { de: 'yo', texto: 'gracias Mia' },
      ],
    },
  ];

  readonly funciones = this.todas.filter(f => !f.soloConEmail || environment.features.integracionEmail);
}
