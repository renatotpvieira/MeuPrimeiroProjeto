import { Component, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export interface NavItem {
  path: string;
  label: string;
  description: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private readonly authService = inject(AuthService);

  readonly isOpen = input<boolean>(false);
  readonly closeSidebar = output<void>();

  readonly isAuthenticated = this.authService.isAuthenticated;

  readonly navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', description: 'Visão geral e tabela' },
    { path: '/users', label: 'Usuários', description: 'Listagem DataTables' },
    { path: '/reports', label: 'Relatórios', description: 'Indicadores da API' },
    { path: '/settings', label: 'Configurações', description: 'Variáveis de ambiente' },
  ];

  readonly adminItems: NavItem[] = [
    { path: '/admin/users', label: 'CRUD de Usuários', description: 'Criar, editar e excluir' },
  ];
}
