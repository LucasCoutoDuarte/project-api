const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONE = /^[0-9]{10,11}$/;

function limparTexto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

// Valida o corpo da requisição e guarda os dados já limpos em req.cadastro.
function validarCadastro(req, res, next) {
    // O Express 5 deixa req.body indefinido quando o corpo não é JSON.
    if (!req.body) {
        return res.status(400).json({ error: 'Envie os dados no formato JSON, com o cabeçalho Content-Type: application/json.' });
    }

    const nome = limparTexto(req.body.nome);
    const email = limparTexto(req.body.email);
    const telefone = limparTexto(req.body.telefone);
    const mensagem = req.body.mensagem ?? '';

    if (nome.length < 3) {
        return res.status(400).json({ error: 'O campo nome é obrigatório e deve conter pelo menos 3 caracteres.' });
    }

    if (!REGEX_EMAIL.test(email)) {
        return res.status(400).json({ error: 'O campo email é obrigatório e deve ser um email válido.' });
    }

    if (!REGEX_TELEFONE.test(telefone)) {
        return res.status(400).json({ error: 'O campo telefone é obrigatório e deve ser um texto com 10 ou 11 dígitos numéricos.' });
    }

    if (typeof mensagem !== 'string' || mensagem.length > 500) {
        return res.status(400).json({ error: 'O campo mensagem deve ser um texto com no máximo 500 caracteres.' });
    }

    req.cadastro = { nome, email, telefone, mensagem: mensagem || null };
    next();
}

module.exports = validarCadastro;
