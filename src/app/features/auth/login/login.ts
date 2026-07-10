import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe, TranslateDirective, SelectModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent implements OnInit {
  public translate = inject(TranslateService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient);

  step: 'select-org' | 'loading' | 'login' = 'loading';
  
  organizations: any[] = [];
  selectedOrgDomain: string = '';
  isFetchingOrgs = false;

  username = '';
  password = '';
  error = '';
  isLoading = false;

  ngOnInit() {
    const hostname = window.location.hostname;
    const parts = hostname.split('.');
    
    const isPublicDomain = 
        parts[0] === 'localhost' || 
        parts[0] === 'www' || 
        parts.length < 2 || 
        hostname === 'x-learn.site' || 
        hostname.includes('vercel.app');

    if (isPublicDomain) {
      const savedTenant = localStorage.getItem('tenant_domain');
      if (savedTenant) {
          this.step = 'login';
      } else {
          this.step = 'select-org';
          this.fetchOrganizations();
      }
    } else {
      this.step = 'login';
    }
  }

  private cdr = inject(ChangeDetectorRef);

  fetchOrganizations() {
    this.isFetchingOrgs = true;
    this.http.get<any>('/organizations/get-all-organizations-for-anonymous-users/').subscribe({
      next: (res) => {
        this.organizations = res.results || res;
        this.isFetchingOrgs = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch organizations", err);
        this.error = "Failed to load organizations. Please try again.";
        this.isFetchingOrgs = false;
        this.cdr.detectChanges();
      }
    });
  }

  handleOrgSelect(e: Event) {
    e.preventDefault();
    if (!this.selectedOrgDomain) {
      this.error = "Please select an organization.";
      return;
    }
    localStorage.setItem('tenant_domain', this.selectedOrgDomain);
    this.step = 'login';
  }

  changeOrg() {
    localStorage.removeItem('tenant_domain');
    this.step = 'select-org';
    this.fetchOrganizations();
  }

  handleLogin(e: Event) {
    e.preventDefault();
    this.error = "";
    this.isLoading = true;

    this.http.post<any>('/accounts/login/', {
      username: this.username,
      password: this.password
    }).subscribe({
      next: (response) => {
        const { access, refresh } = response;
        this.auth.login(access, refresh, { username: this.username });
        
        const role = this.auth.user()?.role;
        if (role === 'STUDENT') {
          this.router.navigate(['/student-dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err.error?.detail || "Invalid username or password.";
        this.isLoading = false;
      }
    });
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field] || '';
  }

  getTenantDomain() {
    return localStorage.getItem('tenant_domain');
  }
}
