import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, OnDestroy, OnInit, Renderer2, TemplateRef, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable, Subscription } from 'rxjs';
//import { DataTablesResponse, IRoleModel, RoleService } from 'src/app/_fake/services/role.service';
import { SweetAlertOptions } from 'sweetalert2';
import { DataTablesResponse, IRoleModel, RoleService } from '../service/role.service';

@Component({
  selector: 'app-role-listing',
  templateUrl: './role-listing.component.html',
  styleUrls: ['./role-listing.component.scss']
})
export class RoleListingComponent implements OnInit, AfterViewInit, OnDestroy {

  isCollapsed1 = false;
  isLoading = false;
  roles$: Observable<DataTablesResponse>;
  reloadEvent: EventEmitter<boolean> = new EventEmitter();

  // Modelos
  roleModel: IRoleModel = { id: 0, name: '', permissions: [], users: [] };
  
  // Lógica de Permisos Dinámicos
  allPermissions: any[] = [];
  selectedPermissions: string[] = []; 
  private subscriptions: Subscription[] = [];

  @ViewChild('formModal') formModal: TemplateRef<any>;
  @ViewChild('noticeSwal') noticeSwal!: SwalComponent;

  swalOptions: SweetAlertOptions = {};
  modalConfig: NgbModalOptions = {
    modalDialogClass: 'modal-dialog modal-dialog-centered mw-650px',
  };

  private clickListener: () => void;

  constructor(
    private apiService: RoleService, 
    private cdr: ChangeDetectorRef, 
    private renderer: Renderer2, 
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.roles$ = this.apiService.getRoles();
    this.loadConfig(); // Cargar lista de permisos desde Laravel
  }

  loadConfig() {
    this.apiService.configAllPermissions().subscribe((res: any) => {
      this.allPermissions = res.permissions;
      this.cdr.detectChanges();
    });
  }

  ngAfterViewInit(): void {
    this.clickListener = this.renderer.listen(document, 'click', (event) => {
      const closestBtn = event.target.closest('.btn');
      if (closestBtn) {
        const { action, id } = closestBtn.dataset;
        switch (action) {
          case 'create':
            this.create();
            this.modalService.open(this.formModal, this.modalConfig);
            break;
          case 'edit':
            this.edit(id);
            this.modalService.open(this.formModal, this.modalConfig);
            break;
          case 'delete':
            this.delete(id);
            break;
        }
      }
    });
  }

  create() {
    this.roleModel = { id: 0, name: '', permissions: [], users: [] };
    this.selectedPermissions = []; // Reset de checkboxes
  }

  edit(id: number) {
    this.apiService.getRole(id).subscribe((role: IRoleModel) => {
      this.roleModel = role;
      // Extraemos solo los nombres de los permisos para marcar los checkboxes
      this.selectedPermissions = role.permissions.map((p: any) => p.name || p);
      this.cdr.detectChanges();
    });
  }

  // Manejador de Checkboxes
  togglePermission(name: string) {
    const index = this.selectedPermissions.indexOf(name);
    if (index > -1) {
      this.selectedPermissions.splice(index, 1);
    } else {
      this.selectedPermissions.push(name);
    }
  }

  delete(id: number) {
    this.apiService.deleteRole(id).subscribe(() => {
      this.roles$ = this.apiService.getRoles();
      this.reloadEvent.emit(true);
      this.cdr.detectChanges();
    });
  }

  onSubmit(event: Event, myForm: NgForm) {
    if (myForm && myForm.invalid) return;

    this.isLoading = true;

    // Sincronizamos los permisos seleccionados al modelo antes de enviar
    this.roleModel.permissions = this.selectedPermissions;

    const successAlert: SweetAlertOptions = {
      icon: 'success',
      title: '¡Logrado!',
      text: this.roleModel.id > 0 ? 'Rol actualizado correctamente' : 'Rol creado correctamente',
    };

    const request = this.roleModel.id > 0 
      ? this.apiService.updateRole(this.roleModel.id, this.roleModel)
      : this.apiService.createRole(this.roleModel);

    request.subscribe({
      next: () => {
        this.showAlert(successAlert);
        this.reloadEvent.emit(true);
      },
      error: (error) => {
        this.showAlert({ icon: 'error', title: 'Error', text: this.extractText(error.error) });
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
        this.modalService.dismissAll();
        this.roles$ = this.apiService.getRoles();
        this.cdr.detectChanges();
      },
    });
  }

  // --- MÉTODOS DE APOYO (Mantenidos de tu código original) ---
  extractText(obj: any): string {
    var textArray: string[] = [];
    for (var key in obj) {
      if (typeof obj[key] === 'string') textArray.push(obj[key]);
      else if (typeof obj[key] === 'object') textArray = textArray.concat(this.extractText(obj[key]));
    }
    return Array.from(new Set(textArray)).join('\n');
  }

  showAlert(swalOptions: SweetAlertOptions) {
    let style = swalOptions.icon?.toString() || 'success';
    if (swalOptions.icon === 'error') style = 'danger';
    this.swalOptions = Object.assign({
      buttonsStyling: false,
      confirmButtonText: "Ok, entendido",
      customClass: { confirmButton: "btn btn-" + style }
    }, swalOptions);
    this.cdr.detectChanges();
    this.noticeSwal.fire();
  }

  ngOnDestroy(): void {
    if (this.clickListener) this.clickListener();
    this.modalService.dismissAll();
    this.subscriptions.forEach(s => s.unsubscribe());
  }
}