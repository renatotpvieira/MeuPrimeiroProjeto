import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { UsersService } from '../../services/users.service';
import { getUserStats } from '../../shared/users-data';
import { UsersTableComponent } from '../../shared/users-table/users-table.component';

@Component({
  selector: 'app-dashboard-page',
  imports: [UsersTableComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly usersService = inject(UsersService);

  private readonly users = toSignal(
    this.usersService.getUsers().pipe(catchError(() => of([]))),
    { initialValue: [] }
  );

  readonly stats = computed(() => getUserStats(this.users()));
}
