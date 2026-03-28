import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeeniconComponent } from './keenicon/keenicon.component';
import { CanDirective } from './can.directive';

@NgModule({
  declarations: [
    KeeniconComponent,
    CanDirective
  ],
  imports: [
    CommonModule,
  ],
  exports: [
    KeeniconComponent,
    CanDirective
  ]
})
export class SharedModule { }