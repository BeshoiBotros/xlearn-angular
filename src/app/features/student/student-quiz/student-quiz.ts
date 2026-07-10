import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AssessmentsService } from '../../../core/services/assessments.service';
import { AuthService } from '../../../core/services/auth.service';
import { MessageService } from 'primeng/api';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FormsModule } from '@angular/forms';
import { ProgressBarModule } from 'primeng/progressbar';

@Component({
  selector: 'app-student-quiz',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    TranslatePipe,
    ButtonModule,
    CardModule,
    RadioButtonModule,
    ProgressBarModule
  ],
  templateUrl: './student-quiz.html',
  styles: []
})
export class StudentQuizComponent implements OnInit, OnDestroy {
  public translate = inject(TranslateService);
  private assessmentService = inject(AssessmentsService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private messageService = inject(MessageService);

  slug = '';
  quiz: any = null;
  isLoading = true;
  isSubmitting = false;

  quizState: 'PRE_QUIZ' | 'IN_PROGRESS' | 'COMPLETED' = 'PRE_QUIZ';
  results: any = null;

  // Answers Map: question_mark_id -> selected_option_id
  answers: { [key: string]: string } = {};

  // Timer
  timeLeftSeconds = 0;
  timerInterval: any;

  ngOnInit() {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
    if (this.slug) {
      this.fetchQuiz();
    }
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  fetchQuiz() {
    this.isLoading = true;
    this.assessmentService.getStudentQuiz(this.slug).subscribe({
      next: (data) => {
        this.quiz = data;
        
        // Check if already completed (depends on backend logic, maybe we can fetch results directly if data indicates completion)
        // For now, assume if it returns successfully, we can take it.
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to fetch quiz", err);
        // If the student already took it, it might return 403 or a specific error.
        // Let's try fetching results just in case.
        this.assessmentService.getQuizResults(this.slug).subscribe({
          next: (res) => {
            this.results = res;
            this.quizState = 'COMPLETED';
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.isLoading = false;
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load quiz.' });
            this.router.navigate(['/student-dashboard']);
          }
        });
      }
    });
  }

  startQuiz() {
    this.quizState = 'IN_PROGRESS';
    this.timeLeftSeconds = (this.quiz.duration_per_minutes || 30) * 60;
    
    // Initialize answers
    if (this.quiz.quiz_question_marks) {
      this.quiz.quiz_question_marks.forEach((qm: any) => {
        this.answers[qm.id] = '';
      });
    }

    this.startTimer();
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      if (this.timeLeftSeconds > 0) {
        this.timeLeftSeconds--;
        this.cdr.detectChanges();
      } else {
        this.stopTimer();
        this.messageService.add({ severity: 'warn', summary: 'Time is up!', detail: 'Your quiz is being submitted automatically.' });
        this.submitQuiz();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  submitQuiz() {
    this.isSubmitting = true;
    this.stopTimer();

    const formattedAnswers = Object.keys(this.answers).map(qmId => ({
      question_mark_id: qmId,
      selected_option_id: this.answers[qmId] || null
    })).filter(ans => ans.selected_option_id !== null && ans.selected_option_id !== '');

    this.assessmentService.submitQuiz(this.slug, formattedAnswers as any).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Quiz submitted successfully!' });
        this.fetchResults();
      },
      error: (err) => {
        console.error(err);
        this.isSubmitting = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit quiz.' });
      }
    });
  }

  fetchResults() {
    this.isLoading = true;
    this.assessmentService.getQuizResults(this.slug).subscribe({
      next: (res) => {
        this.results = res;
        this.quizState = 'COMPLETED';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        this.router.navigate(['/student-dashboard']);
      }
    });
  }

  getLocalizedField(obj: any, field: string): string {
    if (!obj) return '';
    const lang = this.translate.currentLang() || 'en';
    return obj[`${lang}_${field}`] || obj[`en_${field}`] || obj[field];
  }

  get answeredCount(): number {
    return Object.values(this.answers).filter(val => val !== '').length;
  }

  get totalQuestions(): number {
    return this.quiz?.quiz_question_marks?.length || 0;
  }
}
