import { Config } from 'datatables.net';

export interface UserRecord {
  id: number | string;
  name: string;
  email: string;
  department: string;
  role: string;
  departmentId?: number;
  roleId?: number;
  status: 'Ativo' | 'Inativo';
}

export interface DepartmentRecord {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: number;
}

export interface RoleRecord {
  id: number;
  nome: string;
  nivel: string;
  departamentoId: number | null;
  departamento: string | null;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  departmentsCount: number;
}

export function getUserStats(users: UserRecord[]): UserStats {
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'Ativo').length;
  const departmentsCount = new Set(users.map((u) => u.department)).size;
  return { totalUsers, activeUsers, departmentsCount };
}

export function createUsersTableOptions(users: UserRecord[]): Config {
  return {
    data: users,
    pageLength: 5,
    lengthMenu: [5, 10, 25],
    pagingType: 'full_numbers',
    columns: [
      { title: 'ID', data: 'id' },
      { title: 'Nome', data: 'name' },
      { title: 'E-mail', data: 'email' },
      { title: 'Departamento', data: 'department' },
      { title: 'Cargo', data: 'role' },
      {
        title: 'Status',
        data: 'status',
        render: (status: UserRecord['status']) => {
          const badgeClass =
            status === 'Ativo'
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-100 text-slate-600';
          return `<span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}">${status}</span>`;
        },
      },
    ],
    language: {
      search: 'Buscar:',
      lengthMenu: 'Mostrar _MENU_ registros',
      info: 'Exibindo _START_ a _END_ de _TOTAL_ registros',
      infoEmpty: 'Nenhum registro disponível',
      zeroRecords: 'Nenhum registro encontrado',
      paginate: {
        first: 'Primeiro',
        last: 'Último',
        next: 'Próximo',
        previous: 'Anterior',
      },
    },
  };
}
