import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Cliente, Servicio, Solicitud } from '../../../core/services/api.service';

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './solicitudes.html',
})
export class Solicitudes implements OnInit {
  private api = inject(ApiService);

  solicitudes = signal<Solicitud[]>([]);
  clientes = signal<Cliente[]>([]);
  servicios = signal<Servicio[]>([]);
  cargando = signal(false);
  errorMensaje = signal('');
  modalAbierto = signal(false);

  form = {
    idCliente: 0,
    idServicioPrincipal: null as number | null,
    tipoSolicitud: 'SERVICIO_TECNICO' as Solicitud['tipoSolicitud'],
    descripcionRequerimiento: '',
  };

  ngOnInit() {
    this.cargar();
    this.api.listarClientes().subscribe((data) => this.clientes.set(data.filter((c) => c.estado)));
    this.api.listarServicios(true).subscribe((data) => this.servicios.set(data));
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarSolicitudes().subscribe({
      next: (data) => {
        this.solicitudes.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar las solicitudes');
        this.cargando.set(false);
      },
    });
  }

  abrirNuevo() {
    this.form = {
      idCliente: this.clientes()[0]?.idCliente || 0,
      idServicioPrincipal: null,
      tipoSolicitud: 'SERVICIO_TECNICO',
      descripcionRequerimiento: '',
    };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardar() {
    if (!this.form.idCliente) {
      this.errorMensaje.set('Selecciona un cliente');
      return;
    }
    this.api
      .crearSolicitud({
        idCliente: Number(this.form.idCliente),
        idServicioPrincipal: this.form.idServicioPrincipal ? Number(this.form.idServicioPrincipal) : null,
        tipoSolicitud: this.form.tipoSolicitud,
        descripcionRequerimiento: this.form.descripcionRequerimiento,
      })
      .subscribe({
        next: () => {
          this.modalAbierto.set(false);
          this.cargar();
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar solicitud'),
      });
  }

  cambiarEstado(s: Solicitud, nuevoEstado: Solicitud['estado']) {
    this.api.cambiarEstadoSolicitud(s.idSolicitud, nuevoEstado).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al actualizar estado'),
    });
  }
}