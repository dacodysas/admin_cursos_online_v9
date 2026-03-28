import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { RoleService } from '../service/role.service';

@Component({
  selector: 'app-role-user-edit',
  templateUrl: './role-user-edit.component.html',
  styleUrls: ['./role-user-edit.component.scss']
})
export class RoleUserEditComponent implements OnInit {

  @Input() userId: any;
  @Input() roleId: any;
  @Input() USER_SELECTED: any; 
  
  @Output() UserE: EventEmitter<any> = new EventEmitter();

  all_permissions: any[] = []; 
  selected_permissions: string[] = []; 

  constructor(
    public modal: NgbActiveModal,
    private roleService: RoleService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.selected_permissions = [];
    
    // CORRECCIÓN: Envolvemos la carga en un timeout de 0ms.
    // Esto mueve la ejecución al final de la cola y evita el error ExpressionChangedAfterItHasBeenChecked
    setTimeout(() => {
      this.loadData();
    }, 0);
  }

  loadData() {
    this.roleService.config().subscribe((resp: any) => {
      this.all_permissions = resp.permissions.map((p: any) => {
        return (typeof p === 'object' ? p.name : p).toString().trim();
      });

      if (this.USER_SELECTED && this.USER_SELECTED.permissions) {
        this.mapSelectedPermissions(this.USER_SELECTED.permissions);
      } else if (this.userId) {
        this.roleService.getRole(this.roleId).subscribe((role: any) => {
          const user = role.users.find((u: any) => u.id == this.userId);
          if (user && user.permissions) {
            this.mapSelectedPermissions(user.permissions);
          }
        });
      }
      this.cdr.detectChanges();
    });
  }

  mapSelectedPermissions(permissions: any[]) {
    this.selected_permissions = permissions.map((p: any) => {
      return (typeof p === 'object' ? p.name : p).toString().trim();
    });
    
    this.cdr.detectChanges();
  }

  isPermissionSelected(permName: any): boolean {
    if (!this.selected_permissions) return false;
    const name = (typeof permName === 'object' ? permName.name : permName).toString().trim();
    return this.selected_permissions.includes(name);
  }

  togglePermission(perm: string) {
    const index = this.selected_permissions.indexOf(perm);
    if (index > -1) {
      this.selected_permissions.splice(index, 1);
    } else {
      this.selected_permissions.push(perm);
    }
    this.cdr.detectChanges();
  }

  store() {
    const idActual = this.userId || this.USER_SELECTED?.id;
    const data = { permissions: this.selected_permissions };

    this.roleService.updateUserPermissions(idActual, data).subscribe({
      next: (resp: any) => {
        this.UserE.emit(resp); 
        this.modal.close(true);
      },
      error: (err: any) => {
        console.error("Error al guardar:", err);
      }
    });
  }
}