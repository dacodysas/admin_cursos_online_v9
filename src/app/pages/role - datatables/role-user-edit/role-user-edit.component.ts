import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { RoleService } from '../service/role.service'; // Ajusta la ruta si es necesario

@Component({
  selector: 'app-role-user-edit',
  templateUrl: './role-user-edit.component.html',
  styleUrls: ['./role-user-edit.component.scss']
})
export class RoleUserEditComponent implements OnInit {

  // 🚩 ESTAS SON LAS QUE FALTAN:
  @Input() userId: any;
  @Input() roleId: any;
  permissionsLoaded: boolean = false;
  
  // Las que ya tenías:
  @Input() USER_SELECTED: any; 
  @Input() selected_permissions: any[] = [];
  
  all_permissions: any[] = []; // Lista total de permisos del sistema
  //selected_permissions: string[] = []; // Nombres de los permisos que el usuario ya tiene

  constructor(
    public modal: NgbActiveModal,
    private roleService: RoleService,
    private cdr: ChangeDetectorRef
  ) { }

  // role-user-edit.component.ts

ngOnInit(): void {
    this.loadConfig(); 
    
    if (this.roleId && this.userId) {
        this.roleService.getRole(this.roleId).subscribe({
            next: (role: any) => {
                const user = role.users.find((u: any) => u.id == this.userId);
                if (user) {
                    this.USER_SELECTED = user;
                    
                    // Llenamos el array con los nombres (strings)
                    // Importante: Asegúrate de que p.name sea el string exacto
                    this.selected_permissions = user.permissions.map((p: any) => 
    (typeof p === 'object' ? p.name : p).trim() // El .trim() quita espacios fantasma
);

                    // 🚩 3. LA CLAVE: Forzamos a Angular a refrescar la vista
                    this.cdr.detectChanges(); 
                    
                    console.log("Checks actualizados en el HTML:", this.selected_permissions);
                }
            }
        });
    }
}

  loadConfig() {
    this.roleService.config().subscribe((resp: any) => {
      // Si resp.permissions viene como lista de objetos, 
      // lo convertimos a una lista de nombres (texto)
      this.all_permissions = resp.permissions.map((p: any) => {
          return typeof p === 'object' ? p.name : p;
      });
    });
  }

  
  // Esta función marca o desmarca el permiso al hacer clic
 togglePermission(perm: string) {
    if (this.selected_permissions.includes(perm)) {
        this.selected_permissions = this.selected_permissions.filter(p => p !== perm);
    } else {
        this.selected_permissions.push(perm);
    }
}

  store() {
      console.log("¡Ahora sí estamos guardando!");
      
      const data = {
          permissions: this.selected_permissions
      };

      this.roleService.updateUserPermissions(this.USER_SELECTED.id, data).subscribe({
          next: (resp: any) => {
              console.log("Servidor dice:", resp);
              // CERRAMOS el modal SOLO cuando el servidor confirme el éxito
              this.modal.close(true); 
          },
          error: (err: any) => {
              console.error("Error real:", err);
              alert("Error al guardar en el servidor");
          }
      });
  }

  fetchUserDirectly() {
    // El hijo le pregunta directamente a la API
    this.roleService.getRole(this.roleId).subscribe({
        next: (role: any) => {
            const user = role.users.find((u: any) => u.id == this.userId);
            if (user) {
                this.USER_SELECTED = user;
                // Mapeamos los permisos directo de la base de datos
                this.selected_permissions = user.permissions ? user.permissions.map((p: any) => 
                    typeof p === 'object' ? p.name : p
                ) : [];
                
                console.log("¡Éxito! El hijo cargó directamente estos permisos:", this.selected_permissions);
            }
        },
        error: (err) => console.error("Error cargando datos en el hijo:", err)
    });
}

// En role-user-edit.component.ts
isPermissionSelected(perm: any): boolean {
  if (!this.selected_permissions || this.selected_permissions.length === 0) return false;

  const nameToSearch = (typeof perm === 'object' ? perm.name : perm);
  
  const found = this.selected_permissions.some(p => {
    const selectedName = (typeof p === 'object' ? p.name : p);
    return selectedName === nameToSearch;
  });

  if (found) {
    console.log("✅ Coincidencia encontrada para:", nameToSearch);
  }

  return found;
}
}