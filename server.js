require('dotenv').config({ quiet: true });

const criarApp = require('./src/app');

const PORT = process.env.PORT || 3000;

criarApp().listen(PORT, (erro) => {
    // O Express 5 também chama este callback quando não consegue abrir a porta.
    if (erro) {
        console.error(`Não foi possível iniciar o servidor na porta ${PORT}: ${erro.message}`);
        process.exit(1);
    }

    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
