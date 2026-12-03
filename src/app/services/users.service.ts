import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DepartmentRecord, RoleRecord, UserRecord } from '../shared/users-data';

export interface SaveUserPayload {
  name: string;
  email: string;
  departmentId: number;
  roleId: number;
  status: 'Ativo' | 'Inativo';
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly usersEndpoint = `${environment.apiUrl}/users`;
  private readonly departmentsEndpoint = `${environment.apiUrl}/departamentos`;
  private readonly rolesEndpoint = `${environment.apiUrl}/cargos`;

  getUsers(): Observable<UserRecord[]> {
    return this.http.get<UserRecord[]>(this.usersEndpoint);
  }

  getUserById(id: number | string): Observable<UserRecord> {
    return this.http.get<UserRecord>(`${this.usersEndpoint}/${id}`);
  }

  createUser(payload: SaveUserPayload): Observable<UserRecord> {
    return this.http.post<UserRecord>(this.usersEndpoint, payload);
  }

  updateUser(id: number | string, payload: Partial<SaveUserPayload>): Observable<UserRecord> {
    return this.http.patch<UserRecord>(`${this.usersEndpoint}/${id}`, payload);
  }

  deleteUser(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.usersEndpoint}/${id}`);
  }

  getDepartments(): Observable<DepartmentRecord[]> {
    return this.http.get<DepartmentRecord[]>(this.departmentsEndpoint);
  }

  getRoles(): Observable<RoleRecord[]> {
    return this.http.get<RoleRecord[]>(this.rolesEndpoint);
  }
}
