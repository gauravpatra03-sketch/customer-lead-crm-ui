import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LoginGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return this.authService.isInitialized$.pipe(
      filter(initialized => initialized),
      take(1),
      switchMap(() => {
        const isLoggedIn = this.authService.isLoggedIn();
        
        if (isLoggedIn) {
          // User is already logged in, redirect to dashboard
          this.router.navigate(['/dashboard'], { replaceUrl: true });
          return of(false);
        } else {
          // User is not logged in, allow access to login page
          return of(true);
        }
      })
    );
  }
}
