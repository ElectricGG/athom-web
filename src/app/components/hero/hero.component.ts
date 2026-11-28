import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Gasto {
  /** Lo que escribe el usuario en WhatsApp. */
  mensaje: string;
  /** Hora que se muestra en las burbujas. */
  hora: string;
  /** Línea que queda en la boleta. */
  concepto: string;
  categoria: string;
  monto: number;
}

/** Fases de la demo: el usuario escribe, Mia "escribe…", Mia responde. */
type Fase = 'usuario' | 'escribiendo' | 'mia';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hero.component.html',
  styles: [`
    /* Borde dentado inferior de la boleta */
    .boleta {
      --diente: 10px;
      -webkit-mask:
        conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(var(--diente) * 2) 100%;
      mask:
        conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(var(--diente) * 2) 100%;
      padding-bottom: calc(var(--diente) + 1.25rem);
    }

    .entra {
      animation: entra 320ms cubic-bezier(.2, .8, .2, 1) both;
    }
    .imprime {
      animation: imprime 420ms cubic-bezier(.2, .8, .2, 1) both;
    }
    @keyframes entra {
      from { opacity: 0; transform: translateY(6px) scale(.98); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes imprime {
      from { opacity: 0; clip-path: inset(0 0 100% 0); }
      to   { opacity: 1; clip-path: inset(0 0 0 0); }
    }

    .punto { animation: punto 1s infinite ease-in-out; }
    .punto:nth-child(2) { animation-delay: .15s; }
    .punto:nth-child(3) { animation-delay: .3s; }
    @keyframes punto {
      0%, 60%, 100% { opacity: .3; transform: none; }
      30% { opacity: 1; transform: translateY(-2px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .entra, .imprime, .punto { animation: none; }
    }
  `]
})
export class HeroComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private timers: ReturnType<typeof setTimeout>[] = [];

  readonly gastos: Gasto[] = [
    { mensaje: 'Gasté 36 en mi cena', hora: '20:14', concepto: 'Cena', categoria: 'Comida', monto: 36 },
    { mensaje: 'taxi 12 al trabajo', hora: '20:15', concepto: 'Taxi', categoria: 'Transporte', monto: 12 },
    { mensaje: 'pagué la luz, 89.50', hora: '20:16', concepto: 'Recibo de luz', categoria: 'Servicios', monto: 89.5 },
  ];

  /** Cuántos gastos ya se mostraron (completos o en curso). */
  readonly paso = signal(0);
  readonly fase = signal<Fase>('mia');

  /** Gastos que ya tienen respuesta de Mia, y por tanto están en la boleta. */
  readonly registrados = computed(() => {
    const n = this.paso();
    return this.gastos.slice(0, this.fase() === 'mia' ? n : n - 1);
  });

  readonly total = computed(() => this.registrados().reduce((s, g) => s + g.monto, 0));

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.paso.set(this.gastos.length);
      return;
    }
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducido) {
      this.paso.set(this.gastos.length);
      return;
    }
    this.reproducir();
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
  }

  formato(monto: number): string {
    return monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /** Una sola secuencia al cargar: tres gastos, cada uno pasa del chat a la boleta. */
  private reproducir(): void {
    this.paso.set(0);
    let t = 700;
    this.gastos.forEach((_, i) => {
      this.en(t, () => { this.paso.set(i + 1); this.fase.set('usuario'); });
      this.en(t + 650, () => this.fase.set('escribiendo'));
      this.en(t + 1500, () => this.fase.set('mia'));
      t += 2200;
    });
  }

  private en(ms: number, fn: () => void): void {
    this.timers.push(setTimeout(fn, ms));
  }
}
