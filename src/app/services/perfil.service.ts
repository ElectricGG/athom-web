import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Perfil, ActualizarPerfilRequest } from '../models/perfil.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/Perfil`;

  /** Estado reactivo del perfil, compartido entre componentes (layout, home, etc.). */
  readonly perfil = signal<Perfil | null>(null);

  getPerfil(): Observable<Perfil> {
    return this.http.get<Perfil>(this.apiUrl).pipe(
      tap(perfil => this.perfil.set(perfil))
    );
  }

  /** Re-consulta el perfil y refresca el estado compartido (ej: al volver del checkout). */
  refreshPerfil(): void {
    this.getPerfil().subscribe();
  }

  updatePerfil(request: ActualizarPerfilRequest): Observable<Perfil> {
    return this.http.put<Perfil>(this.apiUrl, request).pipe(
      tap(perfil => this.perfil.set(perfil))
    );
  }
}
