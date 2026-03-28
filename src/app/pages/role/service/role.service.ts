import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, finalize, catchError } from 'rxjs/operators';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/modules/auth';

// Interfaces
export interface IRoleModel {
  id: number;
  name: string;
  permissions: any[];
  users?: any[];
}

export interface DataTablesResponse {
  data: IRoleModel[];
  recordsTotal?: number;
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  
  private readonly URL_ROLES = `${URL_SERVICIOS}/roles`;

  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor() { }

  configAll(): Observable<any> {
    return this.configAllPermissions();
  }

  config(): Observable<any> {
    return this.configAllPermissions();
  }

  configAllPermissions(): Observable<{ permissions: any[] }> {
    this.setLoading(true);
    const headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authService.token });
    return this.http.get<{ permissions: any[] }>(`${this.URL_ROLES}/config`, { headers }).pipe(
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  getRoles(): Observable<DataTablesResponse> {
    this.setLoading(true);
    return this.http.get<any>(this.URL_ROLES).pipe(
      map(resp => ({ data: resp.roles || [] })),
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  getRole(id: number | string): Observable<any> {
    this.setLoading(true);
    return this.http.get<any>(`${this.URL_ROLES}/${id}`).pipe(
      map(resp => {
        return {
          id: resp.role.id,
          name: resp.role.name,
          permissions: resp.role.permissions || resp.permissions || [],
          users: resp.users || [] 
        };
      }),
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  createRole(data: any): Observable<any> {
    this.setLoading(true);
    return this.http.post(this.URL_ROLES, data).pipe(
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  updateRole(id: number | string, data: any): Observable<any> {
    this.setLoading(true);
    return this.http.put(`${this.URL_ROLES}/${id}`, data).pipe(
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  deleteRole(id: number | string): Observable<any> {
    this.setLoading(true);
    return this.http.delete(`${this.URL_ROLES}/${id}`).pipe(
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  private setLoading(value: boolean): void {
    this.isLoadingSubject.next(value);
  }

  private handleError(error: any) {
    console.error('Error en RoleService:', error);
    return throwError(() => error);
  }

  /**
   * 🟢 CORRECCIÓN FINAL: Coincide con api/roles/users/{id}
   */
  getUsers(roleId: string | number, dataTablesParameters: any = {}) {
    this.setLoading(true);
    const url = `${URL_SERVICIOS}/roles/users/${roleId}`;

    return this.http.get(url, { params: dataTablesParameters }).pipe(
      map((resp: any) => {
        // Extraemos el array de usuarios (venga como resp.users o resp.data)
        const rawUsers = resp.users?.data || resp.data || resp.users || [];
        
        const processedUsers = rawUsers.map((user: any) => {
          // Si tiene avatar y no es link externo, le ponemos la URL del servidor
          if (user.avatar && !user.avatar.startsWith('http')) {
            const rootURL = URL_SERVICIOS.replace('/api', '');
            user.avatar = `${rootURL}/storage/${user.avatar}`;
          }
          return user;
        });

        return { data: processedUsers };
      }),
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  deleteUser(roleId: string | number, userId: string | number): Observable<any> {
    this.setLoading(true);
    return this.http.delete(`${this.URL_ROLES}/${roleId}/users/${userId}`).pipe(
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }

  updateUserPermissions(userId: any, data: any): Observable<any> {
    this.setLoading(true);
    const headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authService.token });
    const URL = `${URL_SERVICIOS}/users/${userId}/permissions`; 
    
    return this.http.post(URL, data, { headers: headers }).pipe(
      catchError(this.handleError),
      finalize(() => this.setLoading(false))
    );
  }
}