import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // 1. Sacamos el permiso que requiere la ruta desde la configuración
    const requiredPermission = route.data['permission'] as string;

    // 2. Si no definimos permiso en la ruta, dejamos pasar (ej. Dashboard)
    if (!requiredPermission) {
      return true;
    }

    // 3. Usamos tu función hasPermission para validar
    if (this.authService.hasPermission(requiredPermission)) {
      return true;
    }

    // 4. Si no tiene permiso, lo mandamos al login o a una página de "No Autorizado"
    this.router.navigate(['/auth/login']);
    return false;
  }
}