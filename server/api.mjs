import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(currentDir, '..');
const dbPath = resolve(rootDir, 'database', 'app.db');
const schemaPath = resolve(rootDir, 'database', 'schema.sql');
const seedPath = resolve(rootDir, 'database', 'seed.sql');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || 'localhost';

function openDatabase() {
  const isNew = !existsSync(dbPath);
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  if (isNew) {
    db.exec(readFileSync(schemaPath, 'utf8'));
    db.exec(readFileSync(seedPath, 'utf8'));
  }

  return db;
}

const db = openDatabase();

const USER_SELECT_SQL = `
  SELECT
    u.id,
    u.nome AS name,
    u.email,
    d.nome AS department,
    c.nome AS role,
    u.departamento_id AS departmentId,
    u.cargo_id AS roleId,
    u.status
  FROM usuarios u
  INNER JOIN departamentos d ON d.id = u.departamento_id
  INNER JOIN cargos c ON c.id = u.cargo_id
`;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(payload === null ? '' : JSON.stringify(payload));
}

function sendNoContent(res) {
  res.writeHead(204, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end();
}

function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        rejectBody(new Error('Payload muito grande.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolveBody({});
        return;
      }
      try {
        resolveBody(JSON.parse(raw));
      } catch {
        rejectBody(new Error('JSON inválido no corpo da requisição.'));
      }
    });
    req.on('error', rejectBody);
  });
}

function resolveDepartmentId(body) {
  if (body.departmentId !== undefined && body.departmentId !== null) {
    const dept = db
      .prepare('SELECT id FROM departamentos WHERE id = ?')
      .get(Number(body.departmentId));
    return dept ? dept.id : null;
  }
  if (typeof body.department === 'string' && body.department.trim()) {
    const dept = db
      .prepare('SELECT id FROM departamentos WHERE LOWER(nome) = LOWER(?)')
      .get(body.department.trim());
    return dept ? dept.id : null;
  }
  return null;
}

function resolveRoleId(body) {
  if (body.roleId !== undefined && body.roleId !== null) {
    const role = db.prepare('SELECT id FROM cargos WHERE id = ?').get(Number(body.roleId));
    return role ? role.id : null;
  }
  if (typeof body.role === 'string' && body.role.trim()) {
    const role = db
      .prepare('SELECT id FROM cargos WHERE LOWER(nome) = LOWER(?)')
      .get(body.role.trim());
    return role ? role.id : null;
  }
  return null;
}

function getUserById(id) {
  return db.prepare(`${USER_SELECT_SQL} WHERE u.id = ?`).get(Number(id)) ?? null;
}

function handleSqliteError(res, err) {
  const message = err instanceof Error ? err.message : 'Erro interno no banco SQLite.';
  if (message.includes('UNIQUE constraint failed: usuarios.email')) {
    sendJson(res, 409, { message: 'Já existe um usuário cadastrado com este e-mail.' });
    return;
  }
  if (message.includes('CHECK constraint failed')) {
    sendJson(res, 400, { message: 'Status inválido. Use "Ativo" ou "Inativo".' });
    return;
  }
  sendJson(res, 500, { message });
}

