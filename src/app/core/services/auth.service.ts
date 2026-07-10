import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;
  private tokenKey = 'authToken';
  private userKey = 'currentUser';
  private initializationSubject = new BehaviorSubject<boolean>(false);
  public isInitialized$ = this.initializationSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = localStorage.getItem(this.tokenKey);
    const userJson = localStorage.getItem(this.userKey);
    let restoredUser: any = null;

    if (token && token !== 'session-active') {
      // Valid JWT token - check if expired
      const user = this.getUserFromToken(token);
      if (user && !this.isTokenExpired(token)) {
        restoredUser = user;
      } else {
        // Token expired - clear everything
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
      }
    } else if (token === 'session-active') {
      if (userJson) {
        try {
          const user = JSON.parse(userJson);
          if (user && user.username) {
            // Check if session is still valid (e.g. not too old)
            const loginTime = user._loginTime || 0;
            const sessionMaxAge = 24 * 60 * 60 * 1000; // 24 hours
            if (Date.now() - loginTime < sessionMaxAge) {
              const safeUser = { ...user };
              delete safeUser.password;
              restoredUser = safeUser;
            } else {
              // Session expired - clear everything
              localStorage.removeItem(this.tokenKey);
              localStorage.removeItem(this.userKey);
            }
          } else {
            localStorage.removeItem(this.tokenKey);
            localStorage.removeItem(this.userKey);
          }
        } catch (e) {
          localStorage.removeItem(this.tokenKey);
          localStorage.removeItem(this.userKey);
        }
      } else {
        localStorage.removeItem(this.tokenKey);
      }
    }

    this.currentUserSubject = new BehaviorSubject<any>(restoredUser);
    this.currentUser = this.currentUserSubject.asObservable();
    
    // Mark initialization as complete
    this.initializationSubject.next(true);
  }

  public get currentUserValue(): any {
    return this.currentUserSubject.value;
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, { username, password })
      .pipe(map(response => {
        const user = response.user || response.data?.user || response;
        const token = response.token || response.data?.token;
        
        if (token) {
          localStorage.setItem(this.tokenKey, token);
          const userData = user || this.getUserFromToken(token);
          if (userData) delete userData.password;
          this.currentUserSubject.next(userData);
        } else if (user && user.id) {
          // Session-based auth - store with login timestamp
          localStorage.setItem(this.tokenKey, 'session-active');
          const safeUser = { 
            ...user, 
            _loginTime: Date.now() // Track when session started
          };
          delete safeUser.password;
          localStorage.setItem(this.userKey, JSON.stringify(safeUser));
          this.currentUserSubject.next(safeUser);
        }
        return response;
      }));
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem(this.tokenKey);
    const user = localStorage.getItem(this.userKey);
    
    if (!token) {
      return false;
    }
    
    // Case 1: Valid JWT token (not "session-active") - check expiration
    if (token !== 'session-active') {
      if (token.length <= 10) return false;
      if (this.isTokenExpired(token)) {
        localStorage.removeItem(this.tokenKey);
        return false;
      }
      return true;
    }
    
    // Case 2: Session-based auth with stored user
    if (user !== null) {
      try {
        const parsedUser = JSON.parse(user);
        if (!parsedUser || !parsedUser.username) {
          localStorage.removeItem(this.tokenKey);
          localStorage.removeItem(this.userKey);
          return false;
        }
        // Check session age
        const sessionMaxAge = 24 * 60 * 60 * 1000; // 24 hours
        if (Date.now() - (parsedUser._loginTime || 0) > sessionMaxAge) {
          localStorage.removeItem(this.tokenKey);
          localStorage.removeItem(this.userKey);
          return false;
        }
        return true;
      } catch {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
        return false;
      }
    }
    
    return false;
  }

  getToken(): string | null {
    const token = localStorage.getItem(this.tokenKey);
    if (token && token !== 'session-active') {
      return token;
    }
    return null;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;
      const payload = JSON.parse(atob(parts[1]));
      if (!payload.exp) return false; // No expiry means never expires
      const expiryDate = new Date(0);
      expiryDate.setUTCSeconds(payload.exp);
      return expiryDate < new Date();
    } catch {
      return true;
    }
  }

  private getUserFromToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      const payload = JSON.parse(atob(parts[1]));
      const user = {
        username: payload.sub || payload.username,
        roles: payload.roles || payload.authorities || [],
        ...payload
      };
      delete user.password;
      return user;
    } catch (e) {
      return null;
    }
  }
}