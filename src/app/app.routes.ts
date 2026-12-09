import { Routes } from '@angular/router';
import { adminAuthGuard, adminGuestGuard } from './guards/admin-auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    title: 'Dashboard - Meu Primeiro Projeto',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'users',
    title: 'Usuários - Meu Primeiro Projeto',
    loadComponent: () =>
      import('./pages/users/users.component').then((m) => m.UsersComponent),
  },
  {
    path: 'reports',
    title: 'Relatórios - Meu Primeiro Projeto',
    loadComponent: () =>
      import('./pages/reports/reports.component').then((m) => m.ReportsComponent),
  },
  {
    path: 'settings',
    title: 'Configurações - Meu Primeiro Projeto',
    loadComponent: () =>
      import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
  },
  {
    path: 'admin',
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      {
        path: 'login',
        title: 'Login Admin - Meu Primeiro Projeto',
        canActivate: [adminGuestGuard],
        loadComponent: () =>
          import('./pages/admin-login/admin-login.component').then((m) => m.AdminLoginComponent),
      },
      {
        path: 'users',
        title: 'Administração de Usuários - Meu Primeiro Projeto',
        canActivate: [adminAuthGuard],
        loadComponent: () =>
          import('./pages/admin-users/admin-users.component').then((m) => m.AdminUsersComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
