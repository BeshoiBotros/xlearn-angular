import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserRole } from './auth.service';

export interface KPIData {
  total_courses?: number;
  active_students?: number;
  total_revenue?: number;
  total_instructors?: number;
  total_enrollments?: number;
  total_salesmen?: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  enrollments: number;
}

export interface TopCourseData {
  course_name: string;
  total_revenue: number;
  total_enrollments: number;
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {

  constructor(private http: HttpClient) { }

  getKPIs(role: UserRole): Observable<KPIData> {
    let endpoint = '';
    if (role === 'ORGANIZATION_ADMIN' || role === 'SUPER_ADMIN') {
      endpoint = '/courses/kpis/admin/';
    } else if (role === 'DOCTOR') {
      endpoint = '/courses/kpis/doctor/';
    } else if (role === 'ASSISTANT') {
      endpoint = '/courses/kpis/assistant/';
    } else if (role === 'SALES_ADMIN') {
      endpoint = '/courses/kpis/sales-admin/';
    } else if (role === 'SALESMAN') {
      endpoint = '/courses/kpis/salesman/';
    } else {
      throw new Error("Invalid role for KPIs");
    }
    
    return this.http.get<KPIData>(endpoint);
  }

  getDailyRevenue(startDate?: string, endDate?: string): Observable<RevenueData[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('start_date', startDate);
    if (endDate) params = params.set('end_date', endDate);
    
    return this.http.get<RevenueData[]>('/courses/kpis/daily-revenue-enrollments/', { params });
  }

  getTopCourses(limit: number = 5): Observable<TopCourseData[]> {
    let params = new HttpParams().set('limit', limit.toString());
    return this.http.get<TopCourseData[]>('/courses/kpis/top-courses/', { params });
  }
}
