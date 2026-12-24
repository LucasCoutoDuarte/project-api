require('dotenv').config({ quiet: true });

const criarApp = require('./src/app');

const PORT = process.env.PORT || 3000;

function encerrarComErro(erro) {
    console.error(`Não foi possível iniciar o servidor na porta ${PORT}: ${erro.message}`);
    process.exit(1);
}

let app;

try {
    app = criarApp({ usuario: process.env.ADMIN_USUARIO, senha: process.env.ADMIN_SENHA });
} catch (erro) {
    encerrarComErro(erro);
}

app.listen(PORT, (erro) => {
    // O Express 5 também chama este callback quando não consegue abrir a porta.
    if (erro) {
        encerrarComErro(erro);
    }

    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
