import { ChangeDetectorRef, Component } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AboutService } from './service/about.service';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent {
 isLoading: any;
  
  // Variables del formulario
  title: string = '';
  subtitle: string = '';
  history: string = '';
  about_title: string = '';
  about_text: string = '';
  mission_title: string = '';
  mission_text: string = '';
  vision_title: string = '';
  vision_text: string = '';  

  // Redes Sociales
  facebook_url: any = null;
  instagram_url: any = null;
  youtube_url: any = null;
  video_about_id:any;

  // Imágenes
  IMAGEN_PREVISUALIZA_HERO: any = "./assets/media/svg/avatars/blank.svg";
  FILE_HERO: any = null;
  IMAGEN_PREVISUALIZA_SIDE: any = "./assets/media/svg/avatars/blank.svg";
  FILE_SIDE: any = null;

  // Video y Selección
  abouts_id: any;
  about_selected: any = null;
  video_about: any = null;
  link_video_about: any = null;

  isUploadVideo: Boolean = false;

  constructor(
    public aboutService: AboutService,
    public toaster: ToastrService,
    public activedRoute: ActivatedRoute,
    public sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void {
    this.isLoading = this.aboutService.isLoading$;
    
    // LÓGICA IDÉNTICA A COURSE:
    // 1. Llamamos a una configuración inicial (aunque esté vacía en el backend por ahora)
    this.aboutService.getAbout().subscribe((resp: any) => {
      console.log(resp);
      // Aquí cargarías listas si las tuvieras (como categorías en course)
      
      // 2. Ejecutamos la carga del registro específico
      this.getAbout(this.abouts_id);
    });
    
    // 3. Obtenemos el ID de los parámetros de la URL
    this.activedRoute.params.subscribe((resp: any) => {
      this.abouts_id = resp.id;
    });
  }

  getAbout(about_id: string) {
    this.aboutService.getAbout(about_id).subscribe((resp: any) => {
      console.log(resp);
      // Usamos la misma lógica de asignación 'course_selected'
      this.about_selected = resp.about; 

      this.video_about_id = this.about_selected.id; 
      this.title = this.about_selected.title;
      this.subtitle = this.about_selected.subtitle;
      this.history = this.about_selected.history || '';
      this.about_title = this.about_selected.about_title || '';
      this.about_text = this.about_selected.about_text || '';
      this.mission_title = this.about_selected.mission_title || ''; 
      this.mission_text = this.about_selected.mission_text || ''; 
      this.vision_title = this.about_selected.vision_title || '';
      this.vision_text = this.about_selected.vision_text || '';          

      if (this.about_selected.social_media) {
        this.facebook_url = this.about_selected.social_media.facebook || '';
        this.instagram_url = this.about_selected.social_media.instagram || '';
        this.youtube_url = this.about_selected.social_media.youtube || '';
      }

      if (this.about_selected.hero_image_url) {
        this.IMAGEN_PREVISUALIZA_HERO = this.formatUrl(this.about_selected.hero_image_url);
      }
      if (this.about_selected.side_image_url) {
        this.IMAGEN_PREVISUALIZA_SIDE = this.formatUrl(this.about_selected.side_image_url);
      }

      if (this.about_selected.vimeo_id) {
        this.link_video_about = "https://player.vimeo.com/video/" + this.about_selected.vimeo_id;
      }

      this.cdr.detectChanges();
    });
  }

  formatUrl(url: string) {
    if (url.startsWith('data:') || url.startsWith('http')) return url;
    return URL_SERVICIOS.replace('/api', '') + "/storage/" + url;
  }

  processFile($event: any, type: string) {
    const file = $event.target.files[0];
    if (!file || file.type.indexOf("image") < 0) {
      this.toaster.error("SOLO SE ADMITEN IMÁGENES", "VALIDACIÓN");
      return;
    }

    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      if (type === 'HERO') {
        this.FILE_HERO = file;
        this.IMAGEN_PREVISUALIZA_HERO = reader.result;
      } else {
        this.FILE_SIDE = file;
        this.IMAGEN_PREVISUALIZA_SIDE = reader.result;
      }
      this.cdr.detectChanges();
    };
  }

  public onChange(event: any, field: string) {
    const data = event.editor.getData();
    
    // Esto asigna el valor al campo correspondiente (ej: this['mission_text'] = data)
    (this as any)[field] = data;
    
    console.log(`Campo ${field} actualizado:`, data);
}
  // public onChange(event: any) {
  //   this.history = event.editor.getData();
  // }  

 store() {
    // 1. VALIDACIÓN DE CAMPOS OBLIGATORIOS
    if(!this.title || 
       !this.subtitle) {
        this.toaster.error("NECESITAS LLENAR LOS CAMPOS PRINCIPALES DEL FORMULARIO", 'VALIDACION');
        return;
    }

    // 2. PREPARACIÓN DEL FORMDATA
    let formData = new FormData();
    formData.append("id", "1"); // ID fijo según tu lógica original
    formData.append("title", this.title);
    formData.append("subtitle", this.subtitle);
    formData.append("history", this.history || '');
    formData.append("about_title", this.about_title || '');
    formData.append("about_text", this.about_text || '');
    formData.append("mission_title", this.mission_title || '');
    formData.append("mission_text", this.mission_text || '');
    formData.append("vision_title", this.vision_title || '');
    formData.append("vision_text", this.vision_text || '');
    
     

    const social = { facebook: this.facebook_url || '', instagram: this.instagram_url || '', youtube: this.youtube_url };
    formData.append("social_media", JSON.stringify(social));

    // Archivos
    if (this.FILE_HERO) {
        formData.append("hero_image", this.FILE_HERO);
    }
    if (this.FILE_SIDE) {
        formData.append("side_image", this.FILE_SIDE);
    }

    // 3. PETICIÓN AL SERVICIO
    this.aboutService.register(formData).subscribe((resp: any) => {
        console.log(resp);
        this.toaster.success("SE ACTUALIZO CORRECTAMENTE SU CRUD QUIENES SOMOS", 'VALIDACION');
    });
  } 
  //para la carga de videos
   uploadVideo(){
      // VALIDACIÓN: Si la variable del archivo está vacía o es nula
    if (!this.video_about) {
      this.toaster.warning("POR FAVOR, SELECCIONA UN ARCHIVO DE VIDEO PRIMERO", "ADVERTENCIA");
      return; // Detiene la ejecución para que no llame al servicio
    }
    if (!this.video_about_id) {
        this.video_about_id = 1; 
    }
    let formData = new FormData();
    formData.append("video",this.video_about);
    console.log(this.video_about);
    
    this.isUploadVideo = true;
    this.aboutService.uploadVideo(formData,this.video_about_id).subscribe((resp:any) => {
      this.isUploadVideo = false;
      console.log(resp);
      this.link_video_about = resp.link_video;
    })
  }

  urlVideo(){
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.link_video_about);
  }

  processVideo($event:any){
    if($event.target.files[0].type.indexOf("video") < 0){
      this.toaster.error('SOLAMENTE SE ACEPTAN VIDEOS','MENSAJE DE VALIDACIÓN')
      return;
    }
    this.video_about = $event.target.files[0];
  }
    
}
