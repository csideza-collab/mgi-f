import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../../../core/services/export.service';
import { catchError, of } from 'rxjs';
import {
  Alquiler,
  ApiService,
  Comprobante,
  Pago,
  Venta,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './pagos.html',
})
export class Pagos implements OnInit {
  private api = inject(ApiService);
  exportService = inject(ExportService);

  ventas = signal<Venta[]>([]);
  alquileres = signal<Alquiler[]>([]);
  comprobantes = signal<Comprobante[]>([]);
  errorMensaje = signal('');
  exitoMensaje = signal('');

  // Modal Registrar Pago
  modalPagoAbierto = signal(false);
  origenTipo = signal<'VENTA' | 'ALQUILER'>('VENTA');
  origenId = signal<number>(0);
  origenCodigo = signal('');
  saldoMaximo = signal(0);

  pagoForm = {
    tipoPago: 'CANCELACION_TOTAL' as Pago['tipoPago'],
    medioPago: 'TRANSFERENCIA' as Pago['medioPago'],
    numeroOperacion: '',
    montoPagado: 0,
  };

  // Modal Historial de Pagos
  modalHistorialAbierto = signal(false);
  pagosHistorial = signal<Pago[]>([]);

  // Modal Emitir Comprobante
  modalComprobanteAbierto = signal(false);
  tipoComprobante: Comprobante['tipoComprobante'] = 'FACTURA';

  ngOnInit() {
    this.cargarTodo();
  }

  cargarTodo() {
    this.api.listarVentas().subscribe((d) => this.ventas.set(d.filter((v) => v.estadoVenta === 'EMITIDA')));
    this.api.listarAlquileres().subscribe((d) => this.alquileres.set(d.filter((a) => a.estadoAlquiler !== 'ANULADO')));
    this.api
      .listarComprobantes()
      .pipe(catchError(() => of([])))
      .subscribe((d) => this.comprobantes.set(d));
  }

  abrirPago(tipo: 'VENTA' | 'ALQUILER', id: number, codigo: string, saldo: number) {
    this.origenTipo.set(tipo);
    this.origenId.set(id);
    this.origenCodigo.set(codigo);
    this.saldoMaximo.set(saldo);
    this.pagoForm = {
      tipoPago: 'CANCELACION_TOTAL',
      medioPago: 'TRANSFERENCIA',
      numeroOperacion: '',
      montoPagado: saldo,
    };
    this.errorMensaje.set('');
    this.modalPagoAbierto.set(true);
  }

  guardarPago() {
    this.errorMensaje.set('');
    const payload = {
      idVenta: this.origenTipo() === 'VENTA' ? this.origenId() : null,
      idAlquiler: this.origenTipo() === 'ALQUILER' ? this.origenId() : null,
      tipoPago: this.pagoForm.tipoPago,
      medioPago: this.pagoForm.medioPago,
      numeroOperacion: this.pagoForm.numeroOperacion,
      montoPagado: Number(this.pagoForm.montoPagado),
    };

    this.api.registrarPago(payload).subscribe({
      next: () => {
        this.modalPagoAbierto.set(false);
        this.exitoMensaje.set(`Pago registrado correctamente en ${this.origenCodigo()}`);
        this.cargarTodo();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar el pago'),
    });
  }

  verPagos(tipo: 'VENTA' | 'ALQUILER', id: number, codigo: string) {
    this.origenCodigo.set(codigo);
    this.pagosHistorial.set([]);
    this.modalHistorialAbierto.set(true);

    const obs = tipo === 'VENTA' ? this.api.listarPagosPorVenta(id) : this.api.listarPagosPorAlquiler(id);
    obs.subscribe((d) => this.pagosHistorial.set(d));
  }

  abrirComprobante(tipo: 'VENTA' | 'ALQUILER', id: number, codigo: string) {
    this.origenTipo.set(tipo);
    this.origenId.set(id);
    this.origenCodigo.set(codigo);
    this.tipoComprobante = 'FACTURA';
    this.errorMensaje.set('');
    this.modalComprobanteAbierto.set(true);
  }

  generarComprobante() {
    this.errorMensaje.set('');
    const payload = {
      idVenta: this.origenTipo() === 'VENTA' ? this.origenId() : null,
      idAlquiler: this.origenTipo() === 'ALQUILER' ? this.origenId() : null,
      tipoComprobante: this.tipoComprobante,
    };

    this.api.emitirComprobante(payload).subscribe({
      next: (comp) => {
        this.modalComprobanteAbierto.set(false);
        this.exitoMensaje.set(`Comprobante emitido: ${comp.serieNumero} (${comp.tipoComprobante})`);
        this.cargarTodo();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'No se pudo emitir el comprobante'),
    });
  }
}