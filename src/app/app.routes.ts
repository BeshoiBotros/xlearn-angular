import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { LoginComponent } from './features/auth/login/login';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password';
import { ResetPasswordComponent } from './features/auth/reset-password/reset-password';
import { UsersListComponent } from './features/users/users-list/users-list';
import { AcademicStructureComponent } from './features/academic/academic-structure/academic-structure';
import { CoursesListComponent } from './features/courses/courses-list/courses-list';
import { CourseDetailsComponent } from './features/courses/course-details/course-details';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password/:token', component: ResetPasswordComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard/dashboard').then(c => c.DashboardComponent) },
      { path: 'student-dashboard', loadComponent: () => import('./features/dashboard/student-dashboard/student-dashboard').then(c => c.StudentDashboardComponent) },
      { path: 'analytics', loadComponent: () => import('./features/dashboard/analytics/analytics').then(c => c.AnalyticsComponent) },
      { path: 'users', component: UsersListComponent },
      { path: 'enrollments', loadComponent: () => import('./features/enrollments/enrollments-list/enrollments-list').then(c => c.EnrollmentsListComponent) },
      { path: 'academic-structure', component: AcademicStructureComponent },
      { path: 'courses', component: CoursesListComponent },
      { path: 'courses/:slug', component: CourseDetailsComponent },
      { path: 'question-banks', loadComponent: () => import('./features/assessments/question-banks/question-banks').then(c => c.QuestionBanksComponent) },
      { path: 'question-banks/:slug', loadComponent: () => import('./features/assessments/question-bank-details/question-bank-details').then(c => c.QuestionBankDetailsComponent) },
      { path: 'quizzes', loadComponent: () => import('./features/assessments/quizzes-assignments/quizzes-assignments').then(c => c.QuizzesAssignmentsComponent) },
      { path: 'quizzes/:slug', loadComponent: () => import('./features/assessments/quiz-setup/quiz-setup').then(c => c.QuizSetupComponent) },
      { path: 'student/quizzes/:slug', loadComponent: () => import('./features/student/student-quiz/student-quiz').then(c => c.StudentQuizComponent) },
      { path: '', redirectTo: 'courses', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
