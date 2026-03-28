import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
//import { Toaster } from 'ngx-toast-notifications';
import { UserService } from '../service/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-edit',
  templateUrl: './user-edit.component.html',
  styleUrls: ['./user-edit.component.scss']
})
export class UserEditComponent implements OnInit {

  @Input() user:any;

  @Output() UserE: EventEmitter<any> = new EventEmitter();

  name:any = null;
  surname:any = null;
  email:any = null;
  password:any = null;
  confirmation_password:any = null;
  state:any = 1;
  //is_instructor:any = null;
  //profesion: any = null;
  //description: any = null;
  
  is_instructor: boolean = false;   
  profesion: string = '';
  description: string = '';

  IMAGEN_PREVISUALIZA:any = "./assets/media/avatars/300-6.jpg";
  FILE_AVATAR:any = null;

  isLoading:any;
  constructor(
    public userService: UserService,
    public toaster:ToastrService,
    public modal: NgbActiveModal,
  ) { }

  ngOnInit(): void {
    this.isLoading = this.userService.isLoading$;
    this.name = this.user.name;
    this.surname = this.user.surname;
    this.email = this.user.email;
    this.state = this.user.state;
    this.IMAGEN_PREVISUALIZA = this.user.avatar;
    this.is_instructor = this.user.is_instructor;
    this.profesion = this.user.profesion;
    this.description = this.user.description;
  }

  processAvatar($event:any){
    if($event.target.files[0].type.indexOf("image") < 0){
      this.toaster.error('SOLAMENTE SE ACEPTAN IMAGENES', 'MENSAJE DE VALIDACIÓN')
      return;
    }
    this.FILE_AVATAR = $event.target.files[0];
    let reader = new FileReader();
    reader.readAsDataURL(this.FILE_AVATAR);
    reader.onloadend = () => this.IMAGEN_PREVISUALIZA = reader.result;
  }

  store() {
  if(!this.name || !this.surname || !this.email){
    this.toaster.error("NECESITAS LLENAR TODOS LOS CAMPOS", 'MENSAJE DE VALIDACIÓN');
    return;
  }
  if(this.password){
    if(this.password != this.confirmation_password){
      this.toaster.error("LAS CONTRASEÑAS NO SON IGUALES", 'MENSAJE DE VALIDACIÓN');
      return;
    }
  }

  let formData = new FormData();
  formData.append("name",this.name);
  formData.append("surname",this.surname);
  formData.append("email",this.email);
  formData.append("state",this.state);

  // 🔴 CAMBIO 1: Definición del Rol Excluyente
  // Al igual que en el ADD, determinamos el rol basado en el switch
  const role_to_assign = this.is_instructor ? 'Profesor' : 'Administrador';
  formData.append("role_name", role_to_assign);

  // 🔴 CAMBIO 2: Lógica de Instructor mejorada
  // Enviamos siempre el is_instructor (1 o 0) y los datos si existen
  formData.append("is_instructor", this.is_instructor ? "1" : "0");
  
  if(this.is_instructor){
    formData.append("profesion", this.profesion);
    // Nota: Asegúrate de que en el TS la variable se llame 'description' o 'description' 
    // para que coincida con tu declaración.
    formData.append("description", this.description); 
  }

  if(this.password){
    formData.append("password",this.password);
  }
  if(this.FILE_AVATAR){
    formData.append("imagen",this.FILE_AVATAR);
  }

  this.userService.update(formData, this.user.id).subscribe((resp:any) => {
    console.log(resp);
    this.UserE.emit(resp.user);
    this.toaster.success("EL USUARIO SE ACTUALIZÓ CORRECTAMENTE", 'AVISO');
    this.modal.close();
  })
}

  isInstructor(){
    this.is_instructor = !this.is_instructor;
  }
}
