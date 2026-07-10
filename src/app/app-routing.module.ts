import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { LoginGuard } from './core/guards/login.guard';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: AuthLayoutComponent,
    canActivate: [LoginGuard],
    children: [
      {
        path: '',
        loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
      }
    ]
  },
  {
    path: 'dashboard',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule) }
    ]
  },
  {
    path: 'lead-types',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/lead-types/lead-types.module').then(m => m.LeadTypesModule) }
    ]
  },
  {
    path: 'customer-leads',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/customer-leads/customer-leads.module').then(m => m.CustomerLeadsModule) }
    ]
  },
  {
    path: 'follow-ups',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/follow-ups/follow-ups.module').then(m => m.FollowUpsModule) }
    ]
  },
  {
    path: 'notes',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/notes/notes.module').then(m => m.NotesModule) }
    ]
  },
  {
    path: 'reminders',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/reminders/reminders.module').then(m => m.RemindersModule) }
    ]
  },
  {
    path: 'reports',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/reports/reports.module').then(m => m.ReportsModule) }
    ]
  },
  {
    path: 'settings',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadChildren: () => import('./features/settings/settings.module').then(m => m.SettingsModule) }
    ]
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
