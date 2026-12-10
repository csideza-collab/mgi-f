import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-mis-solicitudes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mis-solicitudes.html',
})
export class MisSolicitudes implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);

  servicios = signal<any[]>([]);
  solicitudes = signal<any[]>([]);
  idServicioPrincipal: number | null = null;
  descripcionRequerimiento = '';
  enviando = signal(false);
  mensaje = signal('');
  error = signal('');

  ngOnInit() {
    this.apiService.listarServiciosPublico().subscribe({
      next: (data) => this.servicios.set(data || []),
    });

    this.route.queryParamMap.subscribe((params) => {
      const idSrv = params.get('idServicio');
      const eqNombre = params.get('equipoNombre');
      if (idSrv) {
        this.idServicioPrincipal = Number(idSrv);
      }
      if (eqNombre) {
        this.descripcionRequerimiento = `Solicitud de alquiler del equipo: ${eqNombre}. `;
      }
    });

    this.cargarSolicitudes();
  }

  cargarSolicitudes() {
    this.apiService.listarMisSolicitudes().subscribe({
      next: (data) => this.solicitudes.set(data || []),
    });
  }

  enviarSolicitud() {
    if (!this.descripcionRequerimiento.trim()) return;
    this.error.set('');
    this.mensaje.set('');
    this.enviando.set(true);

    this.apiService
      .registrarSolicitudCliente({
        idServicioPrincipal: this.idServicioPrincipal,
        descripcionRequerimiento: this.descripcionRequerimiento,
      })
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => {
          this.mensaje.set('Solicitud enviada correctamente. Nuestro equipo comercial la revisará pronto.');
          this.idServicioPrincipal = null;
          this.descripcionRequerimiento = '';
          this.cargarSolicitudes();
        },
        error: (err) => {
          this.error.set(err.error?.mensaje || 'No se pudo registrar la solicitud.');
        },
      });
  }
}