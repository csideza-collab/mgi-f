import { Component, OnInit, inject, computed, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout implements OnInit {
  authService = inject(AuthService);
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  modalClaveAbierto = signal(false);
  passwordActual = '';
  passwordNueva = '';
  mensajeClave = signal('');
  errorClave = signal('');

  esAdminOGerencia = computed(() => {
    const rol = (this.authService.usuarioActual()?.rol || '').toLowerCase();
    return rol.includes('admin') || rol.includes('gerencia');
  });

  esCliente = computed(() => {
    const rol = (this.authService.usuarioActual()?.rol || '').toLowerCase();
    return rol.includes('cliente');
  });

  ngOnInit() {
    if (this.esCliente() && this.router.url === '/dashboard') {
      this.router.navigate(['/cliente/catalogo']);
    }

    this.route.queryParamMap.subscribe((params) => {
      if (params.get('cambiarClave') === '1') {
        this.abrirCambioClave();
      }
    });
  }

  abrirCambioClave() {
    this.passwordActual = '';
    this.passwordNueva = '';
    this.mensajeClave.set('');
    this.errorClave.set('');
    this.modalClaveAbierto.set(true);
  }

  guardarNuevaClave() {
    this.errorClave.set('');
    this.mensajeClave.set('');

    this.apiService.cambiarPassword(this.passwordActual, this.passwordNueva).subscribe({
      next: (res) => {
        this.mensajeClave.set(res.mensaje || 'Contraseña actualizada correctamente.');
        this.router.navigate([], { queryParams: {} });
        setTimeout(() => this.modalClaveAbierto.set(false), 1200);
      },
      error: (err) => {
        this.errorClave.set(err.error?.mensaje || 'No se pudo cambiar la contraseña');
      },
    });
  }

  cerrarSesion() {
    this.authService.logout();
  }

  
}