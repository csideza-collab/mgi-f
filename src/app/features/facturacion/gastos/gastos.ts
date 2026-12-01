import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Alquiler,
  ApiService,
  Empleado,
  GastoOperativo,
  OrdenServicio,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-gastos',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './gastos.html',
})
export class Gastos implements OnInit {
  private api = inject(ApiService);

  gastos = signal<GastoOperativo[]>([]);
  ordenes = signal<OrdenServicio[]>([]);
  alquileres = signal<Alquiler[]>([]);
  empleados = signal<Empleado[]>([]);

  fechaInicio = this.primerDiaMes();
  fechaFin = this.hoyIso();
  cargando = signal(false);
  errorMensaje = signal('');
  modalAbierto = signal(false);

  form = {
    concepto: '',
    categoria: 'VIATICOS' as GastoOperativo['categoria'],
    monto: 0,
    fechaGasto: this.hoyIso(),
    idOrdenServicio: null as number | null,
    idAlquiler: null as number | null,
    idEmpleado: null as number | null,
    observacion: '',
  };

  ngOnInit() {
    this.cargar();
    this.api.listarOrdenesServicio().subscribe((d) => this.ordenes.set(d));
    this.api.listarAlquileres().subscribe((d) => this.alquileres.set(d));
    this.api.listarEmpleados().subscribe((d) => this.empleados.set(d));
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarGastos(this.fechaInicio, this.fechaFin).subscribe({
      next: (data) => {
        this.gastos.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar los gastos operativos');
        this.cargando.set(false);
      },
    });
  }

  abrirNuevo() {
    this.form = {
      concepto: '',
      categoria: 'VIATICOS',
      monto: 0,
      fechaGasto: this.hoyIso(),
      idOrdenServicio: null,
      idAlquiler: null,
      idEmpleado: null,
      observacion: '',
    };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardar() {
    this.api
      .crearGasto({
        concepto: this.form.concepto,
        categoria: this.form.categoria,
        monto: Number(this.form.monto),
        fechaGasto: this.form.fechaGasto,
        idOrdenServicio: this.form.idOrdenServicio ? Number(this.form.idOrdenServicio) : null,
        idAlquiler: this.form.idAlquiler ? Number(this.form.idAlquiler) : null,
        idEmpleado: this.form.idEmpleado ? Number(this.form.idEmpleado) : null,
        observacion: this.form.observacion,
      })
      .subscribe({
        next: () => {
          this.modalAbierto.set(false);
          this.cargar();
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar gasto'),
      });
  }

  totalPeriodo(): number {
    return this.gastos().reduce((acc, g) => acc + Number(g.monto || 0), 0);
  }

  private hoyIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private primerDiaMes(): string {
    const h = new Date();
    return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-01`;
  }
}