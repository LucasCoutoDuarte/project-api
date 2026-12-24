# 🏥 API de Cadastro — Médicos e Dentistas Voluntários

API REST desenvolvida com **Node.js** e **Express** para cadastro de profissionais voluntários (médicos e dentistas) que desejam participar de ações sociais de saúde.

---

## 🚀 Tecnologias Utilizadas

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [dotenv](https://www.npmjs.com/package/dotenv)
- [ESLint](https://eslint.org/) *(ambiente de desenvolvimento)*

---

## 📁 Estrutura do Projeto

```
project-api/
├── .github/workflows/ci.yml   # Lint e testes automáticos no GitHub
├── src/
│   ├── app.js                 # Configuração do Express
│   ├── middlewares/
│   │   ├── erros.js           # Respostas de erro em JSON
│   │   ├── exigirLogin.js     # Login para ver os cadastros
│   │   └── validarCadastro.js # Validação dos dados
│   └── routes/
│       └── cadastros.js       # Rotas de cadastro
├── test/
│   └── cadastros.test.js      # Testes automatizados
├── .env.example               # Modelo das variáveis de ambiente
├── eslint.config.js           # Regras do lint
├── package.json               # Dependências e scripts
└── server.js                  # Ponto de entrada da aplicação
```

---

## ⚙️ Como Executar o Projeto

### Pré-requisitos

- Node.js 22.13 ou superior (já inclui o npm)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/LucasCoutoDuarte/project-api.git

# Acesse a pasta do projeto
cd project-api

# Instale as dependências
npm install
```

### Variáveis de Ambiente

Copie o modelo e defina uma senha em `ADMIN_SENHA`. Sem usuário e senha, o servidor não inicia.

```bash
cp .env.example .env
```

| Variável        | Obrigatória | Descrição                              |
|-----------------|-------------|----------------------------------------|
| `ADMIN_USUARIO` | Sim         | Usuário para consultar os cadastros    |
| `ADMIN_SENHA`   | Sim         | Senha para consultar os cadastros      |
| `PORT`          | Não         | Porta do servidor (padrão: `3000`)     |

Use uma senha longa e aleatória. Este comando gera uma:

```bash
node -p "crypto.randomBytes(24).toString('base64url')"
```

### Rodando o servidor

```bash
npm run dev   # reinicia sozinho a cada alteração
npm start     # execução normal
```

O servidor estará disponível em: `http://localhost:3000`

---

## 📌 Rotas da API

### `GET /cadastros`
Retorna todos os profissionais cadastrados. 🔒 Exige login.

O login usa HTTP Basic, com o usuário e a senha definidos no `.env`:

```bash
curl -u admin http://localhost:3000/cadastros   # o curl pede a senha
```

No navegador, a janela de login aparece sozinha.

> Em produção, use sempre HTTPS: o HTTP Basic não criptografa a senha.

**Resposta de exemplo:**
```json
[
  {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "11999998888",
    "mensagem": "Quero ser voluntário"
  }
]
```

---

### `POST /cadastros`
Cadastra um novo profissional voluntário. Não exige login.

**Body (JSON):**
```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "telefone": "11999998888",
  "mensagem": "Quero ser voluntário"
}
```

**Resposta de sucesso (201):**
```json
{
  "message": "Cadastro criado com sucesso",
  "cadastro": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "11999998888",
    "mensagem": "Quero ser voluntário"
  }
}
```

---

## ✅ Validações

| Campo      | Regra                                      |
|------------|--------------------------------------------|
| `nome`     | Obrigatório, mínimo de 3 caracteres        |
| `email`    | Obrigatório, deve ser um e-mail válido     |
| `telefone` | Obrigatório, texto com 10 ou 11 dígitos    |
| `mensagem` | Opcional, texto de até 500 caracteres      |

Espaços no começo e no fim de `nome`, `email` e `telefone` são removidos.

## ⚠️ Erros

Todos os erros são retornados em JSON:

```json
{
  "error": "O campo email é obrigatório e deve ser um email válido."
}
```

| Status | Quando acontece                                       |
|--------|-------------------------------------------------------|
| `400`  | Dados inválidos, JSON malformado ou corpo não JSON    |
| `401`  | Usuário ou senha ausentes ou incorretos               |
| `404`  | Rota inexistente                                      |
| `413`  | Corpo da requisição maior que 100 KB                  |
| `500`  | Erro interno do servidor                              |

---

## 🗃️ Armazenamento

Os dados são armazenados **em memória** utilizando um array JavaScript. As informações são perdidas ao reiniciar o servidor.

---

## 🧪 Testes

```bash
npm test       # testes automatizados
npm run lint   # verificação do código
```

### Testando com Postman

1. Abra o Postman
2. Crie uma requisição `GET` para `http://localhost:3000/cadastros` e, na aba **Authorization**, escolha **Basic Auth** e preencha o usuário e a senha
3. Crie uma requisição `POST` para `http://localhost:3000/cadastros` com o body em JSON

---

## 👨‍💻 Autor

Desenvolvido por **Lucas Couto Duarte**.