const server = createServer(async (req, res) => {
  if (!req.url || !req.method) {
    sendJson(res, 400, { message: 'Requisição inválida.' });
    return;
  }

  if (req.method === 'OPTIONS') {
    sendNoContent(res);
    return;
  }

  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  try {
    if (req.method === 'GET' && pathname === '/health') {
      sendJson(res, 200, { status: 'ok', database: 'sqlite' });
      return;
    }

    if (req.method === 'POST' && pathname === '/auth/login') {
      const body = await readJsonBody(req);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      const admin = db
        .prepare(
          'SELECT id, nome AS name, email, role FROM admins WHERE LOWER(email) = ? AND password = ?'
        )
        .get(email, password);

      if (!admin) {
        sendJson(res, 401, { message: 'E-mail ou senha de administrador inválidos.' });
        return;
      }

      sendJson(res, 200, admin);
      return;
    }

    if (req.method === 'GET' && pathname === '/departamentos') {
      const rows = db
        .prepare('SELECT id, nome, descricao, ativo FROM departamentos ORDER BY nome')
        .all();
      sendJson(res, 200, rows);
      return;
    }

    if (req.method === 'GET' && pathname === '/cargos') {
      const rows = db
        .prepare(
          `SELECT
            c.id,
            c.nome,
            c.nivel,
            c.departamento_id AS departamentoId,
            d.nome AS departamento
          FROM cargos c
          LEFT JOIN departamentos d ON d.id = c.departamento_id
          ORDER BY c.nome`
        )
        .all();
      sendJson(res, 200, rows);
      return;
    }

    if (req.method === 'GET' && pathname === '/users') {
      const rows = db.prepare(`${USER_SELECT_SQL} ORDER BY u.id`).all();
      sendJson(res, 200, rows);
      return;
    }

    if (req.method === 'POST' && pathname === '/users') {
      const body = await readJsonBody(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const status = body.status === 'Inativo' ? 'Inativo' : 'Ativo';
      const departmentId = resolveDepartmentId(body);
      const roleId = resolveRoleId(body);

      if (!name || !email || !departmentId || !roleId) {
        sendJson(res, 400, {
          message: 'Campos obrigatórios: name, email, departamento e cargo válidos.',
        });
        return;
      }

      try {
        const result = db
          .prepare(
            'INSERT INTO usuarios (nome, email, departamento_id, cargo_id, status) VALUES (?, ?, ?, ?, ?)'
          )
          .run(name, email, departmentId, roleId, status);

        const created = getUserById(result.lastInsertRowid);
        sendJson(res, 201, created);
      } catch (err) {
        handleSqliteError(res, err);
      }
      return;
    }

    const userMatch = pathname.match(/^\/users\/(\d+)$/);
    if (userMatch) {
      const userId = Number(userMatch[1]);
      const existing = getUserById(userId);

      if (!existing) {
        sendJson(res, 404, { message: 'Usuário não encontrado.' });
        return;
      }

      if (req.method === 'GET') {
        sendJson(res, 200, existing);
        return;
      }

      if (req.method === 'PATCH' || req.method === 'PUT') {
        const body = await readJsonBody(req);
        const name =
          typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name;
        const email =
          typeof body.email === 'string' && body.email.trim()
            ? body.email.trim().toLowerCase()
            : existing.email;
        const status =
          body.status === 'Ativo' || body.status === 'Inativo' ? body.status : existing.status;

        const hasDeptInput = body.departmentId !== undefined || body.department !== undefined;
        const departmentId = hasDeptInput ? resolveDepartmentId(body) : existing.departmentId;

        const hasRoleInput = body.roleId !== undefined || body.role !== undefined;
        const roleId = hasRoleInput ? resolveRoleId(body) : existing.roleId;

        if (!departmentId || !roleId) {
          sendJson(res, 400, { message: 'Departamento ou cargo informado não encontrado.' });
          return;
        }

        try {
          db.prepare(
            'UPDATE usuarios SET nome = ?, email = ?, departamento_id = ?, cargo_id = ?, status = ? WHERE id = ?'
          ).run(name, email, departmentId, roleId, status, userId);

          sendJson(res, 200, getUserById(userId));
        } catch (err) {
          handleSqliteError(res, err);
        }
        return;
      }

      if (req.method === 'DELETE') {
        db.prepare('DELETE FROM usuarios WHERE id = ?').run(userId);
        sendNoContent(res);
        return;
      }
    }

    sendJson(res, 404, { message: 'Rota não encontrada.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao processar requisição.';
    sendJson(res, 400, { message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`API SQLite em execução em http://${HOST}:${PORT}`);
  console.log(`Banco de dados: ${dbPath}`);
});
