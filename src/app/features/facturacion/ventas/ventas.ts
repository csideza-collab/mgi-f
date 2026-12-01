import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ApiService,
  Cliente,
  DetalleVentaItem,
  OrdenServicio,
  Producto,
  Servicio,
  Venta,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './ventas.html',
})
export class Ventas implements OnInit {
  private api = inject(ApiService);

  ventas = signal<Venta[]>([]);
  clientes = signal<Cliente[]>([]);
  servicios = signal<Servicio[]>([]);
  productos = signal<Producto[]>([]);
  ordenes = signal<OrdenServicio[]>([]);

  cargando = signal(false);
  errorMensaje = signal('');

  // Modal Nueva Venta
  modalNuevaAbierto = signal(false);
  form = {
    idCliente: 0,
    idOrdenServicio: null as number | null,
  };
  items: DetalleVentaItem[] = [];

  // Modal Anular Venta
  modalAnularAbierto = signal(false);
  ventaSeleccionada = signal<Venta | null>(null);
  motivoAnulacion = '';

  ngOnInit() {
    this.cargar();
    this.api.listarClientes().subscribe((d) => this.clientes.set(d.filter((c) => c.estado)));
    this.api.listarServicios(true).subscribe((d) => this.servicios.set(d));
    this.api.listarProductos(true).subscribe((d) => this.productos.set(d));
    this.api.listarOrdenesServicio().subscribe((d) => this.ordenes.set(d));
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarVentas().subscribe({
      next: (data) => {
        this.ventas.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar las ventas');
        this.cargando.set(false);
      },
    });
  }

  abrirNueva() {
    this.form = {
      idCliente: this.clientes()[0]?.idCliente || 0,
      idOrdenServicio: null,
    };
    this.items = [];
    this.agregarLinea();
    this.errorMensaje.set('');
    this.modalNuevaAbierto.set(true);
  }

  agregarLinea() {
    const srv = this.servicios()[0];
    this.items.push({
      tipoItem: 'SERVICIO',
      idReferencia: srv?.idServicio || 0,
      descripcionItem: srv?.nombre || '',
      cantidad: 1,
      precioUnitario: srv?.tarifaComercial || 0,
    });
  }

  quitarLinea(index: number) {
    this.items.splice(index, 1);
  }

  onCambioTipoItem(item: DetalleVentaItem) {
    if (item.tipoItem === 'SERVICIO') {
      const s = this.servicios()[0];
      item.idReferencia = s?.idServicio || 0;
      item.descripcionItem = s?.nombre || '';
      item.precioUnitario = s?.tarifaComercial || 0;
    } else {
      const p = this.productos()[0];
      item.idReferencia = p?.idProducto || 0;
      item.descripcionItem = p?.nombre || '';
      item.precioUnitario = p?.precioVenta || 0;
    }
  }

  onCambioReferencia(item: DetalleVentaItem) {
    const id = Number(item.idReferencia);
    if (item.tipoItem === 'SERVICIO') {
      const s = this.servicios().find((x) => x.idServicio === id);
      if (s) {
        item.descripcionItem = s.nombre;
        item.precioUnitario = s.tarifaComercial;
      }
    } else {
      const p = this.productos().find((x) => x.idProducto === id);
      if (p) {
        item.descripcionItem = p.nombre;
        item.precioUnitario = p.precioVenta;
      }
    }
  }

  subtotalLinea(item: DetalleVentaItem): number {
    return Number(item.precioUnitario || 0) * Math.max(1, Number(item.cantidad || 1));
  }

  subtotalGeneral(): number {
    return this.items.reduce((acc, it) => acc + this.subtotalLinea(it), 0);
  }

  guardarVenta() {
    if (!this.form.idCliente || this.items.length === 0) {
      this.errorMensaje.set('Selecciona un cliente y agrega al menos un ítem');
      return;
    }

    this.api
      .crearVenta({
        idCliente: Number(this.form.idCliente),
        idOrdenServicio: this.form.idOrdenServicio ? Number(this.form.idOrdenServicio) : null,
        items: this.items.map((it) => ({
          ...it,
          idReferencia: Number(it.idReferencia),
          cantidad: Number(it.cantidad),
          precioUnitario: Number(it.precioUnitario),
        })),
      })
      .subscribe({
        next: () => {
          this.modalNuevaAbierto.set(false);
          this.cargar();
          this.api.listarProductos(true).subscribe((d) => this.productos.set(d));
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar la venta'),
      });
  }

  abrirAnular(v: Venta) {
    this.ventaSeleccionada.set(v);
    this.motivoAnulacion = '';
    this.errorMensaje.set('');
    this.modalAnularAbierto.set(true);
  }

  confirmarAnulacion() {
    const v = this.ventaSeleccionada();
    if (!v || !this.motivoAnulacion.trim()) {
      this.errorMensaje.set('Ingresa el motivo de anulación');
      return;
    }

    this.api.anularVenta(v.idVenta, this.motivoAnulacion.trim()).subscribe({
      next: () => {
        this.modalAnularAbierto.set(false);
        this.cargar();
        this.api.listarProductos(true).subscribe((d) => this.productos.set(d));
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'No se pudo anular la venta'),
    });
  }
}