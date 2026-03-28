import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
//import { Toaster } from 'ngx-toast-notifications';
import { UserService } from '../service/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-add',
  templateUrl: './user-add.component.html',
  styleUrls: ['./user-add.component.scss']
})
export class UserAddComponent implements OnInit {

  @Output() UserC: EventEmitter<any> = new EventEmitter();

  name:any = null;
  surname:any = null;
  email:any = null;
  password:any = null;
  confirmation_password:any = null;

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
  }

  processAvatar($event:any){
    if($event.target.files[0].type.indexOf("image") < 0){
      //this.toaster.open({text: 'SOLAMENTE SE ACEPTAN IMAGENES', caption:'MENSAJE DE VALIDACIÓN',type: 'danger'})
      return;
    }
    this.FILE_AVATAR = $event.target.files[0];
    let reader = new FileReader();
    reader.readAsDataURL(this.FILE_AVATAR);
    reader.onloadend = () => this.IMAGEN_PREVISUALIZA = reader.result;
  }

  store() {
    if(!this.name || !this.surname || !this.email || !this.password || !this.confirmation_password || !this.FILE_AVATAR){
      this.toaster.error("NECESITAS LLENAR TODOS LOS CAMPOS", 'MENSAJE VALIDACIÓN' );
      return;
    }
    if(this.password != this.confirmation_password){
      this.toaster.error("LAS CONTRASEÑAS NO SON IGUALES", 'MENSAJE VALIDACIÓN');
      return;
    }

    let formData = new FormData();
    formData.append("name",this.name);
    formData.append("surname",this.surname);
    formData.append("email",this.email);
    formData.append("password",this.password);

    // 🔴 CAMBIO 1: Lógica excluyente basada en el switch "is_instructor"
    // Si el switch está activo, asigna 'Profesor', de lo contrario 'Administrador'
    const role_to_assign = this.is_instructor ? 'Profesor' : 'Administrador';
    formData.append("role_name", role_to_assign);

    // 🔴 CAMBIO 2: Enviamos datos adicionales solo si es Profesor
    if (this.is_instructor) {
      formData.append("is_instructor", "1");
      formData.append("profesion", this.profesion);
      formData.append("description", this.description);
    } else {
      formData.append("is_instructor", "0");
    }

    formData.append("type_user", "1");
    formData.append("imagen", this.FILE_AVATAR);

    this.userService.register(formData).subscribe((resp:any) => {
      console.log(resp);
      this.UserC.emit(resp.user);
      this.toaster.success("EL USUARIO SE REGISTRO CORRECTAMENTE", "INFORME");
      this.modal.close();
    });
  }
}
