import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RoleService } from '../service/role.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RoleUserEditComponent } from '../role-user-edit/role-user-edit.component';

@Component({
  selector: 'app-role-details',
  templateUrl: './role-details.component.html',
  styleUrls: ['./role-details.component.scss']
})
export class RoleDetailsComponent implements OnInit {

  USERS: any[] = []; 
  roleId: any;
  isLoading: any = null;

  constructor(
    private route: ActivatedRoute, 
    public roleService: RoleService,
    private modalService: NgbModal,
    private cdr: ChangeDetectorRef 
  ) { }

  ngOnInit(): void {
    this.isLoading = this.roleService.isLoading$; 

    this.route.params.subscribe(params => {
      this.roleId = params['id'];
      if (this.roleId) {
        this.listUsersByRole();
      }
    });
  }

 listUsersByRole() {
  this.roleService.getUsers(this.roleId).subscribe({
    next: (resp: any) => {     
      if (resp.data && resp.data.length > 0) {        
      }

      this.USERS = resp.data || [];
      this.cdr.detectChanges();
    }
  });
}

  roleUserEdit(USER: any) {
    const modalRef = this.modalService.open(RoleUserEditComponent, { 
      size: 'lg', 
      centered: true,
      backdrop: 'static'
    });
    
    modalRef.componentInstance.userId = USER.id;
    modalRef.componentInstance.roleId = this.roleId; 
    modalRef.componentInstance.USER_SELECTED = USER; 

    // Al recibir el evento de éxito desde el modal
    modalRef.componentInstance.UserE.subscribe((resp: any) => {
      // 🚩 Refrescamos la lista completa desde el servidor para traer los nuevos permisos
      this.listUsersByRole();
    });
  }

  deleteUser(USER: any) {
    if (confirm(`¿Estás seguro de eliminar a ${USER.name} de este rol?`)) {
      this.roleService.deleteUser(this.roleId, USER.id).subscribe({
        next: () => {
          this.USERS = this.USERS.filter(item => item.id !== USER.id);
          this.cdr.detectChanges();
        }
      });
    }
  }
}