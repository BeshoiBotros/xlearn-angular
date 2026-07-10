import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AnalyticsService, KPIData, RevenueData, TopCourseData } from '../../../core/services/analytics.service';
import { AuthService } from '../../../core/services/auth.service';

// PrimeNG
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule, 
    TranslatePipe,
    ChartModule,
    CardModule
  ],
  templateUrl: './analytics.html',
  styles: []
})
export class AnalyticsComponent implements OnInit {
  public translate = inject(TranslateService);
  private analyticsService = inject(AnalyticsService);
  public authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  kpiData: KPIData | null = null;
  revenueData: RevenueData[] = [];
  topCoursesData: TopCourseData[] = [];
  isLoading = true;

  // Charts Config
  revenueChartData: any;
  revenueChartOptions: any;

  enrollmentChartData: any;
  enrollmentChartOptions: any;

  popularityChartData: any;
  popularityChartOptions: any;

  ngOnInit() {
    const user = this.authService.user();
    const role = user?.role;
    
    console.log("AnalyticsComponent init. User:", user, "Role:", role);

    if (!user || !role) return;

    if (role === 'STUDENT' || role === 'GUEST') {
      console.warn("AnalyticsComponent: User role is STUDENT or GUEST. Redirecting to login/student-dashboard.");
      this.router.navigate([role === 'STUDENT' ? '/student-dashboard' : '/login']);
      return;
    }

    this.initChartOptions();
    this.fetchAllData(role);
  }

  fetchAllData(role: any) {
    this.isLoading = true;
    
    // Fetch KPIs
    this.analyticsService.getKPIs(role).subscribe({
      next: (data) => {
        this.kpiData = data;
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error("Failed to fetch KPIs", err);
        this.checkLoadingComplete();
      }
    });

    // Fetch Revenue/Enrollments for charts
    this.analyticsService.getDailyRevenue().subscribe({
      next: (data) => {
        this.revenueData = data;
        this.setupLineBarCharts();
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error("Failed to fetch revenue", err);
        this.checkLoadingComplete();
      }
    });

    // Fetch Top Courses
    this.analyticsService.getTopCourses().subscribe({
      next: (data) => {
        this.topCoursesData = data;
        this.setupPieChart();
        this.checkLoadingComplete();
      },
      error: (err) => {
        console.error("Failed to fetch top courses", err);
        this.checkLoadingComplete();
      }
    });
  }

  private loadCount = 0;
  private checkLoadingComplete() {
    this.loadCount++;
    if (this.loadCount >= 3) {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  setupLineBarCharts() {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color') || '#ffffff';
    const textColorSecondary = documentStyle.getPropertyValue('--text-muted-foreground') || '#a1a1aa';
    const primaryColor = documentStyle.getPropertyValue('--primary') || '#8b5cf6';

    const labels = this.revenueData.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString(this.translate.currentLang() || 'en', { weekday: 'short' });
    });
    
    const revenues = this.revenueData.map(d => d.revenue);
    const enrollments = this.revenueData.map(d => d.enrollments);

    // Revenue Bar Chart
    this.revenueChartData = {
      labels: labels,
      datasets: [
        {
          label: this.translate.instant('analytics.revenue') || 'Revenue',
          backgroundColor: primaryColor,
          borderColor: primaryColor,
          data: revenues,
          borderRadius: 4
        }
      ]
    };

    // Enrollment Line Chart
    this.enrollmentChartData = {
      labels: labels,
      datasets: [
        {
          label: this.translate.instant('analytics.enrollments') || 'Enrollments',
          data: enrollments,
          fill: false,
          borderColor: primaryColor,
          tension: 0.4,
          pointBackgroundColor: primaryColor,
        }
      ]
    };
  }

  setupPieChart() {
    const documentStyle = getComputedStyle(document.documentElement);
    // Use an array of aesthetic colors
    const colors = [
      documentStyle.getPropertyValue('--primary') || '#8b5cf6',
      documentStyle.getPropertyValue('--blue-500') || '#3b82f6',
      documentStyle.getPropertyValue('--green-500') || '#22c55e',
      documentStyle.getPropertyValue('--yellow-500') || '#eab308',
      documentStyle.getPropertyValue('--purple-500') || '#a855f7'
    ];

    this.popularityChartData = {
      labels: this.topCoursesData.map(c => c.course_name),
      datasets: [
        {
          data: this.topCoursesData.map(c => c.total_enrollments),
          backgroundColor: colors,
          hoverBackgroundColor: colors
        }
      ]
    };
  }

  initChartOptions() {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color') || '#e4e4e7';
    const textColorSecondary = documentStyle.getPropertyValue('--text-muted-foreground') || '#a1a1aa';
    const surfaceBorder = documentStyle.getPropertyValue('--border') || '#27272a';

    const commonOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: '#09090b',
          titleColor: '#ffffff',
          bodyColor: '#a1a1aa',
          borderColor: '#27272a',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary,
            font: {
              weight: 500
            }
          },
          grid: {
            display: false,
            drawBorder: false
          }
        },
        y: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false
          }
        }
      }
    };

    this.revenueChartOptions = { ...commonOptions };
    this.enrollmentChartOptions = { ...commonOptions };

    this.popularityChartOptions = {
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            color: textColor
          }
        }
      }
    };
  }

  getTotalRevenue(): number {
    return this.revenueData.reduce((acc, curr) => acc + curr.revenue, 0);
  }

  getTotalWeeklyEnrollments(): number {
    return this.revenueData.reduce((acc, curr) => acc + curr.enrollments, 0);
  }
}
