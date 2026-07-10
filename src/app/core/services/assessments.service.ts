import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Assignment, QuestionBank, QuestionBankQuestion, QuestionOption, Quiz, QuizQuestionMark } from '../types/assessments';

@Injectable({
  providedIn: 'root'
})
export class AssessmentsService {

  constructor(private http: HttpClient) { }

  // --- Question Banks ---
  getQuestionBanks(): Observable<any> {
    return this.http.get('/courses/question-banks/');
  }

  getQuestionBank(slug: string): Observable<any> {
    return this.http.get(`/courses/question-banks/question-bank/${slug}/`);
  }

  createQuestionBank(courseSlug: string, data: Partial<QuestionBank>): Observable<any> {
    return this.http.post(`/courses/question-banks/course/${courseSlug}/`, data);
  }

  updateQuestionBank(slug: string, data: Partial<QuestionBank>): Observable<any> {
    return this.http.patch(`/courses/question-banks/question-bank/${slug}/`, data);
  }

  // --- Questions ---
  createQuestion(bankSlug: string, data: Partial<QuestionBankQuestion>): Observable<any> {
    return this.http.post(`/courses/question-banks/${bankSlug}/questions/`, data);
  }

  updateQuestion(id: string, data: Partial<QuestionBankQuestion>): Observable<any> {
    return this.http.patch(`/courses/question-banks/questions/${id}/`, data);
  }

  deleteQuestion(id: string): Observable<any> {
    return this.http.delete(`/courses/question-banks/questions/${id}/`);
  }

  // --- Options ---
  createOption(questionId: string, data: Partial<QuestionOption>): Observable<any> {
    return this.http.post(`/courses/question-banks/questions/${questionId}/options/`, data);
  }

  updateOption(id: string, data: Partial<QuestionOption>): Observable<any> {
    return this.http.patch(`/courses/question-banks/questions/options/${id}/`, data);
  }

  deleteOption(id: string): Observable<any> {
    return this.http.delete(`/courses/question-banks/questions/options/${id}/`);
  }

  // --- Quizzes ---
  getCourseQuizzes(courseSlug: string): Observable<any> {
    return this.http.get(`/courses/quizzes/course/${courseSlug}/`);
  }

  getQuiz(slug: string): Observable<any> {
    return this.http.get(`/courses/quizzes/quiz/${slug}/`);
  }

  createQuiz(courseSlug: string, data: Partial<Quiz>): Observable<any> {
    return this.http.post(`/courses/quizzes/course/${courseSlug}/`, data);
  }

  updateQuiz(slug: string, data: Partial<Quiz>): Observable<any> {
    return this.http.patch(`/courses/quizzes/quiz/${slug}/`, data);
  }

  deleteQuiz(slug: string): Observable<any> {
    return this.http.delete(`/courses/quizzes/quiz/${slug}/`);
  }

  // --- Quiz Questions Assignment ---
  assignQuestionToQuiz(quizSlug: string, questionId: string, mark: number | string): Observable<any> {
    return this.http.post(`/courses/quizzes/${quizSlug}/questions/`, {
      question_id: questionId,
      mark: mark
    });
  }

  updateQuizQuestionMark(id: string, mark: number | string): Observable<any> {
    return this.http.patch(`/courses/quizzes/questions/${id}/`, { mark });
  }

  removeQuestionFromQuiz(id: string): Observable<any> {
    return this.http.delete(`/courses/quizzes/questions/${id}/`);
  }

  // --- Assignments ---
  getCourseAssignments(courseSlug: string): Observable<any> {
    return this.http.get(`/courses/assignments/course/${courseSlug}/`);
  }

  getAssignment(id: string): Observable<any> {
    return this.http.get(`/courses/assignments/assignment/${id}/`);
  }

  createAssignment(courseSlug: string, data: Partial<Assignment>): Observable<any> {
    return this.http.post(`/courses/assignments/course/${courseSlug}/`, data);
  }

  updateAssignment(id: string, data: Partial<Assignment>): Observable<any> {
    return this.http.patch(`/courses/assignments/assignment/${id}/`, data);
  }

  deleteAssignment(id: string): Observable<any> {
    return this.http.delete(`/courses/assignments/assignment/${id}/`);
  }

  // --- Assignment Questions Assignment ---
  assignQuestionToAssignment(assignmentId: string, questionId: string, mark: number | string): Observable<any> {
    return this.http.post(`/courses/assignments/${assignmentId}/questions/`, {
      question_id: questionId,
      mark: mark
    });
  }

  updateAssignmentQuestionMark(id: string, mark: number | string): Observable<any> {
    return this.http.patch(`/courses/assignments/questions/${id}/`, { mark });
  }

  removeQuestionFromAssignment(id: string): Observable<any> {
    return this.http.delete(`/courses/assignments/questions/${id}/`);
  }

  // --- Submissions ---
  getQuizSubmissions(quizId: string): Observable<any> {
    return this.http.get(`/courses/quizzes/quiz/${quizId}/submissions/`);
  }

  getAssignmentSubmissions(assignmentId: string): Observable<any> {
    return this.http.get(`/courses/assignments/assignment/${assignmentId}/submissions/`);
  }

  // --- Student Quiz Flow ---
  getStudentQuiz(slug: string): Observable<any> {
    return this.http.get(`/courses/quizzes/quiz/${slug}/student/`);
  }

  submitQuiz(slug: string, answers: { question_mark_id: string; selected_option_id: string }[]): Observable<any> {
    return this.http.post(`/courses/quizzes/quiz/${slug}/submit/`, { answers });
  }

  getQuizResults(slug: string): Observable<any> {
    return this.http.get(`/courses/quizzes/quiz/${slug}/results/`);
  }

  // --- Student Assignment Flow ---
  getStudentAssignment(assignmentId: string): Observable<any> {
    return this.http.get(`/courses/assignments/assignment/${assignmentId}/student/`);
  }

  submitAssignment(assignmentId: string, answers: { question_mark_id: string; selected_option_id: string }[]): Observable<any> {
    return this.http.post(`/courses/assignments/assignment/${assignmentId}/submit/`, { answers });
  }

  getAssignmentResults(assignmentId: string): Observable<any> {
    return this.http.get(`/courses/assignments/assignment/${assignmentId}/results/`);
  }
}
