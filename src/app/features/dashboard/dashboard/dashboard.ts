import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { AnalyticsService, KPIData } from '../../../core/services/analytics.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    TranslatePipe, TranslateDirective
  ],
  templateUrl: './dashboard.html',
  styles: []
})
export class DashboardComponent implements OnInit {
  public translate = inject(TranslateService);
  private analyticsService = inject(AnalyticsService);
  public authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  kpiData: KPIData | null = null;
  isLoading = true;

  ngOnInit() {
    const user = this.authService.user();
    const role = user?.role;
    
    if (!user || !role) return;

    if (role === 'STUDENT' || role === 'GUEST') {
      this.router.navigate([role === 'STUDENT' ? '/student-dashboard' : '/login']);
      return;
    }

    this.fetchKPIs(role);
  }

  fetchKPIs(role: any) {
    this.isLoading = true;
    this.analyticsService.getKPIs(role).subscribe({
      next: (data) => {
        this.kpiData = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch KPIs", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openCreateCourseModal() {
    this.router.navigate(['/courses']);
  }

  openAddStudentsModal() {
    this.router.navigate(['/users']);
  }

  openUsers() {
    this.router.navigate(['/users']);
  }

  openReports() {
    this.router.navigate(['/analytics']);
  }

  getRole() {
    return this.authService.user()?.role;
  }
}
