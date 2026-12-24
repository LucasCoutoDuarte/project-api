const express = require('express');
const criarRotasCadastros = require('./routes/cadastros');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

function criarApp(login) {
    const app = express();

    app.disable('x-powered-by');
    app.use(express.json());

    app.use('/cadastros', criarRotasCadastros(login));

    app.use(rotaNaoEncontrada);
    app.use(tratarErros);

    return app;
}

module.exports = criarApp;
