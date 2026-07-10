import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private searchSubject = new BehaviorSubject<string>('');
  public search$: Observable<string> = this.searchSubject.asObservable();

  constructor() {}

  setSearchTerm(term: string): void {
    this.searchSubject.next(term);
  }

  getSearchTerm(): string {
    return this.searchSubject.value;
  }

  clearSearch(): void {
    this.searchSubject.next('');
  }
}