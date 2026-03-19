import { NgModule } from '@angular/core';
import { B2bDatepickerComponent } from './b2b-datepicker.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [B2bDatepickerComponent, ReactiveFormsModule],
  exports: [B2bDatepickerComponent],
})
export class B2bDatepickerModule {}
