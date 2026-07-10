import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Course, CourseModule } from '../types/courses';
import { PaginatedResponse } from '../types/users';

@Injectable({
  providedIn: 'root'
})
export class CoursesService {

  constructor(private http: HttpClient) { }

  getCourses(page: number = 1, search: string = ''): Observable<PaginatedResponse<Course>> {
    let params = new HttpParams().set('page', page.toString());
    if (search) params = params.set('search', search);
    return this.http.get<PaginatedResponse<Course>>('/courses/', { params });
  }

  getCourse(slug: string): Observable<Course> {
    return this.http.get<Course>(`/courses/course/${slug}/`);
  }

  createCourse(formData: FormData): Observable<Course> {
    return this.http.post<Course>('/courses/', formData);
  }

  updateCourse(slug: string, formData: FormData): Observable<Course> {
    return this.http.patch<Course>(`/courses/course/${slug}/`, formData);
  }

  deleteCourse(slug: string): Observable<any> {
    return this.http.delete(`/courses/course/${slug}/`);
  }

  // --- Course Modules ---
  getCourseModules(courseSlug: string, page: number = 1): Observable<any> {
    let params = new HttpParams().set('page', page.toString());
    return this.http.get(`/courses/modules/course/${courseSlug}/`, { params });
  }

  createModule(courseSlug: string, data: Partial<CourseModule>): Observable<any> {
    return this.http.post(`/courses/modules/course/${courseSlug}/`, data);
  }

  updateModule(slug: string, data: Partial<CourseModule>): Observable<any> {
    return this.http.patch(`/courses/modules/module/${slug}/`, data);
  }

  deleteModule(slug: string): Observable<any> {
    return this.http.delete(`/courses/modules/module/${slug}/`);
  }

  // --- Course Content ---
  createContent(moduleSlug: string, contentType: string, formData: FormData): Observable<any> {
    let params = new HttpParams().set('content-type', contentType);
    return this.http.post(`/courses/contents/module/${moduleSlug}/`, formData, { params });
  }

  updateContent(slug: string, formData: FormData): Observable<any> {
    return this.http.patch(`/courses/contents/content/${slug}/`, formData);
  }

  deleteContent(slug: string): Observable<any> {
    return this.http.delete(`/courses/contents/content/${slug}/`);
  }

  // --- Student ---
  getStudentDeadlines(): Observable<any> {
    return this.http.get('/courses/deadlines/');
  }

  serveContent(contentId: string): Observable<any> {
    return this.http.get(`/courses/content/${contentId}/serve/`);
  }
}
