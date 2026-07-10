import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe, TranslateDirective],
  templateUrl: './reset-password.html',
  styles: []
})
export class ResetPasswordComponent implements OnInit {
  public translate = inject(TranslateService);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  token = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  error = '';
  success = false;

  ngOnInit() {
    this.token = this.route.snapshot.paramMap.get('token') || '';
  }

  isStrongPassword(pass: string): boolean {
    const strongRegex = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])(?=.{8,})");
    return strongRegex.test(pass);
  }

  handleSubmit(e: Event) {
    e.preventDefault();
    this.error = "";
    
    if (this.password !== this.confirmPassword) {
      this.error = this.translate.instant('auth.reset_password.mismatch');
      return;
    }

    if (!this.isStrongPassword(this.password)) {
      this.error = this.translate.instant('auth.reset_password.weak');
      return;
    }

    this.isLoading = true;

    this.http.post<any>(`/accounts/reset-password/${this.token}/`, { password: this.password }).subscribe({
      next: () => {
        this.success = true;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Reset password error", err);
        const errorMsg = err.error?.password?.[0] || 
                         err.error?.error || 
                         err.error?.detail || 
                         this.translate.instant('auth.reset_password.failed');
        this.error = errorMsg;
        this.isLoading = false;
      }
    });
  }
}
