import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

export interface DashboardData {
  fechaInicio: string;
  fechaFin: string;
  ingresosVentas: number;
  ingresosAlquileres: number;
  ingresosTotales: number;
  costosDirectos: number;
  gastosOperativos: number;
  utilidadNeta: number;
  recaudacionEfectiva: number;
  cuentasPorCobrar: number;
  cantidadVentasEmitidas: number;
  ordenesActivas: number;
  alquileresActivos: number;
  productosBajoStock: number;
}

export interface Cliente {
  idCliente?: number;
  tipoPersona: "NATURAL" | "JURIDICA";
  tipoDocumento: "DNI" | "RUC" | "CE";
  numeroDocumento: string;
  razonSocialNombre: string;
  direccion?: string;
  telefono?: string;
  correo?: string;
  personaContacto?: string;
  estado?: boolean;
}

export interface Servicio {
  idServicio?: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  costoBase: number;
  tarifaComercial: number;
  estado?: boolean;
}

export interface Producto {
  idProducto?: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  unidadMedida: string;
  costoCompra: number;
  precioVenta: number;
  stockActual: number;
  stockMinimo: number;
  estado?: boolean;
}

export interface MovimientoInventario {
  idMovimiento: number;
  tipoMovimiento:
    | "INGRESO_COMPRA"
    | "SALIDA_VENTA"
    | "AJUSTE_MANUAL"
    | "REVERSION_ANULACION";
  cantidad: number;
  stockAnterior: number;
  stockNuevo: number;
  referenciaDocumento?: string;
  observacion?: string;
  fechaMovimiento: string;
}

export interface Equipo {
  idEquipo?: number;
  codigoInventario: string;
  nombre: string;
  marcaModelo?: string;
  numeroSerie?: string;
  costoOperativoBase: number;
  tarifaAlquilerDia: number;
  estadoOperativo: "DISPONIBLE" | "ALQUILADO" | "MANTENIMIENTO" | "DANADO";
  estado?: boolean;
}

