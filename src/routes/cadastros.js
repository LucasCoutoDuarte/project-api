const express = require('express');
const validarCadastro = require('../middlewares/validarCadastro');

function criarRotasCadastros() {
    const router = express.Router();

    // Armazenamento em memória: os dados são perdidos ao reiniciar o servidor.
    const cadastros = [];
    let proximoId = 1;

    router.get('/', (req, res) => {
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
