import { Component, OnInit } from '@angular/core';
import { CourseService } from '../service/course.service';
import { ToastrService } from 'ngx-toastr';
//import { Toaster } from 'ngx-toast-notifications';

@Component({
  selector: 'app-course-add',
  templateUrl: './course-add.component.html',
  styleUrls: ['./course-add.component.scss']
})
export class CourseAddComponent implements OnInit {

  subcategories:any = [];
  subcategories_back:any = [];
  categories:any = [];
  instructores:any = [];

  isLoading:any;
  FILE_PORTADA:any = null;
  IMAGEN_PREVISUALIZA:any = null;

  text_requirements:any = null;
  requirements:any = [];
  text_what_is_for:any = null;
  what_is_fors:any = [];

  title:string = '';
  subtitle:string = '';
  precio_usd:number = 0;
  precio_cop:number = 0;
  description:any = "<p>Hello, world!</p>";
  categorie_id:any = null;
  sub_categorie_id:any = null;
  user_id:any = null;
  level:any = null;
  idioma:any = null;
  // who_is_it_for
  constructor(
    public courseService: CourseService,
    public toaster: ToastrService,
  ) { }

  ngOnInit(): void {
    this.isLoading = this.courseService.isLoading$;
    this.courseService.lisConfig().subscribe((resp:any) => {
      console.log(resp);
      this.subcategories = resp.subcategories;
      this.categories = resp.categories;
      this.instructores = resp.instructores;
    })
  }

  selectCategorie(event:any){
    let VALUE = event.target.value;
    //console.log(VALUE);
    this.subcategories_back = this.subcategories.filter((item:any) => item.categorie_id == VALUE);
  }

  addRequirements(){
    if(!this.text_requirements){
      this.toaster.error('NECESITAS INGRESAR UN REQUERIMIENTO', 'VALIDACION');
      return;
    }
    this.requirements.push(this.text_requirements);
    this.text_requirements = null;
  }
  addWhatIsFor(){
    if(!this.text_what_is_for){
      this.toaster.error('NECESITAS INGRESAR UNA PERSONA DIRIGIDA', 'VALIDACION');
      return;
    }
    this.what_is_fors.push(this.text_what_is_for);
    this.text_what_is_for = null;
  }
  removeRequirement(index:number){
    this.requirements.splice(index,1);
  }
  removeWhatIsFor(index:number){
    this.what_is_fors.splice(index,1);
  }
  public onChange(event: any) {
    this.description = event.editor.getData();
  }

  save(){
    //console.log(this.description);
    if(!this.title ||
      !this.subtitle ||      
      !this.precio_cop ||
      !this.categorie_id ){
        this.toaster.error("NECESITAS LLENAR TODOS LOS CAMPOS DEL FORMULARIO", 'VALIDACION');
        return;
    }
    let formData = new FormData();
    formData.append("title",this.title);
    formData.append("subtitle",this.subtitle);
    formData.append("precio_usd",this.precio_usd+"");
    formData.append("precio_cop",this.precio_cop+"");
    formData.append("categorie_id",this.categorie_id);
    
     if(this.sub_categorie_id){
        formData.append("sub_categorie_id", this.sub_categorie_id);
    }
    formData.append("description",this.description);
    formData.append("level",this.level);
    formData.append("idioma",this.idioma);
    formData.append("user_id",this.user_id);
    formData.append("portada",this.FILE_PORTADA);
    formData.append("requirements",this.requirements);
    formData.append("who_is_it_for",this.what_is_fors);

    this.courseService.registerCourses(formData).subscribe((resp:any) => {
      console.log(resp);
      if(resp.message == 403){
        this.toaster.error(resp.message_text, 'VALIDACION');
        return;
      }else{
        this.toaster.success("EL CURSOS SE HA CREADO CON EXITO", 'VALIDCION');
        this.title = '';
        this.subtitle = '';
        this.precio_usd = 0;
        this.precio_cop = 0;
        this.categorie_id = null;
        this.sub_categorie_id = null;
        this.description = null;
        this.level = null;
        this.idioma = null;
        this.user_id = null;
        this.FILE_PORTADA = null;
        this.requirements = [];
        this.what_is_fors = [];
        this.IMAGEN_PREVISUALIZA = null;
        return;
      }
    });
  }

  processFile($event:any){
    if($event.target.files[0].type.indexOf("image") < 0){
      this.toaster.error('SOLAMENTE SE ACEPTAN IMAGENES', 'MENSAJE DE VALIDACIÓN')
      return;
    }
    this.FILE_PORTADA = $event.target.files[0];
    let reader = new FileReader();
    reader.readAsDataURL(this.FILE_PORTADA);
    reader.onloadend = () => this.IMAGEN_PREVISUALIZA = reader.result;
    this.courseService.isLoadingSubject.next(true);
    setTimeout(() => {
      this.courseService.isLoadingSubject.next(false);
    }, 50);

  }

  // 🔴 Función para calcular en tiempo real
  onPriceChange() {
    const tasaAproximada = 3700; // Puedes obtener esta tasa del ngOnInit si deseas
    if (this.precio_cop && this.precio_cop > 0) {
      this.precio_usd = parseFloat((this.precio_cop / tasaAproximada).toFixed(2));
    } else {
      this.precio_usd = 0;
    }
  }
}
