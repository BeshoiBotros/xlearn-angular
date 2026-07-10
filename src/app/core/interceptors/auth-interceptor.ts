import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CookieService } from 'ngx-cookie-service';
import { catchError, throwError, switchMap, BehaviorSubject, filter, take } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

let isRefreshing = false;
let refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const cookieService = inject(CookieService);
  const http = inject(HttpClient);
  const router = inject(Router);

  let API_URL = environment.apiUrl;
  let baseURL = API_URL;

  // Handle tenant domain override
  if (typeof window !== 'undefined') {
    const tenantDomain = localStorage.getItem('tenant_domain');
    if (tenantDomain) {
      const isSecureApi = API_URL.startsWith('https');
      const protocol = isSecureApi ? 'https:' : window.location.protocol;
      baseURL = `${protocol}//${tenantDomain}`;
    }
  }

  // Skip intercepting local assets
  if (req.url.includes('i18n/') || req.url.includes('assets/')) {
    return next(req);
  }

  // Determine full URL
  const isRelative = !req.url.startsWith('http');
  const fullUrl = isRelative ? `${baseURL}${req.url.startsWith('/') ? '' : '/'}${req.url}` : req.url;

  // Clone request to add headers, params, and baseURL
  let newReq = req.clone({ url: fullUrl });

  // Add Auth Token
  const token = cookieService.get('access_token');
  if (token) {
    newReq = newReq.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  // Add lang param
  if (typeof window !== 'undefined') {
    const lang = localStorage.getItem('language') || 'en';
    newReq = newReq.clone({
      setParams: { lang }
    });
  }

  return next(newReq).pipe(
    catchError((error) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        // Prevent infinite loop if refresh fails
        if (newReq.url.includes('/accounts/token/refresh/')) {
          cookieService.delete('access_token');
          cookieService.delete('refresh_token');
          router.navigate(['/login']);
          return throwError(() => error);
        }

        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          const refreshToken = cookieService.get('refresh_token');
          if (refreshToken) {
            return http.post(`${API_URL}/accounts/token/refresh/`, { refresh: refreshToken }).pipe(
              switchMap((response: any) => {
                isRefreshing = false;
                const newAccessToken = response.access;
                cookieService.set('access_token', newAccessToken, undefined, '/', undefined, true, 'Strict');
                refreshTokenSubject.next(newAccessToken);
                
                const retriedReq = newReq.clone({
                  setHeaders: { Authorization: `Bearer ${newAccessToken}` }
                });
                return next(retriedReq);
              }),
              catchError((refreshError) => {
                isRefreshing = false;
                cookieService.delete('access_token');
                cookieService.delete('refresh_token');
                router.navigate(['/login']);
                return throwError(() => refreshError);
              })
            );
          } else {
            isRefreshing = false;
            router.navigate(['/login']);
          }
        } else {
          return refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap((token) => {
              const retriedReq = newReq.clone({
                setHeaders: { Authorization: `Bearer ${token}` }
              });
              return next(retriedReq);
            })
          );
        }
      }
      return throwError(() => error);
    })
  );
};
