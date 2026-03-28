import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, finalize, Observable } from 'rxjs';
import { AuthService } from '../../auth';
import { URL_SERVICIOS } from 'src/app/config/config';

@Injectable({
  providedIn: 'root'
})
export class AboutService {

  isLoading$: Observable<boolean>;
  isLoadingSubject: BehaviorSubject<boolean>;

  constructor(
    private http: HttpClient,
    public authservice: AuthService,
  ) { 
      this.isLoadingSubject = new BehaviorSubject<boolean>(false);
      this.isLoading$ = this.isLoadingSubject.asObservable();
  }


    uploadVideo(data:any,video_about_id:string){
      this.isLoadingSubject.next(true);
      let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
      let URL = URL_SERVICIOS+"/pages/about/upload_video/"+video_about_id;    
      return this.http.post(URL,data,{headers: headers}).pipe(
        finalize(() => this.isLoadingSubject.next(false))
      );
    }
  
    getAbout(parametro?: any): Observable<any> {
    // CAMBIO: Usar el Subject, no el Observable
    this.isLoadingSubject.next(true); 
  
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS + "/pages/about";
  
    return this.http.get(URL, { headers: headers }).pipe(
      // CAMBIO: Usar el Subject aquí también
      finalize(() => this.isLoadingSubject.next(false))
    );
  }
  
  
    register(data: any): Observable<any> {
      // 1. Activar el estado de carga (usa isLoadingSubject o isLoading$ según corresponda)
      this.isLoadingSubject.next(true);
  
      // 2. Configurar el Token de autorización
      let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
  
      // 3. Definir la URL de destino
      let URL = URL_SERVICIOS + "/pages/about";
  
      // 4. Realizar la petición POST enviando la data y los headers
      return this.http.post(URL, data, { headers: headers }).pipe(
        // 5. Desactivar el estado de carga al finalizar (éxito o error)
        finalize(() => this.isLoadingSubject.next(false))
      );
  }



}
