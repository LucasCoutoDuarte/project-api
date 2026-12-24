# API de Cadastro de Voluntários da Saúde

[![CI](https://github.com/LucasCoutoDuarte/project-api/actions/workflows/ci.yml/badge.svg)](https://github.com/LucasCoutoDuarte/project-api/actions/workflows/ci.yml)

API REST em Node.js e Express para cadastrar médicos e dentistas que querem participar como voluntários de ações sociais de saúde.

Qualquer pessoa pode enviar um cadastro. A lista de cadastros contém dados pessoais e só pode ser consultada com usuário e senha.

## Sumário

- [Como executar](#como-executar)
- [Configuração](#configuração)
- [Uso da API](#uso-da-api)
- [Desenvolvimento](#desenvolvimento)
- [Limitações](#limitações)
- [Autor e licença](#autor-e-licença)

## Como executar

É necessário ter o [Node.js](https://nodejs.org/) 22.13 ou superior.

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/LucasCoutoDuarte/project-api.git
   cd project-api
   npm install
   ```

2. Crie o arquivo de configuração:

   ```bash
   cp .env.example .env
   ```

3. Gere uma senha e coloque o resultado em `ADMIN_SENHA`, no arquivo `.env`:

   ```bash
   node -p "crypto.randomBytes(24).toString('base64url')"
   ```

4. Inicie o servidor:

   ```bash
   npm start
   ```

A API fica disponível em `http://localhost:3000`.

## Configuração

As variáveis são lidas do ambiente ou do arquivo `.env`, que não é enviado ao Git.

| Variável        | Obrigatória | Padrão | Descrição                           |
|-----------------|-------------|--------|-------------------------------------|
| `ADMIN_USUARIO` | Sim         | —      | Usuário para consultar os cadastros |
| `ADMIN_SENHA`   | Sim         | —      | Senha para consultar os cadastros   |
| `PORT`          | Não         | `3000` | Porta do servidor                   |

Sem `ADMIN_USUARIO` e `ADMIN_SENHA`, o servidor não inicia.

## Uso da API

| Método | Rota         | Login | Descrição                  |
|--------|--------------|-------|----------------------------|
| `POST` | `/cadastros` | Não   | Cadastra um voluntário     |
| `GET`  | `/cadastros` | Sim   | Lista todos os cadastros   |

### Criar um cadastro

```bash
curl -X POST http://localhost:3000/cadastros \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "11999998888",
    "mensagem": "Quero ser voluntário"
  }'
```

Resposta `201 Created`:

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

Todos os campos são enviados como texto:

| Campo      | Obrigatório | Regra                                        |
|------------|-------------|----------------------------------------------|
| `nome`     | Sim         | Pelo menos 3 caracteres                      |
| `email`    | Sim         | E-mail em formato válido                     |
| `telefone` | Sim         | 10 ou 11 dígitos, sem espaços nem pontuação  |
| `mensagem` | Não         | Até 500 caracteres; `null` quando não enviada |

Espaços no começo e no fim de `nome`, `email` e `telefone` são removidos.

### Listar os cadastros

Esta rota usa autenticação HTTP Basic, com o usuário e a senha definidos na configuração. O `curl` pede a senha ao executar o comando:

```bash
curl -u admin http://localhost:3000/cadastros
```

Resposta `200 OK`:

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

No navegador, a janela de login aparece sozinha. No Postman, escolha **Basic Auth** na aba **Authorization**.

> [!IMPORTANT]
> Em produção, use sempre HTTPS. A autenticação HTTP Basic não criptografa a senha.

### Erros

Todos os erros são devolvidos em JSON, no mesmo formato:

```json
{
  "error": "O campo email é obrigatório e deve ser um email válido."
}
```

| Status | Quando acontece                                              |
|--------|--------------------------------------------------------------|
| `400`  | Dados inválidos, JSON malformado ou corpo que não é JSON     |
| `401`  | Usuário ou senha ausentes ou incorretos                      |
| `404`  | Rota inexistente                                             |
| `413`  | Corpo da requisição maior que 100 KB                         |
| `500`  | Erro interno do servidor                                     |

## Desenvolvimento

| Comando        | O que faz                                              |
|----------------|--------------------------------------------------------|
| `npm run dev`  | Inicia o servidor e o reinicia a cada alteração        |
| `npm test`     | Executa os testes automatizados                        |
| `npm run lint` | Verifica o código com o ESLint                         |

O GitHub Actions executa o lint e os testes no Node.js 22, 24 e 26 a cada pull request e a cada alteração na `main`.

```
project-api/
├── .github/workflows/ci.yml       # Lint e testes no GitHub Actions
├── src/
│   ├── app.js                     # Configuração do Express
│   ├── middlewares/
│   │   ├── erros.js               # Respostas de erro em JSON
│   │   ├── exigirLogin.js         # Autenticação HTTP Basic
│   │   └── validarCadastro.js     # Validação dos dados
│   └── routes/
│       └── cadastros.js           # Rotas de cadastro
├── test/
│   └── cadastros.test.js          # Testes automatizados
├── .env.example                   # Modelo de configuração
└── server.js                      # Ponto de entrada
```

## Limitações

- Os cadastros ficam em memória e são perdidos quando o servidor reinicia.
- Há um único usuário administrador, e as tentativas de login não têm limite.

## Autor e licença

Desenvolvido por [Lucas Couto Duarte](https://github.com/LucasCoutoDuarte). Licença ISC, conforme o `package.json`.