@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);
  readonly baseUrl = "https://mgi-b.onrender.com/api";

  // Dashboard
  obtenerDashboard(inicio?: string, fin?: string): Observable<DashboardData> {
    let params = new HttpParams();
    if (inicio) params = params.set("inicio", inicio);
    if (fin) params = params.set("fin", fin);
    return this.http.get<DashboardData>(`${this.baseUrl}/reportes/dashboard`, {
      params,
    });
  }

  // Clientes
  listarClientes(buscar?: string): Observable<Cliente[]> {
    let params = new HttpParams();
    if (buscar && buscar.trim()) params = params.set("buscar", buscar.trim());
    return this.http.get<Cliente[]>(`${this.baseUrl}/clientes`, { params });
  }

  crearCliente(data: Cliente): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.baseUrl}/clientes`, data);
  }

  actualizarCliente(id: number, data: Cliente): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.baseUrl}/clientes/${id}`, data);
  }

  cambiarEstadoCliente(id: number, estado: boolean): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.baseUrl}/clientes/${id}/estado`, {
      estado,
    });
  }

  enviarCodigoRegistroCliente(data: any) {
    return this.http.post<any>(
      `${this.baseUrl}/auth/enviar-codigo-registro`,
      data,
    );
  }

  // Servicios
  listarServicios(soloActivos = false): Observable<Servicio[]> {
    const params = new HttpParams().set("soloActivos", soloActivos);
    return this.http.get<Servicio[]>(`${this.baseUrl}/servicios`, { params });
  }

  crearServicio(data: Servicio): Observable<Servicio> {
    return this.http.post<Servicio>(`${this.baseUrl}/servicios`, data);
  }

  actualizarServicio(id: number, data: Servicio): Observable<Servicio> {
    return this.http.put<Servicio>(`${this.baseUrl}/servicios/${id}`, data);
  }

  cambiarEstadoServicio(id: number, estado: boolean): Observable<Servicio> {
    return this.http.put<Servicio>(`${this.baseUrl}/servicios/${id}/estado`, {
      estado,
    });
  }

  // Productos y Kardex
  listarProductos(soloActivos = false): Observable<Producto[]> {
    const params = new HttpParams().set("soloActivos", soloActivos);
    return this.http.get<Producto[]>(`${this.baseUrl}/productos`, { params });
  }

  crearProducto(data: Producto): Observable<Producto> {
    return this.http.post<Producto>(`${this.baseUrl}/productos`, data);
  }

  actualizarProducto(id: number, data: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.baseUrl}/productos/${id}`, data);
  }

  cambiarEstadoProducto(id: number, estado: boolean): Observable<Producto> {
    return this.http.put<Producto>(`${this.baseUrl}/productos/${id}/estado`, {
      estado,
    });
  }

  registrarMovimientoProducto(
    id: number,
    payload: {
      tipoMovimiento: "INGRESO_COMPRA" | "AJUSTE_MANUAL";
      cantidad: number;
      referenciaDocumento?: string;
      observacion?: string;
    },
  ): Observable<MovimientoInventario> {
    return this.http.post<MovimientoInventario>(
      `${this.baseUrl}/productos/${id}/movimiento`,
      payload,
    );
  }

  historialMovimientosProducto(id: number): Observable<MovimientoInventario[]> {
    return this.http.get<MovimientoInventario[]>(
      `${this.baseUrl}/productos/${id}/movimientos`,
    );
  }

  // Equipos
  listarEquipos(soloDisponibles = false): Observable<Equipo[]> {
    const params = new HttpParams().set("soloDisponibles", soloDisponibles);
    return this.http.get<Equipo[]>(`${this.baseUrl}/equipos`, { params });
  }

  crearEquipo(data: Equipo): Observable<Equipo> {
    return this.http.post<Equipo>(`${this.baseUrl}/equipos`, data);
  }

  actualizarEquipo(id: number, data: Equipo): Observable<Equipo> {
    return this.http.put<Equipo>(`${this.baseUrl}/equipos/${id}`, data);
  }

  cambiarEstadoOperativoEquipo(
    id: number,
    estadoOperativo: Equipo["estadoOperativo"],
  ): Observable<Equipo> {
    return this.http.put<Equipo>(
      `${this.baseUrl}/equipos/${id}/estado-operativo`,
      { estadoOperativo },
    );
  }

  cambiarEstadoEquipo(id: number, estado: boolean): Observable<Equipo> {
    return this.http.put<Equipo>(`${this.baseUrl}/equipos/${id}/estado`, {
      estado,
    });
  }

  // Empleados
  listarEmpleados(): Observable<Empleado[]> {
    return this.http.get<Empleado[]>(`${this.baseUrl}/empleados`);
  }

  // Solicitudes
  listarSolicitudes(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(`${this.baseUrl}/solicitudes`);
  }

  crearSolicitud(payload: {
    idCliente: number;
    idServicioPrincipal?: number | null;
    tipoSolicitud: Solicitud["tipoSolicitud"];
    descripcionRequerimiento: string;
  }): Observable<Solicitud> {
    return this.http.post<Solicitud>(`${this.baseUrl}/solicitudes`, payload);
  }

  cambiarEstadoSolicitud(
    id: number,
    estado: Solicitud["estado"],
  ): Observable<Solicitud> {
    return this.http.put<Solicitud>(
      `${this.baseUrl}/solicitudes/${id}/estado`,
      { estado },
    );
  }

  // Cotizaciones
  listarCotizaciones(): Observable<Cotizacion[]> {
    return this.http.get<Cotizacion[]>(`${this.baseUrl}/cotizaciones`);
  }

  crearCotizacion(payload: {
    idCliente: number;
    idSolicitud?: number | null;
    fechaVencimiento: string;
    condicionesComerciales: string;
    items: DetalleCotizacionItem[];
  }): Observable<Cotizacion> {
    return this.http.post<Cotizacion>(`${this.baseUrl}/cotizaciones`, payload);
  }

  marcarCotizacionEnviada(id: number): Observable<Cotizacion> {
    return this.http.put<Cotizacion>(
      `${this.baseUrl}/cotizaciones/${id}/enviar`,
      {},
    );
  }

  cambiarEstadoCotizacion(
    id: number,
    estado: Cotizacion["estado"],
  ): Observable<Cotizacion> {
    return this.http.put<Cotizacion>(
      `${this.baseUrl}/cotizaciones/${id}/estado`,
      { estado },
    );
  }

  // Órdenes de Servicio
  listarOrdenesServicio(): Observable<OrdenServicio[]> {
    return this.http.get<OrdenServicio[]>(`${this.baseUrl}/ordenes-servicio`);
  }

  crearOrdenServicio(payload: {
    idCotizacion?: number | null;
    idCliente: number;
    idServicio: number;
    idTecnicoAsignado: number;
    alcanceTecnico: string;
    fechaProgramadaInicio: string;
    fechaProgramadaFin: string;
    costoOperativoEstimado?: number | null;
    montoAcordado?: number | null;
  }): Observable<OrdenServicio> {
    return this.http.post<OrdenServicio>(
      `${this.baseUrl}/ordenes-servicio`,
      payload,
    );
  }

  listarSeguimientosOrden(idOrden: number): Observable<SeguimientoOrden[]> {
    return this.http.get<SeguimientoOrden[]>(
      `${this.baseUrl}/ordenes-servicio/${idOrden}/seguimientos`,
    );
  }

  registrarSeguimientoOrden(
    idOrden: number,
    payload: {
      estadoRegistrado: SeguimientoOrden["estadoRegistrado"];
      porcentajeAvance: number;
      informeTecnico: string;
      observacionCliente?: string;
      esSubsanacion?: boolean;
      costoOperativoReal?: number | null;
    },
  ): Observable<SeguimientoOrden> {
    return this.http.post<SeguimientoOrden>(
      `${this.baseUrl}/ordenes-servicio/${idOrden}/seguimiento`,
      payload,
    );
  }

  registrarConformidadOrden(
    idOrden: number,
    payload: {
      estadoConformidad: "CONFORME" | "CON_RECLAMO";
      observacionesConformidad: string;
    },
  ): Observable<OrdenServicio> {
    return this.http.put<OrdenServicio>(
      `${this.baseUrl}/ordenes-servicio/${idOrden}/conformidad`,
      payload,
    );
  }

  // Alquileres
  listarAlquileres(): Observable<Alquiler[]> {
    return this.http.get<Alquiler[]>(`${this.baseUrl}/alquileres`);
  }

  crearAlquiler(payload: {
    idCotizacion?: number | null;
    idCliente: number;
    idEquipo?: number | null;
    idServicio?: number | null;
    idTecnicoEntrega: number;
    fechaInicio: string;
    fechaFinProgramada: string;
    costoOperativo?: number | null;
    montoAlquiler?: number | null;
  }): Observable<Alquiler> {
    return this.http.post<Alquiler>(`${this.baseUrl}/alquileres`, payload);
  }

  registrarDevolucionAlquiler(
    idAlquiler: number,
    payload: {
      estadoDevolucion: "SIN_DANOS" | "CON_DANOS";
      penalidadDanos: number;
      costoOperativo?: number | null;
      observacionesInspeccion: string;
    },
  ): Observable<Alquiler> {
    return this.http.put<Alquiler>(
      `${this.baseUrl}/alquileres/${idAlquiler}/devolucion`,
      payload,
    );
  }

  // Ventas
  listarVentas(): Observable<Venta[]> {
    return this.http.get<Venta[]>(`${this.baseUrl}/ventas`);
  }

  crearVenta(payload: {
    idCliente: number;
    idOrdenServicio?: number | null;
    items: DetalleVentaItem[];
  }): Observable<Venta> {
    return this.http.post<Venta>(`${this.baseUrl}/ventas`, payload);
  }

  anularVenta(idVenta: number, motivoAnulacion: string): Observable<Venta> {
    return this.http.put<Venta>(`${this.baseUrl}/ventas/${idVenta}/anular`, {
      motivoAnulacion,
    });
  }

  // Pagos y Comprobantes
  registrarPago(payload: {
    idVenta?: number | null;
    idAlquiler?: number | null;
    tipoPago: Pago["tipoPago"];
    medioPago: Pago["medioPago"];
    numeroOperacion?: string;
    montoPagado: number;
  }): Observable<Pago> {
    return this.http.post<Pago>(`${this.baseUrl}/pagos`, payload);
  }

  listarPagosPorVenta(idVenta: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.baseUrl}/pagos/venta/${idVenta}`);
  }

  listarPagosPorAlquiler(idAlquiler: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(
      `${this.baseUrl}/pagos/alquiler/${idAlquiler}`,
    );
  }

  emitirComprobante(payload: {
    idVenta?: number | null;
    idAlquiler?: number | null;
    tipoComprobante: Comprobante["tipoComprobante"];
  }): Observable<Comprobante> {
    return this.http.post<Comprobante>(`${this.baseUrl}/comprobantes`, payload);
  }

  listarComprobantes(): Observable<Comprobante[]> {
    return this.http.get<Comprobante[]>(`${this.baseUrl}/comprobantes`);
  }

  // Gastos Operativos
  listarGastos(inicio?: string, fin?: string): Observable<GastoOperativo[]> {
    let params = new HttpParams();
    if (inicio) params = params.set("inicio", inicio);
    if (fin) params = params.set("fin", fin);
    return this.http.get<GastoOperativo[]>(`${this.baseUrl}/gastos`, {
      params,
    });
  }

  crearGasto(payload: {
    concepto: string;
    categoria: GastoOperativo["categoria"];
    monto: number;
    fechaGasto: string;
    idOrdenServicio?: number | null;
    idAlquiler?: number | null;
    idEmpleado?: number | null;
    observacion?: string;
  }): Observable<GastoOperativo> {
    return this.http.post<GastoOperativo>(`${this.baseUrl}/gastos`, payload);
  }

  // Usuarios, Roles y Bitácora
  listarRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(`${this.baseUrl}/roles`);
  }

  listarUsuarios(): Observable<UsuarioSistema[]> {
    return this.http.get<UsuarioSistema[]>(`${this.baseUrl}/usuarios`);
  }

  crearUsuario(payload: {
    nombres: string;
    apellidos: string;
    dni: string;
    cargo: string;
    telefono?: string;
    correo: string;
    password: string;
    idRol: number;
  }): Observable<UsuarioSistema> {
    return this.http.post<UsuarioSistema>(`${this.baseUrl}/usuarios`, payload);
  }

  cambiarEstadoUsuario(
    idUsuario: number,
    estado: boolean,
  ): Observable<UsuarioSistema> {
    return this.http.put<UsuarioSistema>(
      `${this.baseUrl}/usuarios/${idUsuario}/estado`,
      { estado },
    );
  }

  listarBitacora(): Observable<BitacoraRegistro[]> {
    return this.http.get<BitacoraRegistro[]>(`${this.baseUrl}/bitacora`);
  }

  // Seguridad: Cambio y recuperación de contraseña
  cambiarPassword(
    passwordActual: string,
    passwordNueva: string,
  ): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.baseUrl}/auth/cambiar-password`,
      {
        passwordActual,
        passwordNueva,
      },
    );
  }

  recuperarPassword(
    correo: string,
  ): Observable<{ mensaje: string; tokenRecuperacion?: string }> {
    return this.http.post<{ mensaje: string; tokenRecuperacion?: string }>(
      `${this.baseUrl}/auth/recuperar-password`,
      { correo },
    );
  }

  restablecerPassword(
    token: string,
    nuevaPassword: string,
  ): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${this.baseUrl}/auth/restablecer-password`,
      {
        token,
        nuevaPassword,
      },
    );
  }

  // Alertas Gerenciales y Operativas
  listarProductosBajoStock(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.baseUrl}/productos/bajo-stock`);
  }

  listarCotizacionesPorVencer(): Observable<Cotizacion[]> {
    return this.http.get<Cotizacion[]>(
      `${this.baseUrl}/cotizaciones/por-vencer`,
    );
  }

  listarOrdenesProximasVencer(): Observable<OrdenServicio[]> {
    return this.http.get<OrdenServicio[]>(
      `${this.baseUrl}/ordenes-servicio/proximas-vencer`,
    );
  }

  // --- PORTAL CLIENTE ---
  registrarClientePublico(data: any) {
    return this.http.post<any>(`${this.baseUrl}/auth/registro-cliente`, data);
  }

  listarServiciosPublico() {
    return this.http.get<any[]>(`${this.baseUrl}/servicios`);
  }

  listarEquiposPublico() {
    return this.http.get<any[]>(`${this.baseUrl}/equipos`);
  }

  listarMisSolicitudes() {
    return this.http.get<any[]>(`${this.baseUrl}/solicitudes/mis-solicitudes`);
  }

  registrarSolicitudCliente(data: {
    idServicioPrincipal: number | null;
    descripcionRequerimiento: string;
  }) {
    return this.http.post<any>(`${this.baseUrl}/solicitudes/cliente`, data);
  }

  listarMisOrdenes() {
    return this.http.get<any[]>(`${this.baseUrl}/ordenes-servicio/mis-ordenes`);
  }

  confirmarConformidadOrden(
    idOrden: number,
    payload: {
      estadoConformidad: "CONFORME" | "CON_RECLAMO";
      observacionesConformidad: string;
    },
  ) {
    return this.http.put<any>(
      `${this.baseUrl}/ordenes-servicio/${idOrden}/conformidad`,
      payload,
    );
  }
}

