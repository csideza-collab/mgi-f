import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registro-cliente',
  standalone: true,
  imports: [CommonModule ,FormsModule, RouterLink],
  templateUrl: './registro-cliente.html',
  styleUrl: '../login/login.css',
})
export class RegistroCliente {
  private apiService = inject(ApiService);
  private router = inject(Router);

  form = {
    tipoDocumento: 'RUC',
    numeroDocumento: '',
    nombreRazonSocial: '',
    correo: '',
    telefono: '',
    direccion: '',
    password: '',
    codigoVerificacion: '',
  };

  codigoEnviado = signal(false);
  cargando = signal(false);
  error = signal('');
  exito = signal('');
  verPassword = signal(false);

  solicitarCodigo() {
    this.error.set('');
    this.exito.set('');
    this.cargando.set(true);

    this.apiService
      .enviarCodigoRegistroCliente(this.form)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (res) => {
          this.codigoEnviado.set(true);
          this.exito.set(res.mensaje || 'Código enviado a tu correo. Revísalo para continuar.');
        },
        error: (err) => {
          this.error.set(err.error?.mensaje || 'No se pudo enviar el código de verificación.');
        },
      });
  }

  cambiarCorreo() {
    this.codigoEnviado.set(false);
    this.form.codigoVerificacion = '';
    this.error.set('');
    this.exito.set('');
  }

  registrar() {
    this.error.set('');
    this.exito.set('');
    this.cargando.set(true);

    this.apiService
      .registrarClientePublico(this.form)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (res) => {
          this.exito.set(res.mensaje || 'Cuenta creada correctamente. Redirigiendo...');
          setTimeout(() => this.router.navigate(['/login']), 1500);
        },
        error: (err) => {
          this.error.set(err.error?.mensaje || 'Código incorrecto o error al registrar.');
        },
      });
  }
}