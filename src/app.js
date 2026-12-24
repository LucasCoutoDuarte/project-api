const express = require('express');
const criarRotasCadastros = require('./routes/cadastros');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

function criarApp() {
    const app = express();

    app.disable('x-powered-by');
    app.use(express.json());

    app.use('/cadastros', criarRotasCadastros());

    app.use(rotaNaoEncontrada);
    app.use(tratarErros);

    return app;
}

module.exports = criarApp;
