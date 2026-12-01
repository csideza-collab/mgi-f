import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ApiService,
  BitacoraRegistro,
  Rol,
  UsuarioSistema,
} from '../../../core/services/api.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private api = inject(ApiService);

  usuarios = signal<UsuarioSistema[]>([]);
  roles = signal<Rol[]>([]);
  bitacora = signal<BitacoraRegistro[]>([]);
  pestana = signal<'USUARIOS' | 'BITACORA'>('USUARIOS');

  errorMensaje = signal('');
  modalAbierto = signal(false);

  form = {
    nombres: '',
    apellidos: '',
    dni: '',
    cargo: '',
    telefono: '',
    correo: '',
    password: '',
    idRol: 0,
  };

  ngOnInit() {
    this.cargarUsuarios();
    this.api.listarRoles().subscribe((d) => this.roles.set(d));
    this.cargarBitacora();
  }

  cargarUsuarios() {
    this.api.listarUsuarios().subscribe({
      next: (d) => this.usuarios.set(d),
      error: () => this.errorMensaje.set('No se pudieron cargar los usuarios'),
    });
  }

  cargarBitacora() {
    this.api.listarBitacora().subscribe({
      next: (d) => this.bitacora.set(d),
    });
  }

  abrirNuevo() {
    this.form = {
      nombres: '',
      apellidos: '',
      dni: '',
      cargo: 'Técnico / Comercial',
      telefono: '',
      correo: '',
      password: '',
      idRol: this.roles()[0]?.idRol || 1,
    };
    this.errorMensaje.set('');
    this.modalAbierto.set(true);
  }

  guardarUsuario() {
    this.api
      .crearUsuario({
        ...this.form,
        idRol: Number(this.form.idRol),
      })
      .subscribe({
        next: () => {
          this.modalAbierto.set(false);
          this.cargarUsuarios();
          this.cargarBitacora();
        },
        error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al registrar usuario'),
      });
  }

  alternarEstado(u: UsuarioSistema) {
    this.api.cambiarEstadoUsuario(u.idUsuario, !u.estado).subscribe({
      next: () => {
        this.cargarUsuarios();
        this.cargarBitacora();
      },
      error: (err) => this.errorMensaje.set(err.error?.mensaje || 'Error al actualizar estado'),
    });
  }
}