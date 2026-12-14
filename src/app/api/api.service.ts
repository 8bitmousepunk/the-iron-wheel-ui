import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.local';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);

  get<T = unknown>(path: string, options?: {
    params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>
  }): Observable<T> {
    return this.http.get<T>(`${environment.baseUrl}/${path}`, options);
  }

  post(path: string, body: any | null, options?: {
    params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>
  }): Observable<any> {
    return this.http.post(`${environment.baseUrl}/${path}`, body, options);
  }

  patch<T = unknown>(path: string, body: unknown, options?: {
    params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>
  }): Observable<T> {
    return this.http.patch<T>(`${environment.baseUrl}/${path}`, body, options);
  }

  delete(path: string, options?: {
    params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>
  }): Observable<any> {
    return this.http.delete(`${environment.baseUrl}/${path}`, options);
  }
}
