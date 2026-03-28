import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, finalize } from 'rxjs';
import { AuthService } from '../../auth';
import { URL_SERVICIOS } from 'src/app/config/config';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  isLoading$: Observable<boolean>;
  isLoadingSubject: BehaviorSubject<boolean>;
  
  // 🔴 CAMBIO: Variable pública para que el HTML construya la ruta completa del archivo
  public url_servicios: string = URL_SERVICIOS; 

  constructor(
    private http: HttpClient,
    public authservice: AuthService,
  ) {
    this.isLoadingSubject = new BehaviorSubject<boolean>(false);
    this.isLoading$ = this.isLoadingSubject.asObservable();
  }

  // 🔴 OPTIMIZACIÓN: Getter centralizado para el Token. Se acabó el repetir código
  get headers() {
    return new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
  }

  /* --- MÉTODOS DE CURSOS --- */

  listCourse(search: any, state: any) {
    this.isLoadingSubject.next(true);
    let LINK = "?T=";
    if (search) LINK += "&search=" + search;
    if (state) LINK += "&state=" + state;
    
    // 🔴 CAMBIO: Uso de Template Literals para rutas más limpias
    return this.http.get(`${URL_SERVICIOS}/course${LINK}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  lisConfig() {
    this.isLoadingSubject.next(true);
    return this.http.get(`${URL_SERVICIOS}/course/config`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  showCourse(course_id: any) {
    this.isLoadingSubject.next(true);
    return this.http.get(`${URL_SERVICIOS}/course/${course_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  registerCourses(data: any) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  uploadVideo(data: any, courses_id: string) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course/upload_video/${courses_id}`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  updateCourses(data: any, course_id: string) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course/${course_id}`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  deleteCourses(course_id: any) {
    this.isLoadingSubject.next(true);
    return this.http.delete(`${URL_SERVICIOS}/course/${course_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  /* --- SECCIONES Y CLASES --- */

  lisSections(course_id: any) {
    this.isLoadingSubject.next(true);
    return this.http.get(`${URL_SERVICIOS}/course-section?course_id=${course_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  registerSection(data: any) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course-section`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  updateSection(data: any, section_id: string) {
    this.isLoadingSubject.next(true);
    return this.http.put(`${URL_SERVICIOS}/course-section/${section_id}`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  deleteSection(section_id: any) {
    this.isLoadingSubject.next(true);
    return this.http.delete(`${URL_SERVICIOS}/course-section/${section_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  lisClases(course_section_id: any) {
    this.isLoadingSubject.next(true);
    return this.http.get(`${URL_SERVICIOS}/course-clases?course_section_id=${course_section_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  registerClase(data: any) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course-clases`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  uploadVideoClase(data: any, course_clase_id: string) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course-clases/upload_video/${course_clase_id}`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  updateClase(data: any, section_id: string) {
    this.isLoadingSubject.next(true);
    return this.http.put(`${URL_SERVICIOS}/course-clases/${section_id}`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  deleteClase(section_id: any) {
    this.isLoadingSubject.next(true);
    return this.http.delete(`${URL_SERVICIOS}/course-clases/${section_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  /* --- ARCHIVOS DE CLASE --- */

  registerClaseFile(data: any) {
    this.isLoadingSubject.next(true);
    return this.http.post(`${URL_SERVICIOS}/course-clases-file`, data, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }

  deleteClaseFile(course_clase_file_id: any) {
    this.isLoadingSubject.next(true);
    // 🔴 CORRECCIÓN: URL dinámica para eliminar archivos específicos
    return this.http.delete(`${URL_SERVICIOS}/course-clases-file/${course_clase_file_id}`, { headers: this.headers }).pipe(
      finalize(() => this.isLoadingSubject.next(false))
    );
  }
}