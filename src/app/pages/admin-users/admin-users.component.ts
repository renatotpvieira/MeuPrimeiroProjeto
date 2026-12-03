import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { DepartmentRecord, RoleRecord, UserRecord } from '../../shared/users-data';

@Component({
  selector: 'app-admin-users-page',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss',
})
export class AdminUsersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly usersService = inject(UsersService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly currentAdmin = this.authService.currentAdmin;
  readonly users = signal<UserRecord[]>([]);
  readonly departments = signal<DepartmentRecord[]>([]);
  readonly roles = signal<RoleRecord[]>([]);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly feedbackMessage = signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly statusFilter = signal<'Todos' | 'Ativo' | 'Inativo'>('Todos');

  readonly modalOpen = signal(false);
  readonly editingUser = signal<UserRecord | null>(null);
  readonly deletingUser = signal<UserRecord | null>(null);

  readonly filteredUsers = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();

    return this.users().filter((user) => {
      const matchesStatus = status === 'Todos' || user.status === status;
      const matchesQuery =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.department.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  });

  readonly userForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    departmentId: [1, [Validators.required]],
    roleId: [1, [Validators.required]],
    status: ['Ativo' as 'Ativo' | 'Inativo', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      users: this.usersService.getUsers(),
      departments: this.usersService.getDepartments(),
      roles: this.usersService.getRoles(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ users, departments, roles }) => {
          this.users.set(users);
          this.departments.set(departments);
          this.roles.set(roles);
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set(
            'Não foi possível carregar os dados. Verifique se a API SQLite está ativa.'
          );
          this.loading.set(false);
        },
      });
  }

  openCreateModal(): void {
    const firstDepartmentId = this.departments()[0]?.id ?? 1;
    const firstRoleId = this.roles()[0]?.id ?? 1;

    this.editingUser.set(null);
    this.userForm.reset({
      name: '',
      email: '',
      departmentId: firstDepartmentId,
      roleId: firstRoleId,
      status: 'Ativo',
    });
    this.modalOpen.set(true);
  }

  openEditModal(user: UserRecord): void {
    const fallbackDepartmentId =
      user.departmentId ??
      this.departments().find((d) => d.nome === user.department)?.id ??
      1;
    const fallbackRoleId =
      user.roleId ?? this.roles().find((r) => r.nome === user.role)?.id ?? 1;

    this.editingUser.set(user);
    this.userForm.reset({
      name: user.name,
      email: user.email,
      departmentId: fallbackDepartmentId,
      roleId: fallbackRoleId,
      status: user.status,
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    if (!this.saving()) {
      this.modalOpen.set(false);
      this.editingUser.set(null);
    }
  }

  saveUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.userForm.getRawValue();
    const payload = {
      name: raw.name,
      email: raw.email,
      departmentId: Number(raw.departmentId),
      roleId: Number(raw.roleId),
      status: raw.status,
    };

    const editing = this.editingUser();
    const request$ = editing
      ? this.usersService.updateUser(editing.id, payload)
      : this.usersService.createUser(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        if (editing) {
          this.users.update((list) =>
            list.map((item) => (item.id === editing.id ? saved : item))
          );
          this.feedbackMessage.set(`Usuário "${saved.name}" atualizado no SQLite.`);
        } else {
          this.users.update((list) => [...list, saved]);
          this.feedbackMessage.set(`Usuário "${saved.name}" criado no SQLite.`);
        }
        this.saving.set(false);
        this.modalOpen.set(false);
        this.editingUser.set(null);
      },
      error: (err: unknown) => {
        const message =
          err instanceof HttpErrorResponse && err.error?.message
            ? String(err.error.message)
            : 'Erro ao salvar usuário na API SQLite.';
        this.errorMessage.set(message);
        this.saving.set(false);
      },
    });
  }

  confirmDelete(user: UserRecord): void {
    this.deletingUser.set(user);
  }

  cancelDelete(): void {
    if (!this.saving()) {
      this.deletingUser.set(null);
    }
  }

  executeDelete(): void {
    const target = this.deletingUser();
    if (!target) {
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    this.usersService
      .deleteUser(target.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.users.update((list) => list.filter((item) => item.id !== target.id));
          this.feedbackMessage.set(`Usuário "${target.name}" removido do SQLite.`);
          this.saving.set(false);
          this.deletingUser.set(null);
        },
        error: () => {
          this.errorMessage.set('Erro ao excluir usuário na API SQLite.');
          this.saving.set(false);
        },
      });
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as 'Todos' | 'Ativo' | 'Inativo';
    this.statusFilter.set(value);
  }

  dismissFeedback(): void {
    this.feedbackMessage.set(null);
  }

  logout(): void {
    this.authService.logout();
  }
}
