import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ExportService } from '../../../core/services/export.service';
import { FormsModule } from '@angular/forms';
import {
  ApiService,
  Cliente,
  Cotizacion,
  DetalleCotizacionItem,
  Equipo,
  Producto,
  Servicio,
  Solicitud,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-cotizaciones',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './cotizaciones.html',
})
export class Cotizaciones implements OnInit {
  private api = inject(ApiService);
  exportService = inject(ExportService);

  cotizaciones = signal<Cotizacion[]>([]);
  clientes = signal<Cliente[]>([]);
  solicitudes = signal<Solicitud[]>([]);
  servicios = signal<Servicio[]>([]);
  productos = signal<Producto[]>([]);
  equipos = signal<Equipo[]>([]);

  cargando = signal(false);
  errorMensaje = signal('');
  modalAbierto = signal(false);

  form = {
    idCliente: 0,
    idSolicitud: null as number | null,
    fechaVencimiento: this.sumarDiasIso(15),
    condicionesComerciales: '50% adelanto, 50% a conformidad del servicio',
  };

  items: DetalleCotizacionItem[] = [];

  ngOnInit() {
    this.cargar();
    this.api.listarClientes().subscribe((d) => this.clientes.set(d.filter((c) => c.estado)));
    this.api.listarSolicitudes().subscribe((d) => this.solicitudes.set(d.filter((s) => s.estado === 'PENDIENTE')));
    this.api.listarServicios(true).subscribe((d) => this.servicios.set(d));
    this.api.listarProductos(true).subscribe((d) => this.productos.set(d));
    this.api.listarEquipos(false).subscribe((d) => this.equipos.set(d.filter((e) => e.estado)));
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarCotizaciones().subscribe({
      next: (data) => {
        this.cotizaciones.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar las cotizaciones');
        this.cargando.set(false);
      },
    });
  }

  abrirNueva() {
    this.form = {
      idCliente: this.clientes()[0]?.idCliente || 0,
      idSolicitud: null,
      fechaVencimiento: this.sumarDiasIso(15),
      condicionesComerciales: '50% adelanto, 50% a conformidad del servicio',
    };
    this.items = [];
    this.agregarLinea();
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  agregarLinea() {
    const srv = this.servicios()[0];
    this.items.push({
      tipoItem: 'SERVICIO',
      idReferencia: srv?.idServicio || 0,
      descripcionItem: srv?.nombre || '',
      cantidad: 1,
      diasAlquiler: 1,
      precioUnitario: srv?.tarifaComercial || 0,
    });
  }

  quitarLinea(index: number) {
    this.items.splice(index, 1);
  }

  onCambioTipoItem(item: DetalleCotizacionItem) {
    if (item.tipoItem === 'SERVICIO') {
      const s = this.servicios()[0];
      item.idReferencia = s?.idServicio || 0;
      item.descripcionItem = s?.nombre || '';
      item.precioUnitario = s?.tarifaComercial || 0;
      item.diasAlquiler = 1;
    } else if (item.tipoItem === 'PRODUCTO') {
      const p = this.productos()[0];
      item.idReferencia = p?.idProducto || 0;
      item.descripcionItem = p?.nombre || '';
      item.precioUnitario = p?.precioVenta || 0;
      item.diasAlquiler = 1;
    } else {
      const eq = this.equipos()[0];
      item.idReferencia = eq?.idEquipo || 0;
      item.descripcionItem = eq ? `Alquiler de ${eq.nombre}` : '';
      item.precioUnitario = eq?.tarifaAlquilerDia || 0;
    }
  }

  onCambioReferencia(item: DetalleCotizacionItem) {
    const id = Number(item.idReferencia);
    if (item.tipoItem === 'SERVICIO') {
      const s = this.servicios().find((x) => x.idServicio === id);
      if (s) {
        item.descripcionItem = s.nombre;
        item.precioUnitario = s.tarifaComercial;
      }
    } else if (item.tipoItem === 'PRODUCTO') {
      const p = this.productos().find((x) => x.idProducto === id);
      if (p) {
        item.descripcionItem = p.nombre;
        item.precioUnitario = p.precioVenta;
      }
    } else {
      const eq = this.equipos().find((x) => x.idEquipo === id);
      if (eq) {
        item.descripcionItem = `Alquiler de ${eq.nombre}`;
        item.precioUnitario = eq.tarifaAlquilerDia;
      }
    }
  }

  subtotalLinea(item: DetalleCotizacionItem): number {
    const multDias = item.tipoItem === 'ALQUILER' ? Math.max(1, Number(item.diasAlquiler || 1)) : 1;
    return Number(item.precioUnitario || 0) * Math.max(1, Number(item.cantidad || 1)) * multDias;
  }

  subtotalGeneral(): number {
    return this.items.reduce((acc, it) => acc + this.subtotalLinea(it), 0);
  }

  guardar() {
    if (!this.form.idCliente || this.items.length === 0) {
      this.errorMensaje.set('Selecciona un cliente y agrega al menos un ítem');
      return;
    }

    const payload = {
      idCliente: Number(this.form.idCliente),
      idSolicitud: this.form.idSolicitud ? Number(this.form.idSolicitud) : null,
      fechaVencimiento: this.form.fechaVencimiento,
      condicionesComerciales: this.form.condicionesComerciales,
      items: this.items.map((it) => ({
        ...it,
        idReferencia: Number(it.idReferencia),
        cantidad: Number(it.cantidad),
        diasAlquiler: Number(it.diasAlquiler || 1),
        precioUnitario: Number(it.precioUnitario),
      })),
    };

    this.api.crearCotizacion(payload).subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al crear cotización'),
    });
  }

  enviarCorreo(cot: Cotizacion) {
    this.api.marcarCotizacionEnviada(cot.idCotizacion).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al marcar como enviada'),
    });
  }

  cambiarEstado(cot: Cotizacion, estado: Cotizacion['estado']) {
    this.api.cambiarEstadoCotizacion(cot.idCotizacion, estado).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al cambiar estado'),
    });
  }

  private sumarDiasIso(dias: number): string {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0, 10);
  }
}