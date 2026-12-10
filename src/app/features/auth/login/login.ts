import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { finalize } from "rxjs";
import { AuthService } from "../../../core/services/auth.service";
import { ApiService } from "../../../core/services/api.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private router = inject(Router);

  vista = signal<"LOGIN" | "RECUPERAR" | "RESTABLECER">("LOGIN");
  correo = "";
  password = "";

  correoRecuperacion = "";
  tokenRecuperacion = "";
  nuevaPassword = "";

  verPassword = signal(false);
  verNuevaPassword = signal(false);

  cargando = signal(false);
  errorMensaje = signal("");
  infoMensaje = signal("");

  onSubmit() {
    this.errorMensaje.set("");
    this.infoMensaje.set("");
    this.cargando.set(true);

    this.authService
      .login(this.correo, this.password)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (res) => {
          if (res.requiereCambioPassword) {
            this.router.navigate(["/dashboard"], {
              queryParams: { cambiarClave: "1" },
            });
          } else {
            this.router.navigate(["/dashboard"]);
          }
        },
        error: (err) => {
          if (err.status === 0) {
            this.errorMensaje.set(
              "No hay conexión con el servidor (verifica Spring Boot en el puerto 8080).",
            );
          } else {
            this.errorMensaje.set(
              err.error?.mensaje || "Correo o contraseña incorrectos",
            );
          }
        },
      });
  }

  solicitarRecuperacion() {
    this.errorMensaje.set("");
    this.infoMensaje.set("");
    this.cargando.set(true);

    this.apiService
      .recuperarPassword(this.correoRecuperacion)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (res) => {
          this.tokenRecuperacion = res.tokenRecuperacion || "";
          this.infoMensaje.set(
            res.mensaje || "Token generado. Ingresa tu nueva contraseña.",
          );
          this.verNuevaPassword.set(false);
          this.vista.set("RESTABLECER");
        },
        error: (err) => {
          this.errorMensaje.set(
            err.error?.mensaje || "No se pudo procesar la recuperación",
          );
        },
      });
  }

  confirmarRestablecimiento() {
    this.errorMensaje.set("");
    this.infoMensaje.set("");
    this.cargando.set(true);

    this.apiService
      .restablecerPassword(this.tokenRecuperacion, this.nuevaPassword)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (res) => {
          this.infoMensaje.set(
            res.mensaje || "Contraseña restablecida. Ya puedes iniciar sesión.",
          );
          this.password = "";
          this.nuevaPassword = "";
          this.verPassword.set(false);
          this.verNuevaPassword.set(false);
          this.vista.set("LOGIN");
        },
        error: (err) => {
          this.errorMensaje.set(
            err.error?.mensaje || "Token inválido o expirado",
          );
        },
      });
  }
}
