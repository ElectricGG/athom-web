import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DrawerModule } from 'primeng/drawer';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { MenuModule } from 'primeng/menu';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { DeudaService } from '../../../services/deuda.service';
import { GastoService } from '../../../services/gasto.service';
import { PerfilService } from '../../../services/perfil.service';
import { CurrencyService } from '../../../services/currency.service';
import { CategoriaGasto } from '../../../models/gasto.model';
import {
  Deuda, DeudaDetalle, GuardarDeudaRequest, ModoDeuda, MovimientoDeuda, TipoDeuda, TipoMovimientoDeuda
} from '../../../models/deuda.model';

type Accion = 'pago' | 'compra';

interface FormDeuda {
  nombre: string;
  tipo: TipoDeuda;
  modo: ModoDeuda;
  saldoInicial: number | null;
  limiteCredito: number | null;
  diaPago: number | null;
  diaCorte: number | null;
  categoriaId: number | null;
}

@Component({
  selector: 'app-deudas',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, DialogModule, DrawerModule, InputTextModule, InputNumberModule,
    DatePickerModule, SelectModule, CheckboxModule, MenuModule, ToastModule, ConfirmDialogModule, TooltipModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './deudas.component.html'
})
export class DeudasComponent implements OnInit {
  private readonly deudaService = inject(DeudaService);
  private readonly gastoService = inject(GastoService);
  private readonly perfilService = inject(PerfilService);
  private readonly currencyService = inject(CurrencyService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly TipoDeuda = TipoDeuda;
  readonly ModoDeuda = ModoDeuda;
  readonly TipoMovimiento = TipoMovimientoDeuda;

  cs = 'S/';
  locale = 'es-PE';

  cargando = signal(true);
  deudas = signal<Deuda[]>([]);
  verArchivadas = signal(false);
  categorias = signal<CategoriaGasto[]>([]);

  activas = computed(() => this.deudas().filter(d => d.activa));
  archivadas = computed(() => this.deudas().filter(d => !d.activa));
  totalDebes = computed(() => this.activas().reduce((t, d) => t + Math.max(d.saldo, 0), 0));
  pagadoMes = computed(() => this.activas().reduce((t, d) => t + d.pagadoMes, 0));
  proximoPago = computed(() => this.activas()
    .filter(d => d.proximoPago && d.saldo > 0)
    .sort((a, b) => a.proximoPago!.localeCompare(b.proximoPago!))[0] ?? null);

  readonly tipos = [
    { valor: TipoDeuda.Tarjeta, etiqueta: 'Tarjeta', icono: 'pi-credit-card' },
    { valor: TipoDeuda.Prestamo, etiqueta: 'Préstamo', icono: 'pi-building-columns' },
    { valor: TipoDeuda.Persona, etiqueta: 'Persona', icono: 'pi-user' },
    { valor: TipoDeuda.Otra, etiqueta: 'Otra', icono: 'pi-ellipsis-h' },
  ];

  // ── Crear / editar ──
  dialogoDeuda = false;
  editando: Deuda | null = null;
  guardando = false;
  form: FormDeuda = this.formVacio();

  // ── Pago / compra ──
  dialogoMovimiento = false;
  accion: Accion = 'pago';
  deudaSel: Deuda | null = null;
  movMonto: number | null = null;
  movFecha: Date = new Date();
  movDescripcion = '';
  movCategoria: string | null = null;
  hoy = new Date();

  // ── Saldo ──
  dialogoSaldo = false;
  nuevoSaldo: number | null = null;
  sonIntereses = false;

  // ── Movimientos ──
  drawerMovimientos = false;
  detalle = signal<DeudaDetalle | null>(null);
  cargandoDetalle = signal(false);

  menuItems: MenuItem[] = [];

  ngOnInit(): void {
    this.perfilService.getPerfil().subscribe(perfil => {
      const config = this.currencyService.getConfig(perfil.codigoPais);
      this.cs = config.symbol;
      this.locale = config.locale;
    });
    this.gastoService.getCategorias().subscribe(c => this.categorias.set(c));
    this.cargar();
  }

  cargar(): void {
    this.deudaService.listar(true).subscribe({
      next: deudas => { this.deudas.set(deudas); this.cargando.set(false); },
      error: () => { this.cargando.set(false); this.error('No se pudieron cargar tus deudas'); }
    });
  }

  // ───────── Formato ─────────

  monto(valor: number): string {
    return `${this.cs} ${valor.toLocaleString(this.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  fechaCorta(fecha: string): string {
    return new Date(fecha.substring(0, 10) + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' });
  }

  diasPara(fecha: string): number {
    const objetivo = new Date(fecha.substring(0, 10) + 'T00:00:00');
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    return Math.round((objetivo.getTime() - hoy.getTime()) / 86400000);
  }

  cuandoPago(d: Deuda): string {
    const dias = this.diasPara(d.proximoPago!);
    if (dias === 0) return 'hoy';
    if (dias === 1) return 'mañana';
    return `el ${this.fechaCorta(d.proximoPago!)}`;
  }

  etiquetaTipo(tipo: TipoDeuda): string {
    return this.tipos.find(t => t.valor === tipo)?.etiqueta ?? '';
  }

  iconoTipo(tipo: TipoDeuda): string {
    return this.tipos.find(t => t.valor === tipo)?.icono ?? 'pi-wallet';
  }

  /** Uso de la línea (tarjetas) o avance hacia 0 (resto), de 0 a 100. */
  porcentajeBarra(d: Deuda): number {
    if (d.limiteCredito) return Math.min(100, Math.max(0, (d.saldo / d.limiteCredito) * 100));
    const base = d.pagadoTotal + Math.max(d.saldo, 0);
    return base > 0 ? Math.min(100, (d.pagadoTotal / base) * 100) : 0;
  }

  colorBarra(d: Deuda): string {
    if (!d.limiteCredito) return 'bg-hoja';
    const p = this.porcentajeBarra(d);
    return p >= 90 ? 'bg-alerta' : p >= 70 ? 'bg-amber-500' : 'bg-hoja';
  }

  etiquetaMovimiento(m: MovimientoDeuda): string {
    switch (m.tipo) {
      case TipoMovimientoDeuda.Compra: return 'Compra';
      case TipoMovimientoDeuda.Pago: return 'Pago';
      case TipoMovimientoDeuda.Interes: return 'Intereses';
      default: return 'Ajuste de saldo';
    }
  }

  // ───────── Crear / editar ─────────

  private formVacio(): FormDeuda {
    return { nombre: '', tipo: TipoDeuda.Tarjeta, modo: ModoDeuda.SoloPagos, saldoInicial: null,
      limiteCredito: null, diaPago: null, diaCorte: null, categoriaId: null };
  }

  nuevaDeuda(): void {
    this.editando = null;
    this.form = this.formVacio();
    this.dialogoDeuda = true;
  }

  editar(d: Deuda): void {
    this.editando = d;
    this.form = { nombre: d.nombre, tipo: d.tipo, modo: d.modo, saldoInicial: d.saldoInicial,
      limiteCredito: d.limiteCredito, diaPago: d.diaPago, diaCorte: d.diaCorte, categoriaId: d.categoriaId };
    this.dialogoDeuda = true;
  }

  /** Categoría que se usará en "solo pagos" si no elige una: la que se llame igual, o una nueva. */
  get categoriaAutomatica(): string {
    const nombre = this.form.nombre.trim();
    if (!nombre) return 'una categoría con el nombre de la deuda';
    const existe = this.categorias().some(c => c.nombreCategoria.toLowerCase() === nombre.toLowerCase());
    return existe ? `«${nombre}» (ya existe)` : `una nueva llamada «${nombre}»`;
  }

  get formValido(): boolean {
    return !!this.form.nombre.trim() && this.form.saldoInicial !== null && this.form.saldoInicial >= 0;
  }

  guardarDeuda(): void {
    if (!this.formValido || this.guardando) return;
    const esTarjeta = this.form.tipo === TipoDeuda.Tarjeta;
    const request: GuardarDeudaRequest = {
      nombre: this.form.nombre.trim(),
      tipo: this.form.tipo,
      modo: this.form.modo,
      saldoInicial: this.form.saldoInicial ?? 0,
      limiteCredito: esTarjeta ? this.form.limiteCredito : null,
      diaCorte: esTarjeta ? this.form.diaCorte : null,
      diaPago: this.form.diaPago,
      categoriaId: this.form.modo === ModoDeuda.SoloPagos ? this.form.categoriaId : null
    };
    this.guardando = true;
    const op = this.editando
      ? this.deudaService.actualizar(this.editando.deudaId, request)
      : this.deudaService.crear(request);
    op.subscribe({
      next: deuda => {
        this.guardando = false;
        this.dialogoDeuda = false;
        this.reemplazar(deuda);
        this.ok(this.editando ? 'Deuda actualizada' : `«${deuda.nombre}» agregada`);
        if (!this.editando) this.gastoService.getCategorias().subscribe(c => this.categorias.set(c));
      },
      error: e => { this.guardando = false; this.error(this.mensajeError(e)); }
    });
  }

  // ───────── Pago / compra ─────────

  abrirMovimiento(d: Deuda, accion: Accion): void {
    this.deudaSel = d;
    this.accion = accion;
    this.movMonto = null;
    this.movFecha = new Date();
    this.movDescripcion = '';
    this.movCategoria = null;
    this.dialogoMovimiento = true;
  }

  get movimientoValido(): boolean {
    if (!this.movMonto || this.movMonto <= 0) return false;
    return !(this.accion === 'compra' && this.deudaSel?.modo === ModoDeuda.Detallado && !this.movCategoria);
  }

  guardarMovimiento(): void {
    const d = this.deudaSel;
    if (!d || !this.movimientoValido || this.guardando) return;
    const fecha = this.fechaIso(this.movFecha);
    const descripcion = this.movDescripcion.trim() || null;
    this.guardando = true;
    const op = this.accion === 'pago'
      ? this.deudaService.registrarPago(d.deudaId, this.movMonto!, fecha, descripcion)
      : this.deudaService.registrarCompra(d.deudaId, this.movMonto!, descripcion, this.movCategoria, fecha);
    op.subscribe({
      next: r => {
        this.guardando = false;
        this.dialogoMovimiento = false;
        this.reemplazar(r.deuda);
        this.ok(this.accion === 'pago'
          ? `Pago registrado. Debes ${this.monto(r.deuda.saldo)}`
          : `Compra anotada. Debes ${this.monto(r.deuda.saldo)}`);
        this.refrescarDetalle(d.deudaId);
      },
      error: e => { this.guardando = false; this.error(this.mensajeError(e)); }
    });
  }

  // ───────── Saldo ─────────

  abrirSaldo(d: Deuda): void {
    this.deudaSel = d;
    this.nuevoSaldo = null;
    this.sonIntereses = false;
    this.dialogoSaldo = true;
  }

  get diferenciaSaldo(): number | null {
    if (this.nuevoSaldo === null || !this.deudaSel) return null;
    return Math.round((this.nuevoSaldo - this.deudaSel.saldo) * 100) / 100;
  }

  guardarSaldo(): void {
    const d = this.deudaSel;
    if (!d || this.nuevoSaldo === null || this.guardando) return;
    this.guardando = true;
    this.deudaService.actualizarSaldo(d.deudaId, this.nuevoSaldo, this.sonIntereses && (this.diferenciaSaldo ?? 0) > 0)
      .subscribe({
        next: r => {
          this.guardando = false;
          this.dialogoSaldo = false;
          this.reemplazar(r.deuda);
          this.ok(`Saldo actualizado: ${this.monto(r.deuda.saldo)}`);
          this.refrescarDetalle(d.deudaId);
        },
        error: e => { this.guardando = false; this.error(this.mensajeError(e)); }
      });
  }

  // ───────── Movimientos ─────────

  verMovimientos(d: Deuda): void {
    this.deudaSel = d;
    this.detalle.set(null);
    this.drawerMovimientos = true;
    this.refrescarDetalle(d.deudaId, true);
  }

  private refrescarDetalle(deudaId: number, forzar = false): void {
    if (!forzar && (!this.drawerMovimientos || this.detalle()?.deuda.deudaId !== deudaId)) return;
    this.cargandoDetalle.set(true);
    this.deudaService.obtener(deudaId).subscribe({
      next: det => { this.detalle.set(det); this.cargandoDetalle.set(false); },
      error: () => { this.cargandoDetalle.set(false); this.error('No se pudieron cargar los movimientos'); }
    });
  }

  eliminarMovimiento(m: MovimientoDeuda): void {
    this.confirmationService.confirm({
      header: 'Quitar movimiento',
      message: m.gastoRealId
        ? `Se quitará este movimiento y también el gasto de ${this.monto(m.monto)} que generó${m.categoriaNombre ? ' en ' + m.categoriaNombre : ''}.`
        : 'Se quitará este movimiento y el saldo se recalculará.',
      acceptLabel: 'Quitar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.deudaService.eliminarMovimiento(m.movimientoDeudaId).subscribe({
          next: deuda => {
            this.reemplazar(deuda);
            this.refrescarDetalle(deuda.deudaId, true);
            this.ok('Movimiento quitado');
          },
          error: e => this.error(this.mensajeError(e))
        });
      }
    });
  }

  // ───────── Menú de cada deuda ─────────

  abrirMenu(event: Event, menu: { toggle: (e: Event) => void }, d: Deuda): void {
    this.menuItems = [
      { label: 'Ver movimientos', icon: 'pi pi-list', command: () => this.verMovimientos(d) },
      { label: 'Actualizar saldo', icon: 'pi pi-sync', command: () => this.abrirSaldo(d) },
      { label: 'Editar', icon: 'pi pi-pencil', command: () => this.editar(d) },
      d.activa
        ? { label: 'Archivar', icon: 'pi pi-inbox', command: () => this.cambiarEstado(d, false) }
        : { label: 'Reactivar', icon: 'pi pi-replay', command: () => this.cambiarEstado(d, true) },
      { separator: true },
      { label: 'Eliminar', icon: 'pi pi-trash', styleClass: 'menu-peligro', command: () => this.confirmarEliminar(d) },
    ];
    menu.toggle(event);
  }

  private cambiarEstado(d: Deuda, activa: boolean): void {
    this.deudaService.cambiarEstado(d.deudaId, activa).subscribe({
      next: deuda => { this.reemplazar(deuda); this.ok(activa ? 'Deuda reactivada' : 'Deuda archivada'); },
      error: e => this.error(this.mensajeError(e))
    });
  }

  private confirmarEliminar(d: Deuda): void {
    this.confirmationService.confirm({
      header: `Eliminar «${d.nombre}»`,
      message: 'Se borrarán la deuda y su historial de movimientos. Los gastos que ya registraste (compras, pagos) se quedan en Gastos. Si solo ya no la usas, mejor archívala.',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.deudaService.eliminar(d.deudaId).subscribe({
          next: () => { this.deudas.update(l => l.filter(x => x.deudaId !== d.deudaId)); this.ok('Deuda eliminada'); },
          error: e => this.error(this.mensajeError(e))
        });
      }
    });
  }

  // ───────── Ayudantes ─────────

  private reemplazar(deuda: Deuda): void {
    this.deudas.update(lista => {
      const i = lista.findIndex(d => d.deudaId === deuda.deudaId);
      if (i === -1) return [...lista, deuda];
      const copia = [...lista];
      copia[i] = deuda;
      return copia;
    });
    if (this.deudaSel?.deudaId === deuda.deudaId) this.deudaSel = deuda;
  }

  private fechaIso(fecha: Date): string {
    const f = new Date(fecha);
    return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
  }

  private mensajeError(e: HttpErrorResponse): string {
    return e.error?.message ?? 'Ocurrió un error. Intenta de nuevo.';
  }

  private ok(detalle: string): void {
    this.messageService.add({ severity: 'success', summary: 'Listo', detail: detalle, life: 3500 });
  }

  private error(detalle: string): void {
    this.messageService.add({ severity: 'error', summary: 'Error', detail: detalle });
  }
}
