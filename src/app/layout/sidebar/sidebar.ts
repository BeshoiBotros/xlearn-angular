import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslatePipe, TranslateDirective, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe, TranslateDirective],
  template: `
    <aside [ngClass]="['flex flex-col h-full bg-card border-r transition-all duration-300', isExpanded ? 'w-64' : 'w-20']" [dir]="translate.currentLang() === 'ar' ? 'rtl' : 'ltr'">
      <div class="p-4 flex items-center justify-between h-16 border-b">
        <span class="font-bold text-2xl truncate" *ngIf="isExpanded">XLearn</span>
        <button (click)="toggleSidebar()" class="p-2 rounded-md hover:bg-accent text-accent-foreground">
          <i class="pi" [ngClass]="isExpanded ? 'pi-angle-left' : 'pi-bars'"></i>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-1">
        
        <!-- Overview (Admins) -->
        <ng-container *ngIf="['DOCTOR', 'ORGANIZATION_ADMIN', 'SALES_ADMIN'].includes(role())">
          <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-4" *ngIf="isExpanded">{{ 'sidebar.overview' | translate }}</div>
          
          <a routerLink="/dashboard" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
            <i class="pi pi-chart-pie text-lg"></i>
            <span *ngIf="isExpanded">{{ 'sidebar.dashboard' | translate }}</span>
          </a>
          <a routerLink="/analytics" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
            <i class="pi pi-chart-line text-lg"></i>
            <span *ngIf="isExpanded">{{ 'sidebar.analytics' | translate }}</span>
          </a>
        </ng-container>

        <!-- Student Overview -->
        <ng-container *ngIf="['STUDENT'].includes(role())">
          <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-4" *ngIf="isExpanded">{{ 'sidebar.overview' | translate }}</div>
          
          <a routerLink="/student-dashboard" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
            <i class="pi pi-desktop text-lg"></i>
            <span *ngIf="isExpanded">{{ 'sidebar.student_dashboard' | translate }}</span>
          </a>
        </ng-container>

        <div class="my-2 border-t" *ngIf="isExpanded"></div>

        <!-- Learning -->
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-4" *ngIf="isExpanded">{{ 'sidebar.learning' | translate }}</div>
        <a routerLink="/courses" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
          <i class="pi pi-book text-lg"></i>
          <span *ngIf="isExpanded">{{ 'sidebar.courses' | translate }}</span>
        </a>

        <div class="my-2 border-t" *ngIf="isExpanded"></div>

        <!-- Assessments -->
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-4" *ngIf="isExpanded">{{ 'sidebar.assessments' | translate }}</div>
        <a routerLink="/quizzes" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
          <i class="pi pi-check-square text-lg"></i>
          <span *ngIf="isExpanded">{{ 'sidebar.quizzes' | translate }}</span>
        </a>
        <a routerLink="/assignments" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
          <i class="pi pi-calendar text-lg"></i>
          <span *ngIf="isExpanded">{{ 'sidebar.assignments' | translate }}</span>
        </a>

        <a *ngIf="['DOCTOR', 'ORGANIZATION_ADMIN', 'ASSISTANT'].includes(role())" routerLink="/question-banks" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
          <i class="pi pi-database text-lg"></i>
          <span *ngIf="isExpanded">{{ 'sidebar.question_bank' | translate }}</span>
        </a>

        <!-- People -->
        <ng-container *ngIf="['ORGANIZATION_ADMIN', 'DOCTOR', 'ASSISTANT', 'SALES_ADMIN', 'SALESMAN'].includes(role())">
          <div class="my-2 border-t" *ngIf="isExpanded"></div>
          <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-4" *ngIf="isExpanded">{{ 'sidebar.people' | translate }}</div>
          
          <a *ngIf="['ORGANIZATION_ADMIN', 'SALES_ADMIN'].includes(role())" routerLink="/users" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
            <i class="pi pi-users text-lg"></i>
            <span *ngIf="isExpanded">{{ 'sidebar.users' | translate }}</span>
          </a>
          
          <a routerLink="/enrollments" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
            <i class="pi pi-id-card text-lg"></i>
            <span *ngIf="isExpanded">{{ 'sidebar.enrollments' | translate }}</span>
          </a>

          <a *ngIf="['ORGANIZATION_ADMIN', 'DOCTOR'].includes(role())" routerLink="/academic-structure" routerLinkActive="bg-accent text-accent-foreground" class="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 text-sm font-medium transition-colors">
            <i class="pi pi-sitemap text-lg"></i>
            <span *ngIf="isExpanded">{{ 'sidebar.academic_structure' | translate }}</span>
          </a>
        </ng-container>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class SidebarComponent {
  public auth = inject(AuthService);
  public translate = inject(TranslateService);
  isExpanded = true;

  role(): string {
    return this.auth.user()?.role || 'GUEST';
  }

  toggleSidebar() {
    this.isExpanded = !this.isExpanded;
  }
}
