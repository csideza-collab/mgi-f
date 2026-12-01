import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Equipo } from '../../../core/services/api.service';

@Component({
  selector: 'app-equipos',
  standalone: true,
  imports: [DecimalPipe, FormsModule],
  templateUrl: './equipos.html',
})
export class Equipos implements OnInit {
  private api = inject(ApiService);

  equipos = signal<Equipo[]>([]);
  cargando = signal(false);
  errorMensaje = signal('');

  modalAbierto = signal(false);
  editandoId = signal<number | null>(null);
  form: Equipo = this.modeloVacio();

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarEquipos(false).subscribe({
      next: (data) => {
        this.equipos.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar los equipos');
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

  abrirEditar(eq: Equipo) {
    this.editandoId.set(eq.idEquipo || null);
    this.form = { ...eq };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardar() {
    this.errorMensaje.set('');
    const id = this.editandoId();
    const peticion = id ? this.api.actualizarEquipo(id, this.form) : this.api.crearEquipo(this.form);

    peticion.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al guardar equipo'),
    });
  }

  cambiarEstadoOperativo(eq: Equipo, nuevoEstado: Equipo['estadoOperativo']) {
    if (!eq.idEquipo) return;
    this.errorMensaje.set('');
    this.api.cambiarEstadoOperativoEquipo(eq.idEquipo, nuevoEstado).subscribe({
      next: () => this.cargar(),
      error: (err) => {
        this.errorMensaje.set(err.error?.mensaje || 'No se pudo cambiar el estado operativo');
        this.cargar();
      },
    });
  }

  alternarEstado(eq: Equipo) {
    if (!eq.idEquipo) return;
    this.api.cambiarEstadoEquipo(eq.idEquipo, !eq.estado).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al cambiar estado'),
    });
  }

  private modeloVacio(): Equipo {
    return {
      codigoInventario: '',
      nombre: '',
      marcaModelo: '',
      numeroSerie: '',
      costoOperativoBase: 0,
      tarifaAlquilerDia: 0,
      estadoOperativo: 'DISPONIBLE',
    };
  }
}