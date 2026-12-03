import { Component, DestroyRef, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DataTablesModule } from 'angular-datatables';
import { Config } from 'datatables.net';
import { UsersService } from '../../services/users.service';
import { createUsersTableOptions } from '../../shared/users-data';

@Component({
  selector: 'app-users-table',
  imports: [DataTablesModule],
  templateUrl: './users-table.component.html',
  styleUrl: './users-table.component.scss',
})
export class UsersTableComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input<string>('Lista de Registros (DataTables)');
  readonly subtitle = input<string>(
    'Ordenação, busca instantânea e paginação alimentadas pela API local.'
  );

  readonly loading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);
  readonly dtOptions = signal<Config | null>(null);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.dtOptions.set(null);

    this.usersService
      .getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.dtOptions.set(createUsersTableOptions(users));
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set(
            'Não foi possível carregar os usuários da API. Verifique se a API SQLite está em execução.'
          );
          this.loading.set(false);
        },
      });
  }
}
