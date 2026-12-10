import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-catalogo-cliente',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './catalogo-cliente.html',
})
export class CatalogoCliente implements OnInit {
  private apiService = inject(ApiService);
  private router = inject(Router);

  servicios = signal<any[]>([]);
  equipos = signal<any[]>([]);
  cargando = signal(true);

  ngOnInit() {
    this.apiService.listarServiciosPublico().subscribe({
      next: (data) => {
        this.servicios.set((data || []).filter((s) => s.estado !== false));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });

    this.apiService.listarEquiposPublico().subscribe({
      next: (data) => this.equipos.set((data || []).filter((e) => e.estado !== false)),
    });
  }

  solicitarServicio(servicio: any) {
    this.router.navigate(['/cliente/solicitudes'], {
      queryParams: { idServicio: servicio.idServicio },
    });
  }

  solicitarEquipo(equipo: any) {
    this.router.navigate(['/cliente/solicitudes'], {
      queryParams: { equipoNombre: equipo.nombre || equipo.descripcion },
    });
  }
}