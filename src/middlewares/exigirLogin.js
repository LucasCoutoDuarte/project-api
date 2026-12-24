const { createHash, timingSafeEqual } = require('node:crypto');

function gerarHash(texto) {
    return createHash('sha256').update(texto).digest();
}

// Cria um middleware de HTTP Basic que só deixa passar o usuário e a senha informados.
function exigirLogin({ usuario, senha } = {}) {
    // Sem credenciais, a API não sobe: é melhor do que expor os cadastros por engano.
    if (!usuario || !senha) {
        throw new Error('Defina ADMIN_USUARIO e ADMIN_SENHA no arquivo .env ou nas variáveis de ambiente.');
    }

    const hashEsperado = gerarHash(`${usuario}:${senha}`);

    return (req, res, next) => {
        const [, credenciais = ''] = /^Basic +(\S+)$/i.exec(req.get('Authorization') ?? '') ?? [];
        const hashRecebido = gerarHash(Buffer.from(credenciais, 'base64').toString('utf8'));

        // Os hashes têm sempre o mesmo tamanho, e o tempo da comparação não revela a senha.
        if (timingSafeEqual(hashRecebido, hashEsperado)) {
            return next();
        }

        res.set('WWW-Authenticate', 'Basic realm="Cadastros", charset="UTF-8"');
        res.status(401).json({ error: 'Usuário ou senha ausentes ou incorretos.' });
    };
}

module.exports = exigirLogin;
