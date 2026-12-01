import { Injectable } from '@angular/core';
import { Comprobante, Cotizacion } from './api.service';

@Injectable({ providedIn: 'root' })
export class ExportService {
  exportarExcelCsv(nombreArchivo: string, encabezados: string[], filas: (string | number)[][]) {
    const escapar = (valor: string | number) => {
      const texto = String(valor ?? '').replace(/"/g, '""');
      return `"${texto}"`;
    };

    const lineas = [
      encabezados.map(escapar).join(';'),
      ...filas.map((fila) => fila.map(escapar).join(';')),
    ];

    const blob = new Blob(['\uFEFF' + lineas.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `${nombreArchivo}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }

  imprimirCotizacion(cot: Cotizacion) {
    const filas = (cot.detalles || [])
      .map(
        (d, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${d.tipoItem}</td>
          <td>${d.descripcionItem}</td>
          <td style="text-align:center;">${d.cantidad}</td>
          <td style="text-align:center;">${d.tipoItem === 'ALQUILER' ? d.diasAlquiler : '-'}</td>
          <td style="text-align:right;">S/ ${Number(d.precioUnitario).toFixed(2)}</td>
          <td style="text-align:right;">S/ ${Number(
            d.subtotalLinea ?? d.precioUnitario * d.cantidad * (d.tipoItem === 'ALQUILER' ? d.diasAlquiler : 1)
          ).toFixed(2)}</td>
        </tr>`
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Cotización ${cot.numeroCotizacion}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #10243e; padding: 28px; }
          .header { background: #0f3d7c; color: #fff; padding: 20px; border-bottom: 5px solid #f6c21a; display: flex; justify-content: space-between; }
          .tag { background: #29a8df; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; }
          .box { border: 1px solid #d5e4f2; border-radius: 8px; padding: 14px; margin: 16px 0; background: #f4f8fc; }
          table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
          th { background: #0f3d7c; color: #fff; padding: 9px; text-align: left; }
          td { border-bottom: 1px solid #d5e4f2; padding: 8px; }
          .totales { margin-top: 18px; text-align: right; font-size: 14px; }
          .total-final { font-size: 18px; color: #0f3d7c; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <span class="tag">MGI S.A.C.</span>
            <h2 style="margin:8px 0 2px;">Mantenimiento y Gestión Industrial S.A.C.</h2>
            <small>Servicios Técnicos Industriales, Repuestos y Alquiler de Equipos</small>
          </div>
          <div style="text-align:right;">
            <h2 style="margin:0; color:#f6c21a;">COTIZACIÓN</h2>
            <strong>${cot.numeroCotizacion}</strong><br/>
            <small>Estado: ${cot.estado}</small>
          </div>
        </div>

        <div class="box">
          <strong>Cliente:</strong> ${cot.clienteNombre} (${cot.clienteDocumento})<br/>
          <strong>Emisión:</strong> ${cot.fechaEmision} &nbsp;|&nbsp; <strong>Vencimiento:</strong> ${cot.fechaVencimiento}<br/>
          <strong>Condiciones:</strong> ${cot.condicionesComerciales || 'Según acuerdo comercial'}
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Tipo</th>
              <th>Descripción</th>
              <th style="text-align:center;">Cant.</th>
              <th style="text-align:center;">Días</th>
              <th style="text-align:right;">P. Unit.</th>
              <th style="text-align:right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${filas || '<tr><td colspan="7">Detalle consolidado en propuesta</td></tr>'}</tbody>
        </table>

        <div class="totales">
          <div>Subtotal: <strong>S/ ${Number(cot.subtotal).toFixed(2)}</strong></div>
          <div>IGV (18%): <strong>S/ ${Number(cot.igv).toFixed(2)}</strong></div>
          <div class="total-final">Total: S/ ${Number(cot.total).toFixed(2)}</div>
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
      </html>
    `;

    this.abrirVentanaImpresion(html);
  }

  imprimirComprobante(comp: Comprobante) {
    const c: any = comp;

    const tipo = String(c.tipoComprobante ?? '').replace('_', ' ');
    const serieNumero =
      c.serieNumero ??
      (c.serie ? `${c.serie}-${String(c.numeroCorrelativo ?? '').padStart(8, '0')}` : '-');
    const cliente = c.clienteNombre ?? c.razonSocialReceptor ?? '-';
    const documento = c.clienteDocumento ?? c.rucDniReceptor ?? '-';
    const referencia = c.numeroVenta || c.numeroContrato || '-';
    const fecha = c.fechaEmision ? new Date(c.fechaEmision).toLocaleString('es-PE') : '-';

    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>${tipo} ${serieNumero}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #10243e; padding: 28px; }
          .cabecera { display: flex; justify-content: space-between; border-bottom: 4px solid #f6c21a; padding-bottom: 16px; }
          .recuadro { border: 2px solid #0f3d7c; border-radius: 10px; padding: 14px 20px; text-align: center; background: #e8f6fd; }
          .datos { margin: 18px 0; padding: 14px; border: 1px solid #d5e4f2; border-radius: 8px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th { background: #0f3d7c; color: #fff; padding: 10px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #d5e4f2; }
          .totales { text-align: right; margin-top: 18px; font-size: 15px; }
        </style>
      </head>
      <body>
        <div class="cabecera">
          <div>
            <h2 style="margin:0; color:#0f3d7c;">MANTENIMIENTO Y GESTIÓN INDUSTRIAL S.A.C.</h2>
            <p style="margin:4px 0;">Lima - Callao, Perú | Área de Facturación y Cobranzas</p>
          </div>
          <div class="recuadro">
            <strong style="color:#0f3d7c;">${tipo}</strong><br/>
            <span style="font-size:18px; font-weight:800;">${serieNumero}</span>
          </div>
        </div>

        <div class="datos">
          <strong>Cliente / Razón Social:</strong> ${cliente}<br/>
          <strong>RUC / DNI:</strong> ${documento}<br/>
          <strong>Referencia:</strong> ${referencia}<br/>
          <strong>Fecha de Emisión:</strong> ${fecha}
        </div>

        <table>
          <thead>
            <tr>
              <th>Concepto Facturado</th>
              <th style="text-align:right;">Subtotal</th>
              <th style="text-align:right;">IGV (18%)</th>
              <th style="text-align:right;">Importe Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Operación ${referencia} - MGI S.A.C.</td>
              <td style="text-align:right;">S/ ${Number(c.subtotal).toFixed(2)}</td>
              <td style="text-align:right;">S/ ${Number(c.igv).toFixed(2)}</td>
              <td style="text-align:right;"><strong>S/ ${Number(c.total).toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="totales">
          <div>Op. Gravada: <strong>S/ ${Number(c.subtotal).toFixed(2)}</strong></div>
          <div>IGV (18%): <strong>S/ ${Number(c.igv).toFixed(2)}</strong></div>
          <div style="font-size:18px; color:#0f3d7c; margin-top:6px;">
            Importe Total: <strong>S/ ${Number(c.total).toFixed(2)}</strong>
          </div>
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
      </html>
    `;

    this.abrirVentanaImpresion(html);
  }

  private abrirVentanaImpresion(html: string) {
    const ventana = window.open('', '_blank', 'width=900,height=700');
    if (!ventana) return;
    ventana.document.open();
    ventana.document.write(html);
    ventana.document.close();
  }
}