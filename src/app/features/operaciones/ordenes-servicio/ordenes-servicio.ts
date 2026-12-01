import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ApiService,
  Cliente,
  Cotizacion,
  Empleado,
  OrdenServicio,
  SeguimientoOrden,
  Servicio,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-ordenes-servicio',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './ordenes-servicio.html',
})
export class OrdenesServicio implements OnInit {
  private api = inject(ApiService);

  ordenes = signal<OrdenServicio[]>([]);
  clientes = signal<Cliente[]>([]);
  servicios = signal<Servicio[]>([]);
  empleados = signal<Empleado[]>([]);
  cotizaciones = signal<Cotizacion[]>([]);

  cargando = signal(false);
  errorMensaje = signal('');

  // Modal Nueva Orden
  modalNuevaAbierto = signal(false);
  form = {
    idCotizacion: null as number | null,
    idCliente: 0,
    idServicio: 0,
    idTecnicoAsignado: 0,
    alcanceTecnico: '',
    fechaProgramadaInicio: this.hoyIso(),
    fechaProgramadaFin: this.hoyIso(),
    costoOperativoEstimado: null as number | null,
    montoAcordado: null as number | null,
  };

  // Modal Seguimiento Técnico
  modalSeguimientoAbierto = signal(false);
  ordenSeleccionada = signal<OrdenServicio | null>(null);
  seguimientos = signal<SeguimientoOrden[]>([]);
  segForm = {
    estadoRegistrado: 'EN_PROCESO' as SeguimientoOrden['estadoRegistrado'],
    porcentajeAvance: 50,
    informeTecnico: '',
    observacionCliente: '',
    costoOperativoReal: null as number | null,
  };

  // Modal Conformidad
  modalConformidadAbierto = signal(false);
  confForm = {
    estadoConformidad: 'CONFORME' as 'CONFORME' | 'CON_RECLAMO',
    observacionesConformidad: '',
  };

  ngOnInit() {
    this.cargar();
    this.api.listarClientes().subscribe((d) => this.clientes.set(d.filter((c) => c.estado)));
    this.api.listarServicios(true).subscribe((d) => this.servicios.set(d));
    this.api.listarEmpleados().subscribe((d) => this.empleados.set(d));
    this.api.listarCotizaciones().subscribe((d) => this.cotizaciones.set(d.filter((c) => c.estado === 'ACEPTADA')));
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarOrdenesServicio().subscribe({
      next: (data) => {
        this.ordenes.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar las órdenes de servicio');
        this.cargando.set(false);
      },
    });
  }

  abrirNueva() {
    const srv = this.servicios()[0];
    this.form = {
      idCotizacion: null,
      idCliente: this.clientes()[0]?.idCliente || 0,
      idServicio: srv?.idServicio || 0,
      idTecnicoAsignado: this.empleados()[0]?.idEmpleado || 0,
      alcanceTecnico: '',
      fechaProgramadaInicio: this.hoyIso(),
      fechaProgramadaFin: this.hoyIso(),
      costoOperativoEstimado: srv?.costoBase ?? null,
      montoAcordado: srv?.tarifaComercial ?? null,
    };
    this.errorMensaje.set('');
    this.modalNuevaAbierto.set(true);
  }

  onCambioServicio() {
    const srv = this.servicios().find((s) => s.idServicio === Number(this.form.idServicio));
    if (srv) {
      this.form.costoOperativoEstimado = srv.costoBase;
      this.form.montoAcordado = srv.tarifaComercial;
    }
  }

  guardarOrden() {
    this.api
      .crearOrdenServicio({
        idCotizacion: this.form.idCotizacion ? Number(this.form.idCotizacion) : null,
        idCliente: Number(this.form.idCliente),
        idServicio: Number(this.form.idServicio),
        idTecnicoAsignado: Number(this.form.idTecnicoAsignado),
        alcanceTecnico: this.form.alcanceTecnico,
        fechaProgramadaInicio: this.form.fechaProgramadaInicio,
        fechaProgramadaFin: this.form.fechaProgramadaFin,
        costoOperativoEstimado: this.form.costoOperativoEstimado,
        montoAcordado: this.form.montoAcordado,
      })
      .subscribe({
        next: () => {
          this.modalNuevaAbierto.set(false);
          this.cargar();
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al crear orden de servicio'),
      });
  }

  abrirSeguimiento(orden: OrdenServicio) {
    this.ordenSeleccionada.set(orden);
    this.segForm = {
      estadoRegistrado: 'EN_PROCESO',
      porcentajeAvance: 50,
      informeTecnico: '',
      observacionCliente: '',
      costoOperativoReal: orden.costoOperativoReal || null,
    };
    this.errorMensaje.set('');
    this.modalSeguimientoAbierto.set(true);
    this.cargarHistorialSeguimiento(orden.idOrdenServicio);
  }

  cargarHistorialSeguimiento(idOrden: number) {
    this.api.listarSeguimientosOrden(idOrden).subscribe((data) => this.seguimientos.set(data));
  }

  guardarSeguimiento() {
    const orden = this.ordenSeleccionada();
    if (!orden) return;

    this.api.registrarSeguimientoOrden(orden.idOrdenServicio, this.segForm).subscribe({
      next: () => {
        this.segForm.informeTecnico = '';
        this.cargarHistorialSeguimiento(orden.idOrdenServicio);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar avance'),
    });
  }

  abrirConformidad(orden: OrdenServicio) {
    this.ordenSeleccionada.set(orden);
    this.confForm = {
      estadoConformidad: 'CONFORME',
      observacionesConformidad: '',
    };
    this.errorMensaje.set('');
    this.modalConformidadAbierto.set(true);
  }

  guardarConformidad() {
    const orden = this.ordenSeleccionada();
    if (!orden) return;

    this.api.registrarConformidadOrden(orden.idOrdenServicio, this.confForm).subscribe({
      next: () => {
        this.modalConformidadAbierto.set(false);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar conformidad'),
    });
  }

  private hoyIso(): string {
    return new Date().toISOString().slice(0, 10);
  }
}