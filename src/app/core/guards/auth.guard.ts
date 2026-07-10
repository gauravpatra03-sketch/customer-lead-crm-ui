import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { filter, take, map, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return this.authService.isInitialized$.pipe(
      filter(initialized => initialized),
      take(1),
      switchMap(() => {
        const isLoggedIn = this.authService.isLoggedIn();
        
        if (isLoggedIn) {
          return of(true);
        } else {
          this.router.navigate(['/login'], { queryParams: { returnUrl: state.url }, replaceUrl: true });
          return of(false);
        }
      })
    );
  }
}
