import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const rolesPermitidos: string[] = route.data?.['roles'] || [];
  const rolUsuario = (authService.usuarioActual()?.rol || '').toLowerCase();

  if (rolesPermitidos.length === 0) return true;

  const autorizado = rolesPermitidos.some((r) => rolUsuario.includes(r.toLowerCase()));
  return autorizado ? true : router.createUrlTree(['/dashboard']);
};