// === Nuevas interfaces para Operaciones ===

export interface Empleado {
  idEmpleado: number;
  nombres: string;
  apellidos: string;
  dni: string;
  cargo: string;
  estado?: boolean;
}

export interface Solicitud {
  idSolicitud: number;
  codigoSolicitud: string;
  idCliente: number;
  clienteNombre: string;
  clienteDocumento: string;
  idServicioPrincipal?: number;
  servicioNombre?: string;
  tipoSolicitud:
    | "SERVICIO_TECNICO"
    | "ALQUILER_EQUIPO"
    | "VENTA_PRODUCTO"
    | "MIXTA";
  descripcionRequerimiento: string;
  fechaSolicitud: string;
  estado: "PENDIENTE" | "COTIZADA" | "ATENDIDA" | "CANCELADA";
  registradoPor: string;
}

export interface DetalleCotizacionItem {
  idDetalleCotizacion?: number;
  tipoItem: "SERVICIO" | "PRODUCTO" | "ALQUILER";
  idReferencia?: number;
  idServicio?: number;
  idProducto?: number;
  idEquipo?: number;
  descripcionItem: string;
  cantidad: number;
  diasAlquiler: number;
  precioUnitario: number;
  subtotalLinea?: number;
}

export interface Cotizacion {
  idCotizacion: number;
  numeroCotizacion: string;
  idSolicitud?: number;
  codigoSolicitud?: string;
  idCliente: number;
  clienteNombre: string;
  clienteDocumento: string;
  clienteCorreo?: string;
  comercialNombre: string;
  fechaEmision: string;
  fechaVencimiento: string;
  subtotal: number;
  igv: number;
  total: number;
  condicionesComerciales?: string;
  enviadaCorreo: boolean;
  fechaEnvioCorreo?: string;
  estado: "BORRADOR" | "ENVIADA" | "ACEPTADA" | "RECHAZADA" | "VENCIDA";
  detalles: DetalleCotizacionItem[];
}

