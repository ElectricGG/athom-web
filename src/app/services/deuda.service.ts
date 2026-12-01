import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Deuda, DeudaDetalle, GuardarDeudaRequest, ResultadoDeuda } from '../models/deuda.model';

@Injectable({ providedIn: 'root' })
export class DeudaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/Deudas`;

  listar(incluirArchivadas = false): Observable<Deuda[]> {
    return this.http.get<Deuda[]>(this.baseUrl, { params: { incluirArchivadas } });
  }

  obtener(id: number): Observable<DeudaDetalle> {
    return this.http.get<DeudaDetalle>(`${this.baseUrl}/${id}`);
  }

  crear(request: GuardarDeudaRequest): Observable<Deuda> {
    return this.http.post<Deuda>(this.baseUrl, request);
  }

  actualizar(id: number, request: GuardarDeudaRequest): Observable<Deuda> {
    return this.http.put<Deuda>(`${this.baseUrl}/${id}`, request);
  }

  cambiarEstado(id: number, activa: boolean): Observable<Deuda> {
    return this.http.patch<Deuda>(`${this.baseUrl}/${id}/estado`, null, { params: { activa } });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  registrarCompra(id: number, monto: number, descripcion: string | null, nombreCategoria: string | null, fecha: string | null): Observable<ResultadoDeuda> {
    return this.http.post<ResultadoDeuda>(`${this.baseUrl}/${id}/compras`, { monto, descripcion, nombreCategoria, fecha });
  }

  registrarPago(id: number, monto: number, fecha: string | null, descripcion: string | null): Observable<ResultadoDeuda> {
    return this.http.post<ResultadoDeuda>(`${this.baseUrl}/${id}/pagos`, { monto, fecha, descripcion });
  }

  actualizarSaldo(id: number, nuevoSaldo: number, sonIntereses: boolean): Observable<ResultadoDeuda> {
    return this.http.post<ResultadoDeuda>(`${this.baseUrl}/${id}/saldo`, { nuevoSaldo, sonIntereses });
  }

  eliminarMovimiento(movimientoId: number): Observable<Deuda> {
    return this.http.delete<Deuda>(`${this.baseUrl}/movimientos/${movimientoId}`);
  }
}
