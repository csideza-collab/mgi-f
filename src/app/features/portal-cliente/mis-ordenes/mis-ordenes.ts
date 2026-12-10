import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-mis-ordenes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mis-ordenes.html',
})
export class MisOrdenes implements OnInit {
  private apiService = inject(ApiService);

  ordenes = signal<any[]>([]);
  ordenSeleccionada = signal<any | null>(null);
  estadoConformidad: 'CONFORME' | 'CON_RECLAMO' = 'CONFORME';
  observacionesConformidad = '';
  mensaje = signal('');

  ngOnInit() {
    this.cargarOrdenes();
  }

  cargarOrdenes() {
    this.apiService.listarMisOrdenes().subscribe({
      next: (data) => this.ordenes.set(data || []),
    });
  }

  abrirModalConformidad(orden: any) {
    this.ordenSeleccionada.set(orden);
    this.estadoConformidad = 'CONFORME';
    this.observacionesConformidad = '';
  }

  guardarConformidad() {
    const orden = this.ordenSeleccionada();
    if (!orden) return;

    this.apiService
      .confirmarConformidadOrden(orden.idOrdenServicio, {
        estadoConformidad: this.estadoConformidad,
        observacionesConformidad: this.observacionesConformidad,
      })
      .subscribe({
        next: () => {
          this.mensaje.set(`Conformidad registrada para la orden ${orden.numeroOrden}.`);
          this.ordenSeleccionada.set(null);
          this.cargarOrdenes();
        },
      });
  }
}