export interface OrdenServicio {
  idOrdenServicio: number;
  numeroOrden: string;
  idCotizacion?: number;
  numeroCotizacion?: string;
  idCliente: number;
  clienteNombre: string;
  clienteDocumento: string;
  idServicio: number;
  servicioNombre: string;
  idTecnicoAsignado: number;
  tecnicoNombre: string;
  alcanceTecnico?: string;
  fechaProgramadaInicio: string;
  fechaProgramadaFin: string;
  fechaRealInicio?: string;
  fechaRealFin?: string;
  costoOperativoEstimado: number;
  costoOperativoReal: number;
  montoAcordado: number;
  estadoEjecucion:
    | "PROGRAMADA"
    | "EN_PROCESO"
    | "OBSERVADA"
    | "TERMINADA"
    | "CANCELADA";
  estadoConformidad: "PENDIENTE" | "CONFORME" | "CON_RECLAMO";
  observacionesConformidad?: string;
  fechaConformidad?: string;
}

export interface SeguimientoOrden {
  idSeguimiento: number;
  idOrdenServicio: number;
  estadoRegistrado:
    | "PROGRAMADA"
    | "EN_PROCESO"
    | "OBSERVADA"
    | "SUBSANACION"
    | "TERMINADA";
  porcentajeAvance: number;
  informeTecnico: string;
  observacionCliente?: string;
  esSubsanacion: boolean;
  registradoPor: string;
  fechaRegistro: string;
}

