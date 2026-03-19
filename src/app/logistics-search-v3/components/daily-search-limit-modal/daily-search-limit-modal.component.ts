import { Component, inject } from '@angular/core';
import { B2bSvgIconComponent } from '../../../shared/components/svg-icon/b2b-svg-icon.component';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { Router } from '@angular/router';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'b2b-daily-search-limit-modal',
  standalone: true,
  imports: [ B2bSvgIconComponent, TranslatePipe ],
  templateUrl: './daily-search-limit-modal.component.html',
  styleUrl: './daily-search-limit-modal.component.scss'
})
export class DailySearchLimitModalComponent {
  private readonly dialogRef = inject(MatDialogRef<DailySearchLimitModalComponent>);
  private readonly router = inject(Router);

  public close(): void {
    this.dialogRef.close();
  }

  public navigateToRegister(): void {
    this.dialogRef.close();
    this.router.navigate(['/auth/register-credentials']);
  }

  public navigateToSignIn(): void {
    this.dialogRef.close();
    this.router.navigate(['/auth/log-in']);
  }
}
