import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { PerfilService } from '../../../services/perfil.service';
import { AuthService } from '../../../services/auth.service';
import { PreferenciaNotificacionService } from '../../../services/preferencia-notificacion.service';
import { EmailIntegrationService } from '../../../services/email-integration.service';
import { environment } from '../../../../environments/environment';
import { MiembroFamiliarService } from '../../../services/miembro-familiar.service';
import { SuscripcionService } from '../../../services/suscripcion.service';
import { CurrencyService } from '../../../services/currency.service';
import { Perfil } from '../../../models/perfil.model';
import { PreferenciaNotificacion } from '../../../models/preferencia-notificacion.model';
import { EmailVinculadoInfo, ProveedorEmail, getProveedorNombre } from '../../../models/email-integration.model';
import { MiembroFamiliar } from '../../../models/miembro-familiar.model';

interface NotificationItem {
  key: string;
  label: string;
  description: string;
  field: keyof PreferenciaNotificacion;
  enabled: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    ToggleSwitchModule,
    ToastModule,
    TagModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './settings.component.html'
})
export class SettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly perfilService = inject(PerfilService);
  private readonly authService = inject(AuthService);
  private readonly preferenciaService = inject(PreferenciaNotificacionService);
  private readonly emailIntegrationService = inject(EmailIntegrationService);
  private readonly miembroFamiliarService = inject(MiembroFamiliarService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly suscripcionService = inject(SuscripcionService);
  private readonly currencyService = inject(CurrencyService);
  isCheckingOut = false;
  isCancelling = false;

  perfilForm: FormGroup = this.fb.group({
    nombreUsuario: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]]
  });

  isLoading = true;
  isSaving = false;
  isLoadingNotifications = true;
  isSavingNotifications = false;
  perfil: Perfil | null = null;

  // Email Integration
  isLoadingEmailIntegration = true;
  isConnectingOutlook = false;
  isConnectingGmail = false;
  isDisconnectingOutlook = false;
  isDisconnectingGmail = false;
  outlookAccount: EmailVinculadoInfo | null = null;
  gmailAccount: EmailVinculadoInfo | null = null;

  // Miembros Familiares
  miembrosFamiliares: MiembroFamiliar[] = [];
  isLoadingMiembros = false;
  isAddingMiembro = false;
  showAddMiembroForm = false;
  nuevoMiembroNombre = '';
  nuevoMiembroNumero = '';
  nuevoMiembroCodigoPais = '';

  get maxMiembros(): number {
    if (this.isMax) return 5;
    if (this.isPremium) return 2;
    return 0;
  }

  readonly integracionEmail = environment.features.integracionEmail;

  notifications: NotificationItem[] = [
    {
      key: 'whatsapp',
      label: 'Alerta de consumos detectado en correo',
      description: 'Recibe alertas de consumos detectados en tu correo a través de WhatsApp',
      field: 'alertasConsumo',
      enabled: true
    },
    {
      key: 'reminders',
      label: 'Recordatorios de pago',
      description: 'Recibe recordatorios de pagos por whatsapp',
      field: 'recordatoriosPago',
      enabled: true
    },
    {
      key: 'newsletter',
      label: 'Boletín semanal',
      description: 'Recibe un correo semanal con consejos prácticos para mejorar tus finanzas.',
      field: 'boletinSemanal',
      enabled: true
    },
    {
      key: 'offers',
      label: 'Ofertas y descuentos',
      description: 'Entérate de promociones exclusivas y descuentos de nuestros aliados por whatsapp y correo.',
      field: 'ofertasDescuentos',
      enabled: true
    }
  ];

  ngOnInit(): void {
    this.loadPerfil();
    this.loadNotificationPreferences();
    if (this.integracionEmail) {
      this.loadEmailIntegrationStatus();
    }
    this.loadMiembrosFamiliares();
  }

  private loadPerfil(): void {
    this.isLoading = true;
    this.perfilService.getPerfil().subscribe({
      next: (perfil) => {
        this.perfil = perfil;
        this.perfilForm.patchValue({
          nombreUsuario: perfil.nombreUsuario
        });
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading profile:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el perfil'
        });
        this.isLoading = false;
      }
    });
  }

  private loadNotificationPreferences(): void {
    this.isLoadingNotifications = true;
    this.preferenciaService.getPreferencias().subscribe({
      next: (preferencias) => {
        this.notifications = this.notifications.map(n => ({
          ...n,
          enabled: (!this.isPremium && this.isLockedNotification(n.key))
            ? true
            : preferencias[n.field] as boolean
        }));
        this.isLoadingNotifications = false;
      },
      error: (error) => {
        console.error('Error loading notification preferences:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar las preferencias de notificación'
        });
        this.isLoadingNotifications = false;
      }
    });
  }

  guardarPerfil(): void {
    if (this.perfilForm.invalid) {
      this.perfilForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const request = this.perfilForm.value;

    this.perfilService.updatePerfil(request).subscribe({
      next: (perfil) => {
        this.perfil = perfil;
        this.authService.updateUserName(perfil.nombreUsuario);
        this.messageService.add({
          severity: 'success',
          summary: 'Guardado',
          detail: 'Perfil actualizado correctamente'
        });
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Error updating profile:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'No se pudo actualizar el perfil'
        });
        this.isSaving = false;
      }
    });
  }

  onNotificationChange(): void {
    this.guardarNotificaciones();
  }

  private guardarNotificaciones(): void {
    this.isSavingNotifications = true;

    const request = {
      alertasConsumo: this.getNotificationValue('alertasConsumo'),
      recordatoriosPago: this.getNotificationValue('recordatoriosPago'),
      boletinSemanal: this.getNotificationValue('boletinSemanal'),
      ofertasDescuentos: this.getNotificationValue('ofertasDescuentos')
    };

    this.preferenciaService.updatePreferencias(request).subscribe({
      next: () => {
        this.isSavingNotifications = false;
      },
      error: (error) => {
        console.error('Error saving notification preferences:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron guardar las preferencias'
        });
        this.isSavingNotifications = false;
        // Reload to restore previous state
        this.loadNotificationPreferences();
      }
    });
  }

  private getNotificationValue(field: string): boolean {
    const notification = this.notifications.find(n => n.field === field);
    return notification?.enabled ?? false;
  }

  getUserInitial(): string {
    return this.perfil?.nombreUsuario?.charAt(0).toUpperCase() || '?';
  }

  // ==================== Email Integration ====================

  private loadEmailIntegrationStatus(): void {
    this.isLoadingEmailIntegration = true;
    this.emailIntegrationService.getStatus().subscribe({
      next: (response) => {
        const cuentas = response.cuentas ?? [];
        this.outlookAccount = cuentas.find(c => c.proveedor === ProveedorEmail.Outlook) ?? null;
        this.gmailAccount = cuentas.find(c => c.proveedor === ProveedorEmail.Gmail) ?? null;
        this.isLoadingEmailIntegration = false;
      },
      error: (error) => {
        console.error('Error loading email integration status:', error);
        this.outlookAccount = null;
        this.gmailAccount = null;
        this.isLoadingEmailIntegration = false;
      }
    });
  }

  connectOutlook(): void {
    this.isConnectingOutlook = true;
    this.emailIntegrationService.connect().subscribe({
      next: (response) => {
        window.location.href = response.authorizationUrl;
      },
      error: (error) => {
        console.error('Error connecting Outlook:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'No se pudo iniciar la vinculación con Outlook'
        });
        this.isConnectingOutlook = false;
      }
    });
  }

  connectGmail(): void {
    this.isConnectingGmail = true;
    this.emailIntegrationService.connectGmail().subscribe({
      next: (response) => {
        window.location.href = response.authorizationUrl;
      },
      error: (error) => {
        console.error('Error connecting Gmail:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'No se pudo iniciar la vinculación con Gmail'
        });
        this.isConnectingGmail = false;
      }
    });
  }

  disconnectProvider(proveedor: ProveedorEmail): void {
    const providerName = proveedor === ProveedorEmail.Gmail ? 'Gmail' : 'Microsoft Outlook';

    this.confirmationService.confirm({
      message: `¿Estás seguro de que deseas desvincular tu cuenta de ${providerName}? Ya no recibirás notificaciones de consumos detectados de esta cuenta.`,
      header: 'Confirmar desvinculación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, desvincular',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.performDisconnect(proveedor)
    });
  }

  private performDisconnect(proveedor: ProveedorEmail): void {
    const isGmail = proveedor === ProveedorEmail.Gmail;

    if (isGmail) {
      this.isDisconnectingGmail = true;
    } else {
      this.isDisconnectingOutlook = true;
    }

    this.emailIntegrationService.disconnect(proveedor).subscribe({
      next: () => {
        if (isGmail) {
          this.gmailAccount = null;
          this.isDisconnectingGmail = false;
        } else {
          this.outlookAccount = null;
          this.isDisconnectingOutlook = false;
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Desvinculado',
          detail: `Tu cuenta de ${isGmail ? 'Gmail' : 'Outlook'} ha sido desvinculada exitosamente`,
          life: 5000
        });
        setTimeout(() => {
          this.messageService.add({
            severity: 'info',
            summary: 'Tip',
            detail: isGmail
              ? 'Para revocar permisos completamente, visita myaccount.google.com/permissions'
              : 'Para revocar permisos completamente, visita account.live.com/consent/Manage',
            life: 8000
          });
        }, 1000);
      },
      error: (error) => {
        console.error('Error disconnecting:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'No se pudo desvincular la cuenta de correo'
        });
        if (isGmail) {
          this.isDisconnectingGmail = false;
        } else {
          this.isDisconnectingOutlook = false;
        }
      }
    });
  }

  get isPremium(): boolean {
    const plan = this.perfil?.planNombre?.toLowerCase();
    return plan === 'premium' || plan === 'max';
  }

  get isMax(): boolean {
    return this.perfil?.planNombre?.toLowerCase() === 'max';
  }

  cancelarSuscripcion(): void {
    this.confirmationService.confirm({
      message: 'Tu suscripción se cancelará al final del periodo actual. Seguirás teniendo acceso hasta esa fecha. ¿Deseas continuar?',
      header: 'Cancelar suscripción',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, cancelar',
      rejectLabel: 'No, mantener',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.isCancelling = true;
        this.suscripcionService.cancelar(false).subscribe({
          next: () => {
            this.isCancelling = false;
            this.messageService.add({
              severity: 'info',
              summary: 'Suscripción cancelada',
              detail: 'Tu plan se mantendrá activo hasta el final del periodo actual.'
            });
            this.loadPerfil();
          },
          error: () => {
            this.isCancelling = false;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudo cancelar la suscripción. Intenta de nuevo.'
            });
          }
        });
      }
    });
  }

  obtenerPremium(): void {
    this.isCheckingOut = true;
    this.suscripcionService.crearCheckout(2).subscribe({
      next: (res) => window.location.href = res.url,
      error: () => this.isCheckingOut = false,
    });
  }

  isLockedNotification(key: string): boolean {
    return key === 'newsletter' || key === 'offers';
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  formatCurrency(amount: number | null): string {
    const config = this.currencyService.getConfig(this.perfil?.codigoPais);
    if (amount === null || amount === undefined) return `${config.symbol} 0.00`;
    return `${config.symbol} ${amount.toFixed(2)}`;
  }

  // ==================== Miembros Familiares ====================

  private loadMiembrosFamiliares(): void {
    this.isLoadingMiembros = true;
    this.miembroFamiliarService.getMiembros().subscribe({
      next: (miembros) => {
        this.miembrosFamiliares = miembros;
        this.isLoadingMiembros = false;
      },
      error: () => {
        this.miembrosFamiliares = [];
        this.isLoadingMiembros = false;
      }
    });
  }

  toggleAddMiembroForm(): void {
    this.showAddMiembroForm = !this.showAddMiembroForm;
    if (this.showAddMiembroForm) {
      // Default: código de país del dueño (editable si el miembro es de otro país).
      this.nuevoMiembroCodigoPais = (this.perfil?.codigoPais || '51').replace(/\D/g, '') || '51';
    } else {
      this.nuevoMiembroNombre = '';
      this.nuevoMiembroNumero = '';
      this.nuevoMiembroCodigoPais = '';
    }
  }

  agregarMiembro(): void {
    if (!this.nuevoMiembroNombre.trim() || !this.nuevoMiembroNumero.trim() || !this.nuevoMiembroCodigoPais.trim()) return;

    // Armar el número en el formato de WhatsApp: código de país + número local
    // (solo dígitos). El código lo elige el usuario, no se asume.
    const cc = this.nuevoMiembroCodigoPais.replace(/\D/g, '');
    const local = this.nuevoMiembroNumero.replace(/\D/g, '');
    const numeroWhatsApp = cc && local.startsWith(cc) ? local : cc + local;

    this.isAddingMiembro = true;
    this.miembroFamiliarService.crear({
      nombre: this.nuevoMiembroNombre.trim(),
      numeroWhatsApp
    }).subscribe({
      next: (miembro) => {
        this.miembrosFamiliares = [...this.miembrosFamiliares, miembro];
        this.showAddMiembroForm = false;
        this.nuevoMiembroNombre = '';
        this.nuevoMiembroNumero = '';
        this.isAddingMiembro = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Agregado',
          detail: 'Miembro familiar agregado correctamente'
        });
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'No se pudo agregar el miembro familiar'
        });
        this.isAddingMiembro = false;
      }
    });
  }

  eliminarMiembro(miembro: MiembroFamiliar): void {
    this.confirmationService.confirm({
      message: `¿Estás seguro de que deseas eliminar a ${miembro.nombre}? Ya no podrá acceder a tu información financiera por WhatsApp.`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.miembroFamiliarService.eliminar(miembro.miembroFamiliarId).subscribe({
          next: () => {
            this.miembrosFamiliares = this.miembrosFamiliares.filter(
              m => m.miembroFamiliarId !== miembro.miembroFamiliarId
            );
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'Miembro familiar eliminado correctamente'
            });
          },
          error: (error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: error.error?.message || 'No se pudo eliminar el miembro familiar'
            });
          }
        });
      }
    });
  }
}
