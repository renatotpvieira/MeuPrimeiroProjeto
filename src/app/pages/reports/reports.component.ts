import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { UsersService } from '../../services/users.service';
import { getUserStats } from '../../shared/users-data';

@Component({
  selector: 'app-reports-page',
  imports: [],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class ReportsComponent {
  private readonly usersService = inject(UsersService);

  private readonly users = toSignal(
    this.usersService.getUsers().pipe(catchError(() => of([]))),
    { initialValue: [] }
  );

  readonly stats = computed(() => getUserStats(this.users()));

  readonly activityRate = computed(() => {
    const { totalUsers, activeUsers } = this.stats();
    return totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(0) : '0';
  });
}
