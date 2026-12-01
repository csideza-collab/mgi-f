import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Alquiler,
  ApiService,
  Cliente,
  Empleado,
  Equipo,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-alquileres',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './alquileres.html',
})
export class Alquileres implements OnInit {
  private api = inject(ApiService);

  alquileres = signal<Alquiler[]>([]);
  clientes = signal<Cliente[]>([]);
  equiposDisponibles = signal<Equipo[]>([]);
  empleados = signal<Empleado[]>([]);

  cargando = signal(false);
  errorMensaje = signal('');

  // Modal Nuevo Alquiler
  modalNuevoAbierto = signal(false);
  form = {
    idCliente: 0,
    idEquipo: 0,
    idTecnicoEntrega: 0,
    fechaInicio: this.hoyIso(),
    fechaFinProgramada: this.hoyIso(),
    montoAlquiler: null as number | null,
  };

  // Modal Devolución
  modalDevolucionAbierto = signal(false);
  alquilerSeleccionado = signal<Alquiler | null>(null);
  devForm = {
    estadoDevolucion: 'SIN_DANOS' as 'SIN_DANOS' | 'CON_DANOS',
    penalidadDanos: 0,
    observacionesInspeccion: '',
  };

  ngOnInit() {
    this.cargar();
    this.api.listarClientes().subscribe((d) => this.clientes.set(d.filter((c) => c.estado)));
    this.api.listarEmpleados().subscribe((d) => this.empleados.set(d));
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarAlquileres().subscribe({
      next: (data) => {
        this.alquileres.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar los alquileres');
        this.cargando.set(false);
      },
    });
  }

  abrirNuevo() {
    this.errorMensaje.set('');
    this.api.listarEquipos(true).subscribe((disp) => {
      this.equiposDisponibles.set(disp);
      this.form = {
        idCliente: this.clientes()[0]?.idCliente || 0,
        idEquipo: disp[0]?.idEquipo || 0,
        idTecnicoEntrega: this.empleados()[0]?.idEmpleado || 0,
        fechaInicio: this.hoyIso(),
        fechaFinProgramada: this.hoyIso(),
        montoAlquiler: disp[0]?.tarifaAlquilerDia ?? null,
      };
      this.modalNuevoAbierto.set(true);
    });
  }

  recalcularMonto() {
    const eq = this.equiposDisponibles().find((e) => e.idEquipo === Number(this.form.idEquipo));
    if (!eq || !this.form.fechaInicio || !this.form.fechaFinProgramada) return;

    const ini = new Date(this.form.fechaInicio);
    const fin = new Date(this.form.fechaFinProgramada);
    const diff = Math.max(1, Math.round((fin.getTime() - ini.getTime()) / 86400000) + 1);
    this.form.montoAlquiler = Number((eq.tarifaAlquilerDia * diff).toFixed(2));
  }

  guardarAlquiler() {
    if (!this.form.idEquipo) {
      this.errorMensaje.set('No hay equipos disponibles seleccionados');
      return;
    }

    this.api
      .crearAlquiler({
        idCliente: Number(this.form.idCliente),
        idEquipo: Number(this.form.idEquipo),
        idTecnicoEntrega: Number(this.form.idTecnicoEntrega),
        fechaInicio: this.form.fechaInicio,
        fechaFinProgramada: this.form.fechaFinProgramada,
        montoAlquiler: this.form.montoAlquiler,
      })
      .subscribe({
        next: () => {
          this.modalNuevoAbierto.set(false);
          this.cargar();
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar alquiler'),
      });
  }

  abrirDevolucion(a: Alquiler) {
    this.alquilerSeleccionado.set(a);
    this.devForm = {
      estadoDevolucion: 'SIN_DANOS',
      penalidadDanos: 0,
      observacionesInspeccion: '',
    };
    this.errorMensaje.set('');
    this.modalDevolucionAbierto.set(true);
  }

  guardarDevolucion() {
    const alq = this.alquilerSeleccionado();
    if (!alq) return;

    this.api
      .registrarDevolucionAlquiler(alq.idAlquiler, {
        estadoDevolucion: this.devForm.estadoDevolucion,
        penalidadDanos: Number(this.devForm.penalidadDanos || 0),
        observacionesInspeccion: this.devForm.observacionesInspeccion,
      })
      .subscribe({
        next: () => {
          this.modalDevolucionAbierto.set(false);
          this.cargar();
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar devolución'),
      });
  }

  private hoyIso(): string {
    return new Date().toISOString().slice(0, 10);
  }
}