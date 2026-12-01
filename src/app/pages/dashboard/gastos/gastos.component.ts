import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TextareaModule } from 'primeng/textarea';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MessageService, ConfirmationService } from 'primeng/api';
import { GastoService } from '../../../services/gasto.service';
import { ReporteService } from '../../../services/reporte.service';
import { PerfilService } from '../../../services/perfil.service';
import { CurrencyService } from '../../../services/currency.service';
import { TooltipModule } from 'primeng/tooltip';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import {
  Gasto,
  CategoriaGasto,
  ResumenGastos
} from '../../../models/gasto.model';

@Component({
  selector: 'app-gastos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DialogModule,
    InputNumberModule,
    DatePickerModule,
    ToastModule,
    ConfirmDialogModule,
    TextareaModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    PaginatorModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './gastos.component.html'
})
export class GastosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly gastoService = inject(GastoService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly reporteService = inject(ReporteService);
  private readonly perfilService = inject(PerfilService);
  private readonly currencyService = inject(CurrencyService);

  // Moneda
  cs = 'S/';
  currencyCode = 'PEN';
  currencyLocale = 'es-PE';

  // Estado
  gastos: Gasto[] = [];
  categorias: CategoriaGasto[] = [];
  resumen: ResumenGastos | null = null;
  isLoading = false;
  isSaving = false;
  showDialog = false;
  isEditing = false;
  selectedGastoId: number | null = null;
  showExportDialog = false;
  exportFechaDesde: Date = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  exportFechaHasta: Date = new Date();

  // Filtros
  searchTerm = '';
  selectedCategoriaId: number | null = null;

  // Paginación (en el servidor)
  pagina = 1;
  readonly tamano = 10;
  total = 0;
  isLoadingLista = false;
  private readonly busqueda$ = new Subject<string>();

  today = new Date(); // Se ajustará en el constructor o ngOnInit

  // Formulario
  gastoForm: FormGroup = this.fb.group({
    descripcion: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200)]],
    monto: [null, [Validators.required, Validators.min(0.01)]],
    categoriaId: [null],
    categoriaNombre: [''],
    fechaGasto: [new Date()],
    notas: ['']
  });

  ngOnInit(): void {
    // Ajustar today al final del día para permitir seleccionar cualquier hora de hoy
    this.today.setHours(23, 59, 59, 999);

    this.perfilService.getPerfil().subscribe(perfil => {
      const config = this.currencyService.getConfig(perfil.codigoPais);
      this.cs = config.symbol;
      this.currencyCode = config.code;
      this.currencyLocale = config.locale;
    });

    this.busqueda$.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      this.pagina = 1;
      this.cargarLista();
    });

    this.cargarDatos();
  }

  /** Recarga tarjetas de resumen, categorías y la página actual de la lista. */
  cargarDatos(): void {
    this.isLoading = true;
    Promise.all([
      this.gastoService.getCategorias().toPromise(),
      this.gastoService.getResumen().toPromise()
    ]).then(([categorias, resumen]) => {
      this.categorias = categorias || [];
      this.resumen = resumen || null;
      this.isLoading = false;
    }).catch(() => {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los datos'
      });
      this.isLoading = false;
    });
    this.cargarLista();
  }

  cargarLista(): void {
    this.isLoadingLista = true;
    this.gastoService.getGastosPaginado(this.pagina, this.tamano, this.searchTerm, this.selectedCategoriaId).subscribe({
      next: (res) => {
        // Si se borró el último elemento de la última página, ir a la anterior.
        if (res.items.length === 0 && res.total > 0 && this.pagina > 1) {
          this.pagina = Math.ceil(res.total / this.tamano);
          this.cargarLista();
          return;
        }
        this.gastos = res.items;
        this.total = res.total;
        this.isLoadingLista = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los gastos'
        });
        this.isLoadingLista = false;
      }
    });
  }

  onPageChange(event: PaginatorState): void {
    this.pagina = (event.page ?? 0) + 1;
    this.cargarLista();
  }

  onBuscar(termino: string): void {
    this.busqueda$.next(termino.trim());
  }

  onFiltroChange(): void {
    this.pagina = 1;
    this.cargarLista();
  }

  get hayFiltros(): boolean {
    return !!this.searchTerm.trim() || !!this.selectedCategoriaId;
  }

  get desde(): number {
    return this.total === 0 ? 0 : (this.pagina - 1) * this.tamano + 1;
  }

  get hasta(): number {
    return Math.min(this.pagina * this.tamano, this.total);
  }

  abrirDialogoNuevo(): void {
    this.isEditing = false;
    this.selectedGastoId = null;
    this.gastoForm.reset({
      descripcion: '',
      monto: null,
      categoriaId: null,
      categoriaNombre: '',
      fechaGasto: new Date(),
      notas: ''
    });
    this.showDialog = true;
  }

  abrirDialogoEditar(gasto: Gasto): void {
    this.isEditing = true;
    this.selectedGastoId = gasto.gastoRealId;
    // Asegurar que la fecha sea un objeto Date válido
    let fecha = new Date();
    if (gasto.fechaGasto) {
      // Intentar parsear la fecha directamente
      const parsedDate = new Date(gasto.fechaGasto);
      if (!isNaN(parsedDate.getTime())) {
        fecha = parsedDate;
      }
    }

    this.gastoForm.patchValue({
      descripcion: gasto.descripcion,
      monto: gasto.monto,
      categoriaId: gasto.categoriaId,
      categoriaNombre: '',
      fechaGasto: fecha,
      notas: gasto.notas || ''
    });
    this.showDialog = true;
  }

  guardarGasto(): void {
    if (this.gastoForm.invalid) {
      this.gastoForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const formValue = this.gastoForm.value;

    if (this.isEditing && this.selectedGastoId) {
      // Actualizar
      this.gastoService.actualizar(this.selectedGastoId, {
        descripcion: formValue.descripcion,
        monto: formValue.monto,
        categoriaId: formValue.categoriaId,
        fechaGasto: formValue.fechaGasto?.toISOString(),
        notas: formValue.notas || undefined
      }).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: 'Gasto actualizado correctamente'
          });
          this.showDialog = false;
          this.isSaving = false;
          this.cargarDatos();
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error?.message || 'No se pudo actualizar el gasto'
          });
          this.isSaving = false;
        }
      });
    } else {
      // Crear
      this.gastoService.crear({
        descripcion: formValue.descripcion,
        monto: formValue.monto,
        categoriaId: formValue.categoriaId || undefined,
        categoriaNombre: formValue.categoriaNombre || undefined,
        fechaGasto: formValue.fechaGasto?.toISOString(),
        notas: formValue.notas || undefined
      }).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Creado',
            detail: 'Gasto registrado correctamente'
          });
          this.showDialog = false;
          this.isSaving = false;
          this.cargarDatos();
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error?.message || 'No se pudo registrar el gasto'
          });
          this.isSaving = false;
        }
      });
    }
  }

  confirmarEliminar(gasto: Gasto): void {
    this.confirmationService.confirm({
      message: `¿Estás seguro de eliminar "${gasto.descripcion}"?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.eliminarGasto(gasto)
    });
  }

  eliminarGasto(gasto: Gasto): void {
    this.gastoService.eliminar(gasto.gastoRealId).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Eliminado',
          detail: 'Gasto eliminado correctamente'
        });
        this.cargarDatos();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message || 'No se pudo eliminar el gasto'
        });
      }
    });
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  limpiarFiltros(): void {
    this.searchTerm = '';
    this.selectedCategoriaId = null;
    this.busqueda$.next('');
    this.pagina = 1;
    this.cargarLista();
  }

  abrirExportDialog(): void {
    this.exportFechaDesde = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    this.exportFechaHasta = new Date();
    this.showExportDialog = true;
  }

  exportarExcel(): void {
    const desde = this.exportFechaDesde.toISOString().split('T')[0];
    const hasta = this.exportFechaHasta.toISOString().split('T')[0];
    this.reporteService.exportarGastosRango(desde, hasta);
    this.showExportDialog = false;
  }
}
