import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';
import { CoursesService } from '../../../core/services/courses.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course } from '../../../core/types/courses';
import { Quiz, Assignment } from '../../../core/types/assessments';
import { forkJoin } from 'rxjs';

// PrimeNG
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    TranslatePipe, TranslateDirective,
    CardModule,
    TagModule
  ],
  templateUrl: './student-dashboard.html',
  styles: []
})
export class StudentDashboardComponent implements OnInit {
  public translate = inject(TranslateService);
  private coursesService = inject(CoursesService);
  public authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  courses: Course[] = [];
  quizzes: Quiz[] = [];
  assignments: Assignment[] = [];
  isLoading = true;

  ngOnInit() {
    const user = this.authService.user();
    if (!user || user.role !== 'STUDENT') {
      this.isLoading = false;
      return;
    }

    this.fetchDashboardData();
  }

  fetchDashboardData() {
    this.isLoading = true;
    
    forkJoin({
      deadlines: this.coursesService.getStudentDeadlines(),
      courses: this.coursesService.getCourses(1)
    }).subscribe({
      next: (res) => {
        this.quizzes = res.deadlines.quizzes || [];
        this.assignments = res.deadlines.assignments || [];
        this.courses = res.courses.results || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch dashboard data", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get totalPending(): number {
    return this.quizzes.length + this.assignments.length;
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }
}
