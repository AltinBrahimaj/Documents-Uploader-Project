import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TagsService {

  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl + 'Tags/';

  getTags(): Observable<string[]> {
    return this.http.get<string[]>(this.baseUrl);
  }
}
