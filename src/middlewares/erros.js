const MENSAGENS_POR_TIPO = {
    'entity.parse.failed': 'O corpo da requisição não é um JSON válido.',
    'entity.too.large': 'O corpo da requisição é grande demais.'
};

function rotaNaoEncontrada(req, res) {
    res.status(404).json({ error: 'Rota não encontrada.' });
}

// O Express só reconhece um middleware de erro quando ele declara quatro parâmetros.
function tratarErros(erro, req, res, next) {
    if (res.headersSent) {
        return next(erro);
    }

    if (erro.status >= 400 && erro.status < 500) {
        return res.status(erro.status).json({
            error: MENSAGENS_POR_TIPO[erro.type] || 'Requisição inválida.'
        });
    }

    console.error(erro);
    res.status(500).json({ error: 'Erro interno do servidor.' });
}

module.exports = { rotaNaoEncontrada, tratarErros };