export interface Alquiler {
  idAlquiler: number;
  numeroContrato: string;
  idCotizacion?: number;
  numeroCotizacion?: string;
  idCliente: number;
  clienteNombre: string;
  clienteDocumento: string;
  idEquipo?: number;
  equipoCodigo?: string;
  equipoNombre?: string;
  idServicio?: number;
  servicioNombre?: string;
  idTecnicoEntrega: number;
  tecnicoNombre: string;
  fechaInicio: string;
  fechaFinProgramada: string;
  fechaDevolucionReal?: string;
  costoOperativo: number;
  montoAlquiler: number;
  penalidadDanos: number;
  montoTotalAlquiler: number;
  saldoPendiente: number;
  estadoPago: "PENDIENTE" | "PAGO_PARCIAL" | "PAGADO";
  estadoAlquiler: "ACTIVO" | "FINALIZADO" | "LIQUIDADO" | "ANULADO";
  estadoDevolucion: "PENDIENTE" | "SIN_DANOS" | "CON_DANOS";
  observacionesInspeccion?: string;
}

// === Nuevas interfaces para Facturación, Caja y Administración ===

export interface DetalleVentaItem {
  idDetalleVenta?: number;
  tipoItem: "SERVICIO" | "PRODUCTO";
  idReferencia?: number;
  idServicio?: number;
  idProducto?: number;
  descripcionItem: string;
  cantidad: number;
  precioUnitario: number;
  subtotalLinea?: number;
}

