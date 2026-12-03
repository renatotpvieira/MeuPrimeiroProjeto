import { Component } from '@angular/core';
import { UsersTableComponent } from '../../shared/users-table/users-table.component';

@Component({
  selector: 'app-users-page',
  imports: [UsersTableComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent {}
