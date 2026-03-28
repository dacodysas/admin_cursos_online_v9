import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from '../../auth';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor(
    private http: HttpClient,
    public authService: AuthService,
  ) { }

  /**
   * Extrae los datos de Usuarios, Categorías, Cursos y Ventas.
   * La URL incluye /api/ para coincidir con la configuración de rutas de Laravel.
   */
  getConfigDashboard() {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.authService.token
    });
    
    const URL = URL_SERVICIOS + "/dashboard/admin_config"; 
    
    return this.http.get<any>(URL, { headers: headers });
  }
}