export interface Venta {
  idVenta: number;
  numeroVenta: string;
  idCliente: number;
  clienteNombre: string;
  clienteDocumento: string;
  idOrdenServicio?: number;
  numeroOrden?: string;
  fechaVenta: string;
  subtotal: number;
  igv: number;
  total: number;
  saldoPendiente: number;
  estadoPago: "PENDIENTE" | "PAGO_PARCIAL" | "PAGADO";
  estadoVenta: "EMITIDA" | "ANULADA";
  motivoAnulacion?: string;
  detalles?: DetalleVentaItem[];
}

export interface Pago {
  idPago: number;
  idVenta?: number;
  numeroVenta?: string;
  idAlquiler?: number;
  numeroContrato?: string;
  tipoPago: "ADELANTO" | "ABONO_PARCIAL" | "CANCELACION_TOTAL";
  medioPago:
    | "EFECTIVO"
    | "TRANSFERENCIA"
    | "DEPOSITO_BANCARIO"
    | "TARJETA"
    | "BILLETERA_DIGITAL";
  numeroOperacion?: string;
  montoPagado: number;
  fechaPago: string;
  registradoPor?: string;
}

export interface Comprobante {
  idComprobante: number;
  idVenta?: number;
  numeroVenta?: string;
  idAlquiler?: number;
  numeroContrato?: string;
  tipoComprobante: "FACTURA" | "BOLETA" | "COMPROBANTE_INTERNO";
  serieNumero: string;
  clienteNombre: string;
  clienteDocumento: string;
  subtotal: number;
  igv: number;
  total: number;
  fechaEmision: string;
  estado: string;
}

export interface GastoOperativo {
  idGasto: number;
  concepto: string;
  categoria:
    | "VIATICOS"
    | "TRANSPORTE"
    | "MATERIALES_INSUMOS"
    | "CALIBRACION"
    | "OTROS";
  monto: number;
  fechaGasto: string;
  idOrdenServicio?: number;
  numeroOrden?: string;
  idAlquiler?: number;
  numeroContrato?: string;
  idEmpleado?: number;
  empleadoNombre?: string;
  observacion?: string;
}

export interface Rol {
  idRol: number;
  nombreRol?: string;
  nombre?: string;
  descripcion?: string;
}

export interface UsuarioSistema {
  idUsuario: number;
  correo: string;
  estado: boolean;
  requiereCambioPassword?: boolean;
  empleado?: Empleado;
  rol?: Rol;
}

export interface BitacoraRegistro {
  idBitacora: number;
  accion: string;
  tablaAfectada: string;
  idRegistro?: number;
  detalle?: string;
  usuarioNombre?: string;
  fechaHora?: string;
  fechaRegistro?: string;
}
