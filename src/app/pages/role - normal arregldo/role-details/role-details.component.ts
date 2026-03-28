import { Component, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { IRoleModel, RoleService } from '../service/role.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RoleUserEditComponent } from '../role-user-edit/role-user-edit.component';

@Component({
  selector: 'app-role-details',
  templateUrl: './role-details.component.html',
  styleUrls: ['./role-details.component.scss']
})
export class RoleDetailsComponent implements OnInit {

  role$: Observable<IRoleModel>;
  roleId: string;
  
  // Lógica de carga
  users: any[] = []; 
  isLoading: boolean = false; 

  constructor(
    private route: ActivatedRoute, 
    private apiService: RoleService,
    private modalService: NgbModal,
    private cdr: ChangeDetectorRef 
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.roleId = params['id'];
      this.loadData();
    });
  }

  loadData() {
    this.isLoading = true; // Iniciamos el spinner
    this.role$ = this.apiService.getRole(this.roleId);

    // Traemos los usuarios como lo hace tu TS de usuarios original
    this.apiService.getUsers(this.roleId, { start: 0, length: 100 }).subscribe({
      next: (resp: any) => {
        this.users = resp.data || []; // Asignamos los datos
        this.isLoading = false; // Apagamos spinner
        this.cdr.detectChanges(); // Forzamos actualización visual
      },
      error: (err) => {
        console.error("Error al traer usuarios:", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  roleUserEdit(userId: any) {
    const modalRef = this.modalService.open(RoleUserEditComponent, { size: 'lg', backdrop: 'static' });
    modalRef.componentInstance.userId = userId;   
    modalRef.componentInstance.roleId = this.roleId; 

    modalRef.result.then((result) => {
      if (result) { this.loadData(); }
    }, () => {});
  }

  deleteUser(user_id: number) {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      this.apiService.deleteUser(this.roleId, user_id).subscribe(() => this.loadData());
    }
  }
}