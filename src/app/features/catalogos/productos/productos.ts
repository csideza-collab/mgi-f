import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, MovimientoInventario, Producto } from '../../../core/services/api.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './productos.html',
})
export class Productos implements OnInit {
  private api = inject(ApiService);

  productos = signal<Producto[]>([]);
  cargando = signal(false);
  errorMensaje = signal('');

  // Modal Crear / Editar producto
  modalAbierto = signal(false);
  editandoId = signal<number | null>(null);
  form: Producto = this.modeloVacio();

  // Modal Movimiento de Stock
  modalMovimientoAbierto = signal(false);
  productoSeleccionado = signal<Producto | null>(null);
  movForm = {
    tipoMovimiento: 'INGRESO_COMPRA' as 'INGRESO_COMPRA' | 'AJUSTE_MANUAL',
    cantidad: 1,
    referenciaDocumento: '',
    observacion: '',
  };

  // Modal Historial Kardex
  modalKardexAbierto = signal(false);
  movimientos = signal<MovimientoInventario[]>([]);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarProductos(false).subscribe({
      next: (data) => {
        this.productos.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar los productos');
        this.cargando.set(false);
      },
    });
  }

  abrirNuevo() {
    this.editandoId.set(null);
    this.form = this.modeloVacio();
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  abrirEditar(p: Producto) {
    this.editandoId.set(p.idProducto || null);
    this.form = { ...p };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardar() {
    this.errorMensaje.set('');
    const id = this.editandoId();
    const peticion = id ? this.api.actualizarProducto(id, this.form) : this.api.crearProducto(this.form);

    peticion.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al guardar producto'),
    });
  }

  alternarEstado(p: Producto) {
    if (!p.idProducto) return;
    this.api.cambiarEstadoProducto(p.idProducto, !p.estado).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al cambiar estado'),
    });
  }

  abrirMovimiento(p: Producto) {
    this.productoSeleccionado.set(p);
    this.movForm = {
      tipoMovimiento: 'INGRESO_COMPRA',
      cantidad: 1,
      referenciaDocumento: '',
      observacion: '',
    };
    this.errorMensaje.set('');
    this.modalMovimientoAbierto.set(true);
  }

  guardarMovimiento() {
    const prod = this.productoSeleccionado();
    if (!prod?.idProducto) return;

    this.api.registrarMovimientoProducto(prod.idProducto, this.movForm).subscribe({
      next: () => {
        this.modalMovimientoAbierto.set(false);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar movimiento'),
    });
  }

  verKardex(p: Producto) {
    if (!p.idProducto) return;
    this.productoSeleccionado.set(p);
    this.movimientos.set([]);
    this.modalKardexAbierto.set(true);

    this.api.historialMovimientosProducto(p.idProducto).subscribe({
      next: (data) => this.movimientos.set(data),
    });
  }

  private modeloVacio(): Producto {
    return {
      codigo: '',
      nombre: '',
      descripcion: '',
      unidadMedida: 'UND',
      costoCompra: 0,
      precioVenta: 0,
      stockActual: 0,
      stockMinimo: 5,
    };
  }
}