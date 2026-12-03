export interface Perfil {
  usuarioId: number;
  nombreUsuario: string;
  email: string;
  codigoPais: string;
  telefono: string;
  numeroWhatsApp: string;
  fechaRegistro: string;
  emailVerificado: boolean;
  planNombre: string | null;
  esPlanGratuito: boolean;
  precioMensual: number | null;
  fechaProximoCobro: string | null;
  esTrialActivo: boolean;
  diasRestantesTrial: number;
  /** False cuando la prueba o la suscripción terminó: el bot no responde y la web es de solo lectura. */
  tieneAcceso: boolean;
}

export interface ActualizarPerfilRequest {
  nombreUsuario: string;
}
