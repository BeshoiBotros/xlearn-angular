import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe, TranslateDirective],
  templateUrl: './forgot-password.html',
  styles: []
})
export class ForgotPasswordComponent {
  public translate = inject(TranslateService);
  private http = inject(HttpClient);

  email = '';
  isLoading = false;
  error = '';
  success = false;

  handleSubmit(e: Event) {
    e.preventDefault();
    this.error = "";
    this.isLoading = true;

    this.http.post<any>('/accounts/reset-password/', { email: this.email }).subscribe({
      next: () => {
        this.success = true;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Forgot password error", err);
        const errorMsg = err.error?.email?.[0] || 
                         err.error?.error || 
                         err.error?.detail || 
                         this.translate.instant('auth.forgot_password.failed');
        this.error = errorMsg;
        this.isLoading = false;
      }
    });
  }
}
