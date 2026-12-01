import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Servicio } from '../../../core/services/api.service';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [DecimalPipe, FormsModule],
  templateUrl: './servicios.html',
})
export class Servicios implements OnInit {
  private api = inject(ApiService);

  servicios = signal<Servicio[]>([]);
  cargando = signal(false);
  errorMensaje = signal('');

  modalAbierto = signal(false);
  editandoId = signal<number | null>(null);
  form: Servicio = this.modeloVacio();

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarServicios(false).subscribe({
      next: (data) => {
        this.servicios.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudo cargar el catálogo de servicios');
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

  abrirEditar(s: Servicio) {
    this.editandoId.set(s.idServicio || null);
    this.form = { ...s };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardar() {
    this.errorMensaje.set('');
    const id = this.editandoId();
    const peticion = id ? this.api.actualizarServicio(id, this.form) : this.api.crearServicio(this.form);

    peticion.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al guardar servicio'),
    });
  }

  alternarEstado(s: Servicio) {
    if (!s.idServicio) return;
    this.api.cambiarEstadoServicio(s.idServicio, !s.estado).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al actualizar estado'),
    });
  }

  private modeloVacio(): Servicio {
    return {
      codigo: '',
      nombre: '',
      descripcion: '',
      costoBase: 0,
      tarifaComercial: 0,
    };
  }
}