import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe, AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../../../services/auth.service';
import { Transaction, TransactionType, ExpenseDistribution, BalanceSummary } from '../../../models/transaction.model';
import { ResumenMetaAhorro } from '../../../models/meta-ahorro.model';
import { Perfil } from '../../../models/perfil.model';
import { TransactionService } from '../../../services/transaction.service';
import { MetaAhorroService } from '../../../services/meta-ahorro.service';
import { PerfilService } from '../../../services/perfil.service';
import { SuscripcionService } from '../../../services/suscripcion.service';
import { CurrencyService } from '../../../services/currency.service';
import { DeudaService } from '../../../services/deuda.service';
import { Deuda } from '../../../models/deuda.model';
import { ExpenseDonutChartComponent } from './components/expense-donut-chart/expense-donut-chart.component';
import { IncomeExpenseTrendComponent } from './components/income-expense-trend/income-expense-trend.component';

interface PeriodOption {
  label: string;
  value: number;
}

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe, FormsModule, ExpenseDonutChartComponent, IncomeExpenseTrendComponent, AsyncPipe],
  templateUrl: './home.component.html'
})
export class DashboardHomeComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private metaAhorroService = inject(MetaAhorroService);
  private perfilService = inject(PerfilService);
  private suscripcionService = inject(SuscripcionService);
  private currencyService = inject(CurrencyService);
  private deudaService = inject(DeudaService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);

  perfil: Perfil | null = null;
  isCheckingOut = false;
  cs = 'S/';

  userName$: Observable<string> = this.authService.currentUserData.pipe(
    map(user => user ? user.nombreUsuario : 'Invitado')
  );
  recentTransactions: Transaction[] = [];
  expenseDistribution: ExpenseDistribution[] = [];
  balanceSummary: BalanceSummary | null = null;
  savingGoals: ResumenMetaAhorro[] = [];
  deudas: Deuda[] = [];
  isLoadingTransactions = false;
  isLoadingDistribution = false;
  isLoadingBalance = false;
  isLoadingSavingGoals = false;
  selectedPeriod = 1;
  mesActual = new Date().toLocaleDateString('es', { month: 'long', year: 'numeric' });

  periodOptions: PeriodOption[] = [
    { label: 'Este mes', value: 1 },
    { label: 'Últimos 2 meses', value: 2 },
    { label: 'Últimos 3 meses', value: 3 }
  ];

  ngOnInit(): void {
    // Confirmar suscripción de MercadoPago si viene del checkout
    this.route.queryParams.subscribe(params => {
      const preapprovalId = params['preapproval_id'];
      if (preapprovalId) {
        this.suscripcionService.confirmar(preapprovalId).subscribe({
          next: () => this.loadPerfil(),
          error: (err) => console.error('Error confirmando suscripción:', err)
        });
      }
    });

    this.loadPerfil();
    this.loadBalanceSummary();
    this.loadRecentTransactions();
    this.loadExpenseDistribution();
    this.loadSavingGoals();
    this.deudaService.listar().subscribe({ next: d => this.deudas = d, error: () => this.deudas = [] });
  }

  get totalDeudas(): number {
    return this.deudas.reduce((t, d) => t + Math.max(d.saldo, 0), 0);
  }

  /** Deuda con saldo cuyo pago es el más cercano. */
  get proximaDeuda(): Deuda | null {
    return this.deudas.filter(d => d.proximoPago && d.saldo > 0)
      .sort((a, b) => a.proximoPago!.localeCompare(b.proximoPago!))[0] ?? null;
  }

  fechaPago(fecha: string): string {
    return new Date(fecha.substring(0, 10) + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' });
  }

  obtenerPremium(): void {
    this.isCheckingOut = true;
    this.suscripcionService.crearCheckout(2).subscribe({
      next: (res) => window.location.href = res.url,
      error: () => this.isCheckingOut = false,
    });
  }

  private loadPerfil(): void {
    this.perfilService.getPerfil().subscribe({
      next: (perfil) => {
        this.perfil = perfil;
        this.cs = this.currencyService.getConfig(perfil.codigoPais).symbol;
      },
    });
  }

  isIncome(transaction: Transaction): boolean {
    return transaction.tipo === TransactionType.Ingreso;
  }

  onPeriodChange(): void {
    this.loadExpenseDistribution();
  }


  private loadRecentTransactions(): void {
    this.isLoadingTransactions = true;
    this.transactionService.getRecentTransactions(5).subscribe({
      next: (transactions) => {
        this.recentTransactions = transactions;
        this.isLoadingTransactions = false;
      },
      error: () => {
        this.isLoadingTransactions = false;
      }
    });
  }

  private loadExpenseDistribution(): void {
    this.isLoadingDistribution = true;
    this.transactionService.getExpenseDistribution(this.selectedPeriod).subscribe({
      next: (distribution) => {
        this.expenseDistribution = distribution;
        this.isLoadingDistribution = false;
      },
      error: () => {
        this.isLoadingDistribution = false;
      }
    });
  }

  private loadBalanceSummary(): void {
    this.isLoadingBalance = true;
    this.transactionService.getBalanceSummary().subscribe({
      next: (summary) => {
        this.balanceSummary = summary;
        this.isLoadingBalance = false;
      },
      error: () => {
        this.isLoadingBalance = false;
      }
    });
  }

  private loadSavingGoals(): void {
    this.isLoadingSavingGoals = true;
    this.metaAhorroService.getResumen(5).subscribe({
      next: (goals) => {
        this.savingGoals = goals;
        this.isLoadingSavingGoals = false;
      },
      error: () => {
        this.isLoadingSavingGoals = false;
      }
    });
  }
}
