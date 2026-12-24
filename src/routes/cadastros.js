const express = require('express');
const exigirLogin = require('../middlewares/exigirLogin');
const validarCadastro = require('../middlewares/validarCadastro');

function criarRotasCadastros(login) {
    const router = express.Router();

    // Armazenamento em memória: os dados são perdidos ao reiniciar o servidor.
    const cadastros = [];
    let proximoId = 1;

    // A lista tem emails e telefones. O envio de cadastros continua aberto aos voluntários.
    router.get('/', exigirLogin(login), (req, res) => {
        res.status(200).json(cadastros);
    });

    router.post('/', validarCadastro, (req, res) => {
        const novoCadastro = { id: proximoId++, ...req.cadastro };

        cadastros.push(novoCadastro);

        res.status(201).json({
            message: 'Cadastro criado com sucesso',
            cadastro: novoCadastro
        });
    });

    return router;
}

module.exports = criarRotasCadastros;
