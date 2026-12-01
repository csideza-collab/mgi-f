import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, of } from 'rxjs';
import {
  ApiService,
  Cotizacion,
  DashboardData,
  OrdenServicio,
  Producto,
} from '../../core/services/api.service';
import { ExportService } from '../../core/services/export.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private apiService = inject(ApiService);
  private exportService = inject(ExportService);

  fechaInicio = this.primerDiaMesActual();
  fechaFin = this.hoyIso();

  datos = signal<DashboardData | null>(null);
  productosBajoStock = signal<Producto[]>([]);
  cotizacionesPorVencer = signal<Cotizacion[]>([]);
  ordenesProximasVencer = signal<OrdenServicio[]>([]);

  cargando = signal(false);
  errorMensaje = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.errorMensaje.set('');

    forkJoin({
      dashboard: this.apiService.obtenerDashboard(this.fechaInicio, this.fechaFin),
      bajoStock: this.apiService.listarProductosBajoStock().pipe(catchError(() => of([]))),
      cotPorVencer: this.apiService.listarCotizacionesPorVencer().pipe(catchError(() => of([]))),
      ordPorVencer: this.apiService.listarOrdenesProximasVencer().pipe(catchError(() => of([]))),
    }).subscribe({
      next: (res) => {
        this.datos.set(res.dashboard);
        this.productosBajoStock.set(res.bajoStock);
        this.cotizacionesPorVencer.set(res.cotPorVencer);
        this.ordenesProximasVencer.set(res.ordPorVencer);
        this.cargando.set(false);
      },
      error: (err) => {
        this.errorMensaje.set(err.error?.mensaje || 'No se pudo cargar el dashboard');
        this.cargando.set(false);
      },
    });
  }

  exportarReporteExcel() {
    const d = this.datos();
    if (!d) return;

    this.exportService.exportarExcelCsv(
      `Reporte_Gerencial_MGI_${this.fechaInicio}_a_${this.fechaFin}`,
      ['Indicador', 'Valor (S/ o Cantidad)'],
      [
        ['Periodo Inicio', this.fechaInicio],
        ['Periodo Fin', this.fechaFin],
        ['Ingresos por Ventas', d.ingresosVentas],
        ['Ingresos por Alquileres', d.ingresosAlquileres],
        ['Ingresos Totales', d.ingresosTotales],
        ['Costos Directos', d.costosDirectos],
        ['Gastos Operativos', d.gastosOperativos],
        ['Utilidad Neta', d.utilidadNeta],
        ['Recaudación Efectiva', d.recaudacionEfectiva],
        ['Cuentas por Cobrar', d.cuentasPorCobrar],
        ['Ventas Emitidas', d.cantidadVentasEmitidas],
        ['Órdenes Activas', d.ordenesActivas],
        ['Alquileres Activos', d.alquileresActivos],
        ['Productos en Bajo Stock', d.productosBajoStock],
      ]
    );
  }

  private hoyIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private primerDiaMesActual(): string {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}-01`;
  }
}