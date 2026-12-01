import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Cliente } from '../../../core/services/api.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit {
  private api = inject(ApiService);

  clientes = signal<Cliente[]>([]);
  cargando = signal(false);
  errorMensaje = signal('');
  busqueda = '';

  modalAbierto = signal(false);
  editandoId = signal<number | null>(null);
  form: Cliente = this.modeloVacio();

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.listarClientes(this.busqueda).subscribe({
      next: (data) => {
        this.clientes.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar los clientes');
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

  abrirEditar(c: Cliente) {
    this.editandoId.set(c.idCliente || null);
    this.form = { ...c };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardar() {
    this.errorMensaje.set('');
    const id = this.editandoId();
    const peticion = id ? this.api.actualizarCliente(id, this.form) : this.api.crearCliente(this.form);

    peticion.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargar();
      },
      error: (err) => {
        this.errorMensaje.set(err.error?.mensaje || 'Error al guardar el cliente');
      },
    });
  }

  alternarEstado(c: Cliente) {
    if (!c.idCliente) return;
    this.api.cambiarEstadoCliente(c.idCliente, !c.estado).subscribe({
      next: () => this.cargar(),
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al cambiar estado'),
    });
  }

  private modeloVacio(): Cliente {
    return {
      tipoPersona: 'JURIDICA',
      tipoDocumento: 'RUC',
      numeroDocumento: '',
      razonSocialNombre: '',
      direccion: '',
      telefono: '',
      correo: '',
      personaContacto: '',
    };
  }
}