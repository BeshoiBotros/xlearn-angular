import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Enrollment } from '../types/enrollments';
import { PaginatedResponse } from '../types/users';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentsService {

  constructor(private http: HttpClient) { }

  getEnrollments(page: number = 1, courseSlug?: string): Observable<PaginatedResponse<Enrollment>> {
    let params = new HttpParams().set('page', page.toString());
    const url = courseSlug 
      ? `/courses/enrollments/course/${courseSlug}/`
      : `/courses/enrollments/`;
      
    return this.http.get<PaginatedResponse<Enrollment>>(url, { params });
  }

  createEnrollments(studentIds: (string | number)[], courseIds: string[]): Observable<any> {
    return this.http.post('/courses/enrollments/', {
      students: studentIds,
      courses: courseIds
    });
  }

  updateEnrollment(id: string, data: Partial<Enrollment>): Observable<any> {
    return this.http.patch(`/courses/enrollments/${id}/`, data);
  }

  deleteEnrollment(id: string): Observable<any> {
    return this.http.delete(`/courses/enrollments/${id}/`);
  }
}
