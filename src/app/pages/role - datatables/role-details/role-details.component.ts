import { Component, EventEmitter, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, take } from 'rxjs';
import moment from 'moment';
import { IRoleModel, RoleService } from '../service/role.service';
// 🚨 SOLUCIÓN: Importamos el servicio de modales y el componente de edición
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RoleEditComponent } from '../role-edit/role-edit.component';
import { RoleUserEditComponent } from '../role-user-edit/role-user-edit.component';

@Component({
  selector: 'app-role-details',
  templateUrl: './role-details.component.html',
  styleUrls: ['./role-details.component.scss']
})
export class RoleDetailsComponent implements OnInit {

  role$: Observable<IRoleModel>;
  datatableConfig: DataTables.Settings = {};
  reloadEvent: EventEmitter<boolean> = new EventEmitter();
  
  // 🚨 SOLUCIÓN: Guardamos el roleId para usarlo en las funciones sin re-suscribirnos
  roleId: string;

  // 🚨 SOLUCIÓN: Inyectamos NgbModal en el constructor
  constructor(
    private route: ActivatedRoute, 
    private apiService: RoleService,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.roleId = params['id'];
      this.role$ = this.apiService.getRole(this.roleId);

      this.datatableConfig = {
        serverSide: true,
        ajax: (dataTablesParameters: any, callback) => {
          this.apiService.getUsers(this.roleId, dataTablesParameters).subscribe(resp => {
            callback(resp);
          });
        },
        columns: [
          {
            title: 'Name', data: 'name', render: function (data, type, full) {
              const colorClasses = ['success', 'info', 'warning', 'danger'];
              const randomColorClass = colorClasses[Math.floor(Math.random() * colorClasses.length)];
              const initials = data[0].toUpperCase();
              
              const symbolLabel = `
                <div class="symbol-label fs-3 bg-light-${randomColorClass} text-${randomColorClass}">
                  ${initials}
                </div>
              `;

              const nameAndEmail = `
                <div class="d-flex flex-column" data-action="view" data-id="${full.id}">
                  <a href="javascript:;" class="text-gray-800 text-hover-primary mb-1">${data}</a>
                  <span>${full.email}</span>
                </div>
              `;

              return `
                <div class="symbol symbol-circle symbol-50px overflow-hidden me-3" data-action="view" data-id="${full.id}">
                  <a href="javascript:;">${symbolLabel}</a>
                </div>
                ${nameAndEmail}
              `;
            }
          },
          {
            title: 'Role', data: 'role', render: function (data, type, row) {
              const roleName = row.roles[0]?.name;
              return roleName || '';
            },
          },
          {
            title: 'Last Login', data: 'last_login_at', render: (data, type, full) => {
              const date = data || full.created_at;
              return `<div class="badge badge-light fw-bold">${moment(date).fromNow()}</div>`;
            }
          },
          {
            title: 'Joined Date', data: 'created_at', render: function (data) {
              return moment(data).format('DD MMM YYYY, hh:mm a');
            }
          }
        ],
        createdRow: function (row, data, dataIndex) {
          $('td:eq(0)', row).addClass('d-flex align-items-center');
        },
      };
    });
  }

  // 🚨 SOLUCIÓN: Creamos la función editRole que pedía el HTML
  editRole(id: any) {
    const modalRef = this.modalService.open(RoleEditComponent, { size: 'lg' });
    modalRef.componentInstance.id = id; // Pasamos el ID al modal
    modalRef.result.then(() => {
      this.reloadEvent.emit(true); // Recargamos si hubo cambios
      this.role$ = this.apiService.getRole(this.roleId); // Actualizamos cabecera
    }, () => {});
  }
roleUserEdit(userId: any) {
  document.querySelectorAll('.ngb-modal-backdrop').forEach(el => el.remove());
  const modalRef = this.modalService.open(RoleUserEditComponent, { size: 'lg' });

  // Esto es lo que faltaba y lo que "despierta" al hijo
  modalRef.componentInstance.userId = userId;   
  modalRef.componentInstance.roleId = this.roleId; 

  modalRef.result.then((result) => {
    if (result) { this.reloadEvent.emit(true); }
  }, () => {});
}
  // 🚨 SOLUCIÓN: Simplificamos deleteUser usando la variable roleId de la clase
  deleteUser(user_id: number) {
    this.apiService.deleteUser(this.roleId, user_id).subscribe(() => {
      this.reloadEvent.emit(true);
    });
  }
}