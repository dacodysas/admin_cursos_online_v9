import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { RoleService } from '../service/role.service';

@Component({
  selector: 'app-role-edit',
  templateUrl: './role-edit.component.html',
})
export class RoleEditComponent implements OnInit {
  @Input() id: number; // Recibe el ID del rol desde el componente padre
  
  name: string = '';
  permissions: any[] = []; // Lista de permisos seleccionados
  all_permissions: any[] = []; // Todos los permisos que existen

  constructor(
    public activeModal: NgbActiveModal,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    // 1. Cargamos la configuración de permisos (necesitas este método en tu service)
    this.roleService.config().subscribe((resp: any) => {
      this.all_permissions = resp.permissions;
      
      // 2. Cargamos los datos actuales del rol para "rellenar" el formulario
      this.roleService.getRole(this.id).subscribe((role: any) => {
        this.name = role.name;
        // Mapeamos solo los nombres de los permisos que ya tiene el rol
        this.permissions = role.permissions.map((p: any) => p.name);
      });
    });
  }

  // Función para agregar/quitar permisos del array al hacer clic en los checkboxes
  addPermission(perm: string) {
    const index = this.permissions.indexOf(perm);
    if (index === -1) {
      this.permissions.push(perm);
    } else {
      this.permissions.splice(index, 1);
    }
  }

  store() {
    const data = {
      name: this.name,
      permissions: this.permissions
    };

    this.roleService.updateRole(this.id, data).subscribe((resp: any) => {
      this.activeModal.close('success'); // Cerramos el modal avisando éxito
    });
  }
}