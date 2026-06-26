# 🛒 Gestor de Pedidos

> Aplicação full-stack de gerenciamento de pedidos, construída do zero com o objetivo de **entender de verdade** como backend e frontend se conectam — com foco especial em arquitetura de API REST, autenticação e fluxo de dados entre as duas pontas.

Este projeto nasceu menos como "mais um CRUD" e mais como um **estudo aprofundado**: cada decisão (por que JWT, por que congelar o preço no item, por que validar no backend, o que é uma rota protegida) foi tomada de forma consciente, priorizando o entendimento sobre a entrega rápida.

---

## 📸 Telas

> _Substitua os caminhos abaixo pelas suas imagens (coloque os prints na pasta `/screenshots` do repositório)._

| Vitrine de Produtos | Fazer Pedido |
|---|---|
| ![Vitrine](./screenshots/vitrine.png) | ![Fazer Pedido](./screenshots/fazer-pedido.png) |

| Login | Painel Admin |
|---|---|
| ![Login](./screenshots/login.png) | ![Admin](./screenshots/admin.png) |

---

## 🎯 O foco do projeto

O objetivo central foi **maximizar o aprendizado sobre a conexão backend ↔ frontend**. Em vez de usar abstrações prontas, construí cada camada manualmente para entender o que acontece "por baixo":

- Como uma requisição sai do React, viaja pela rede e chega no Express
- Como o backend autentica, autoriza e responde
- Como o frontend consome, guarda o token e reage às respostas
- Por que certas responsabilidades vivem no backend (segurança) e outras no frontend (experiência)

Cada conceito de REST foi estudado e aplicado intencionalmente: os verbos HTTP corretos (GET, POST, PATCH), os status codes adequados (201, 401, 403, 404, 409), modelagem relacional, e separação de responsabilidades.

---

## ⚙️ Funcionalidades

- 🔐 **Autenticação completa** — cadastro e login com JWT e senhas protegidas com bcrypt
- 🛍️ **Catálogo público** — qualquer visitante navega pelos produtos sem login
- 📦 **Criação de pedidos** — usuário autenticado monta um pedido com vários produtos e quantidades, com total calculado em tempo real
- 📜 **Histórico pessoal** — cada usuário vê apenas os próprios pedidos
- 👑 **Painel administrativo** — admin visualiza todos os pedidos e atualiza o status (pendente → enviado → entregue)
- 🌗 **Tema claro/escuro** — toggle de dark mode
- ⏱️ **Tratamento de sessão expirada** — requisições autenticadas centralizadas que deslogam automaticamente em caso de token inválido

---

## 🧠 Conceitos aplicados

Este projeto foi uma oportunidade de praticar e consolidar:

**Backend**
- Arquitetura REST e uso correto dos verbos HTTP
- Autenticação (JWT) vs. Autorização (middleware de papel/admin)
- Hash de senhas com bcrypt
- Modelagem relacional com tabela de ligação (pedidos → itens → produtos)
- Transações (princípio tudo-ou-nada na criação de pedidos)
- JOINs de múltiplas tabelas
- Prepared statements (proteção contra SQL Injection)
- Variáveis de ambiente para dados sensíveis
- Status codes semânticos

**Frontend**
- React com Context API para estado global de autenticação
- Rotas e rotas protegidas (React Router)
- Hook customizado para requisições autenticadas
- Gerenciamento de estado com useState/useEffect/useContext
- Renderização condicional e listas
- Consumo de API com tratamento de erros

---

## 🛠️ Tecnologias

**Backend**
- Node.js + Express
- MySQL (mysql2)
- JWT (jsonwebtoken) + bcrypt
- dotenv + cors

**Frontend**
- React + Vite
- React Router
- Tailwind CSS

---

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js instalado
- MySQL instalado e rodando

### 1. Clone o repositório
```bash
git clone https://github.com/Americanoooo/gestor-pedidos-fullstack
cd gestor-de-pedidos
```

### 2. Configure o banco de dados
Crie o banco e as tabelas no MySQL (script em `backend/database.sql`, se aplicável):
```sql
-- ============================================
-- Gestor de Pedidos - Script de criação do banco
-- ============================================

-- Cria o banco de dados (utf8mb4 para suportar acentos e emojis)
CREATE DATABASE IF NOT EXISTS loja_pedidos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE loja_pedidos;

-- ============================================
-- Tabela: usuarios
-- ============================================
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  papel ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Tabela: produtos
-- ============================================
CREATE TABLE produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Tabela: pedidos (cabeçalho do pedido)
-- ============================================
CREATE TABLE pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  status ENUM('pendente', 'enviado', 'entregue') NOT NULL DEFAULT 'pendente',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ============================================
-- Tabela: pedido_itens (itens de cada pedido)
-- Tabela de ligação entre pedidos e produtos.
-- O preco_unitario é "congelado" no momento da compra.
-- ============================================
CREATE TABLE pedido_itens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade INT NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

-- ============================================
-- Dados de exemplo (opcional)
-- ============================================
INSERT INTO produtos (nome, preco) VALUES
('Café 500g', 24.90),
('Teclado Mecânico RGB', 289.90),
('Mouse Gamer 16000 DPI', 159.90),
('Headset Sem Fio', 349.90),
('Webcam Full HD 1080p', 199.90),
('Monitor 27" 144Hz', 1499.00),
('SSD NVMe 1TB', 459.90),
('Cadeira Gamer Ergonômica', 1199.00),
('Hub USB-C 7 em 1', 189.90),
('Microfone Condensador', 399.90),
('Notebook 15" 16GB RAM', 3899.00),
('Suporte para Notebook', 89.90);

-- ============================================
-- Para criar um usuário admin:
-- (primeiro cadastre o usuário pela aplicação, depois rode:)
-- UPDATE usuarios SET papel = 'admin' WHERE id = 1;
-- ============================================

### 3. Configure o backend
```bash
cd backend
npm install
```

Crie um arquivo `.env` na pasta `backend` com:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=loja_pedidos
JWT_SECRET=seu_segredo_aqui
```

Inicie o servidor:
```bash
node index.js
```
O backend roda em `http://localhost:3000`.

### 4. Configure o frontend
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
O frontend roda em `http://localhost:5173`.

### 5. Crie um usuário admin (opcional)
Para acessar o painel administrativo, promova um usuário no banco:
```sql
UPDATE usuarios SET papel = 'admin' WHERE id = 1;
```

---

## 📂 Estrutura do projeto

```
gestor-de-pedidos/
├── backend/
│   ├── index.js          # rotas e servidor Express
│   ├── db.js             # conexão com o MySQL (pool)
│   ├── auth.js           # middlewares de autenticação e autorização
│   └── .env              # variáveis de ambiente (não versionado)
└── frontend/
    └── src/
        ├── App.jsx              # rotas da aplicação
        ├── AuthContext.jsx      # context de autenticação
        ├── useFetchAutenticado.js  # hook para requisições autenticadas
        ├── Navbar.jsx
        ├── Login.jsx
        ├── Cadastro.jsx
        ├── Produtos.jsx
        ├── CriarPedido.jsx
        ├── Pedidos.jsx
        └── Admin.jsx
```

---

## 📌 Notas

Projeto desenvolvido com fins de estudo e portfólio, com ênfase em compreender profundamente a comunicação entre frontend e backend e os fundamentos de uma API REST. Cada funcionalidade foi construída e depurada manualmente, priorizando o entendimento de cada camada da aplicação.