import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CourseService } from '../../../service/course.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer } from '@angular/platform-browser';
import { ClaseFileDeleteComponent } from '../clase-file-delete/clase-file-delete.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-clase-edit',
  templateUrl: './clase-edit.component.html',
  styleUrls: ['./clase-edit.component.scss']
})
export class ClaseEditComponent implements OnInit {

  @Input() clase_selected: any;
  @Output() ClaseE: EventEmitter<any> = new EventEmitter();
  
  title: any;
  description: any;
  isLoading: any;

  FILES: any = [];
  FILES_CLASE: any = [];

  video_curso: any = null;
  isUploadVideo: Boolean = false;
  isUploadFiles: Boolean = false;
  link_video_course: any = null;
  state: any = 1;

  constructor(
    public courseService: CourseService,
    public modal: NgbActiveModal,
    public toaster: ToastrService,
    public sanitizer: DomSanitizer,
    public modalService: NgbModal,
  ) { }

  ngOnInit(): void {
    this.isLoading = this.courseService.isLoading$;
    this.title = this.clase_selected.name;
    this.description = this.clase_selected.description;
    this.FILES_CLASE = this.clase_selected.files ?? [];
    this.link_video_course = this.clase_selected.vimeo_id;
    this.state = this.clase_selected.state;
  }

  // Lógica para obtener el icono según la extensión
  getIcon(type: string): string {
    if (!type) return 'assets/media/svg/files/blank-image.svg';

    const icons: { [key: string]: string } = {
        'pdf': 'pdf.svg',
        'doc': 'doc.svg',
        'docx': 'doc.svg',
        'xls': 'xml.svg',
        'xlsx': 'xml.svg',
        'csv': 'xml.svg',
        'jpg': 'jpg.svg',
        'jpeg': 'jpg.svg',
        'png': 'png.svg',
        'zip': 'zip.svg',
        'rar': 'zip.svg'
    };

    const iconName = icons[type.toLowerCase()] || 'blank-image.svg';
    return `assets/media/svg/files/${iconName}`;
  }

  getFileUrl(FILE: any) {
    const baseUrl = this.courseService.url_servicios.replace('/api', '');
    const fileNameOnDisk = FILE.file || FILE.name_file;
    
    if (fileNameOnDisk && fileNameOnDisk.includes('clases_files/')) {
        return `${baseUrl}/storage/${fileNameOnDisk}`;
    }
    return `${baseUrl}/storage/clases_files/${fileNameOnDisk}`;
  }

  save() {
    let data = {
      name: this.title,
      description: this.description,
      state: this.state,
    }
    this.courseService.updateClase(data, this.clase_selected.id).subscribe((resp: any) => {
      this.toaster.success("SE HA REGISTRADO LOS CAMBIOS DE LA CLASE", "SUCCESS");
      this.modal.close();
      this.ClaseE.emit(resp.clase);
    })
  }

  public onChange(event: any) {
    this.description = event.editor.getData();
  }

  uploadVideo() {
    if (!this.video_curso) {
      this.toaster.error("DEBES SELECCIONAR UN VIDEO", "VALIDACIÓN");
      return;
    }
    let formData = new FormData();
    formData.append("video", this.video_curso);
    this.isUploadVideo = true;
    this.courseService.uploadVideoClase(formData, this.clase_selected.id).subscribe((resp: any) => {
      this.isUploadVideo = false;
      this.link_video_course = resp.link_video;
      this.toaster.success("VIDEO SUBIDO CORRECTAMENTE", "SUCCESS");
    })
  }

  urlVideo() {
    if (this.link_video_course) {
      return this.sanitizer.bypassSecurityTrustResourceUrl(this.link_video_course);
    }
    return '';
  }

  uploadFiles() {
    if (this.FILES.length == 0) {
      this.toaster.error("NECESITAS SELECCIONAR AL MENOS UN RECURSO", "VALIDACIÓN");
      return;
    }
    let formData = new FormData();
    formData.append("course_clase_id", this.clase_selected.id);
    this.FILES.forEach((file: any, index: number) => {
      formData.append("files[" + index + "]", file);
    });
    this.isUploadFiles = true;
    this.courseService.registerClaseFile(formData).subscribe((resp: any) => {
      this.isUploadFiles = false;
      this.toaster.success("RECURSOS SUBIDOS CORRECTAMENTE", "SUCCESS");
      if (resp.clase && resp.clase.files) {
        this.FILES_CLASE = resp.clase.files;
      }
      this.FILES = [];
    })
  }

  processVideo($event: any) {
    const file = $event.target.files[0];
    if (file && file.type.indexOf("video") < 0) {
      this.toaster.error('SOLAMENTE SE ACEPTAN VIDEOS', 'MENSAJE DE VALIDACIÓN');
      return;
    }
    this.video_curso = file;
  }

  processFile($event: any) {
    for (const file of $event.target.files) {
      this.FILES.push(file);
    }
  }

  deleteFile(FILE: any) {
    const modalRef = this.modalService.open(ClaseFileDeleteComponent, { centered: true, size: 'sm' });
    modalRef.componentInstance.file_selected = FILE;
    modalRef.componentInstance.FileD.subscribe((resp: any) => {
      this.FILES_CLASE = this.FILES_CLASE.filter((item: any) => item.id !== FILE.id);
      this.toaster.info("ARCHIVO ELIMINADO", "INFO");
    });
  }
}