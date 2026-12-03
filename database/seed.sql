PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO departamentos (id, nome, descricao, ativo) VALUES
  (1, 'Engenharia', 'Desenvolvimento de software e arquitetura de sistemas', 1),
  (2, 'Produto', 'Estratégia, roadmap e gestão de produto', 1),
  (3, 'Design', 'Experiência do usuário e interface', 1),
  (4, 'Dados', 'Engenharia de dados e Business Intelligence', 1),
  (5, 'Financeiro', 'Controladoria, finanças e faturamento', 1),
  (6, 'Suporte', 'Atendimento e suporte técnico ao cliente', 1);

INSERT OR IGNORE INTO cargos (id, nome, nivel, departamento_id) VALUES
  (1, 'Tech Lead', 'Liderança', 1),
  (2, 'Product Manager', 'Gestão', 2),
  (3, 'UX Designer', 'Pleno', 3),
  (4, 'Dev Frontend', 'Pleno', 1),
  (5, 'Analista de BI', 'Pleno', 4),
  (6, 'Dev Backend', 'Sênior', 1),
  (7, 'Controller', 'Gestão', 5),
  (8, 'Especialista', 'Sênior', 6),
  (9, 'Product Designer', 'Sênior', 2),
  (10, 'Engenheiro de Dados', 'Sênior', 4);

INSERT OR IGNORE INTO usuarios (id, nome, email, departamento_id, cargo_id, status) VALUES
  (1, 'Ana Paula Silva', 'ana.silva@exemplo.com', 1, 1, 'Ativo'),
  (2, 'Bruno Oliveira', 'bruno.oliveira@exemplo.com', 2, 2, 'Ativo'),
  (3, 'Carla Mendes', 'carla.mendes@exemplo.com', 3, 3, 'Ativo'),
  (4, 'Daniel Costa', 'daniel.costa@exemplo.com', 1, 4, 'Inativo'),
  (5, 'Eduarda Santos', 'eduarda.santos@exemplo.com', 4, 5, 'Ativo'),
  (6, 'Felipe Rocha', 'felipe.rocha@exemplo.com', 1, 6, 'Ativo'),
  (7, 'Gabriela Lima', 'gabriela.lima@exemplo.com', 5, 7, 'Ativo'),
  (8, 'Henrique Alves', 'henrique.alves@exemplo.com', 6, 8, 'Inativo'),
  (9, 'Isabela Ferreira', 'isabela.ferreira@exemplo.com', 2, 9, 'Ativo'),
  (10, 'João Pedro Martins', 'joao.martins@exemplo.com', 4, 10, 'Ativo');

INSERT OR IGNORE INTO admins (id, nome, email, password, role) VALUES
  (1, 'Administrador Principal', 'admin@exemplo.com', 'admin123', 'Super Admin');
