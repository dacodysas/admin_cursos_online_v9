import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // 1. Obtenemos el token del localStorage
    const token = localStorage.getItem('token');

    // 2. Si el token existe, clonamos la petición e inyectamos el Bearer Token
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    // 3. Enviamos la petición y capturamos errores para depuración
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        
        // 🚫 ERROR 403: Forbidden (Spatie denegó el acceso)
        if (error.status === 403) {
          // 🚀 Agregamos log detallado para ver el mensaje real de Laravel en la consola (F12)
          console.error("❌ ERROR 403 - Detalles de Laravel:", error.error); 
          
          // Comentamos el alert temporalmente para que no bloquee tus pruebas
          // alert("NO TIENES PERMISOS PARA REALIZAR ESTA ACCIÓN"); 
        }

        // 🔑 ERROR 401: No autorizado / Token expirado
        if (error.status === 401) {
          console.error("⚠️ SESIÓN INVÁLIDA O EXPIRADA");
          
          // 🚀 Comentamos la redirección para que puedas ver los errores en la pestaña Network
          /*
          localStorage.removeItem('token');
          localStorage.removeItem('user'); 
          this.router.navigate(['/auth/login']);
          */
        }

        // Retornamos el objeto de error completo para inspección
        return throwError(() => error);
      })
    );
  }
}