const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const criarApp = require('../src/app');

const VALIDO = {
    nome: 'João Silva',
    email: 'joao@email.com',
    telefone: '11999998888',
    mensagem: 'Quero ser voluntário'
};

const LOGIN = { usuario: 'admin', senha: 'sênha:segura' };

let servidor;
let url;

beforeEach(async () => {
    servidor = criarApp(LOGIN).listen(0);
    await new Promise((resolve) => servidor.once('listening', resolve));
    url = `http://localhost:${servidor.address().port}`;
});

afterEach(() => new Promise((resolve) => {
    servidor.close(resolve);
    servidor.closeAllConnections();
}));

async function enviar(corpo, contentType = 'application/json') {
    const resposta = await fetch(`${url}/cadastros`, {
        method: 'POST',
        headers: { 'Content-Type': contentType },
        body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo)
    });
    return { status: resposta.status, corpo: await resposta.json() };
}

function basic(texto) {
    return `Basic ${Buffer.from(texto).toString('base64')}`;
}

function pedirLista(authorization) {
    return fetch(`${url}/cadastros`, { headers: authorization ? { Authorization: authorization } : {} });
}

async function listar() {
    const resposta = await pedirLista(basic(`${LOGIN.usuario}:${LOGIN.senha}`));
    assert.equal(resposta.status, 200);
    return resposta.json();
}

test('a lista começa vazia', async () => {
    assert.deepEqual(await listar(), []);
});

test('a lista exige usuário e senha corretos', async () => {
    await enviar(VALIDO);

    const recusados = [
        undefined,
        'Basic',
        'Basic %%%',
        `Bearer ${LOGIN.senha}`,
        basic(''),
        basic(':'),
        basic(LOGIN.usuario),
        basic(`${LOGIN.usuario}:`),
        basic(`${LOGIN.usuario}:errada`),
        basic(`outro:${LOGIN.senha}`)
    ];

    for (const authorization of recusados) {
        const resposta = await pedirLista(authorization);
        assert.equal(resposta.status, 401, String(authorization));
        assert.match(resposta.headers.get('WWW-Authenticate'), /^Basic /);
        assert.deepEqual(await resposta.json(), { error: 'Usuário ou senha ausentes ou incorretos.' });
    }
});

test('a API não inicia sem usuário e senha configurados', () => {
    for (const login of [undefined, {}, { usuario: 'admin' }, { usuario: 'admin', senha: '' }, { senha: 'segura' }]) {
        assert.throws(() => criarApp(login), /ADMIN_USUARIO e ADMIN_SENHA/);
    }
});

test('cria cadastros com ids em sequência e os lista', async () => {
    const primeiro = await enviar(VALIDO);
    const segundo = await enviar({ ...VALIDO, nome: 'Ana' });

    assert.equal(primeiro.status, 201);
    assert.deepEqual(primeiro.corpo, {
        message: 'Cadastro criado com sucesso',
        cadastro: { id: 1, ...VALIDO }
    });
    assert.equal(segundo.corpo.cadastro.id, 2);
    assert.deepEqual(await listar(), [primeiro.corpo.cadastro, segundo.corpo.cadastro]);
});

test('mensagem é opcional e vira null quando ausente, nula ou vazia', async () => {
    for (const mensagem of [undefined, null, '']) {
        const { status, corpo } = await enviar({ ...VALIDO, mensagem });
        assert.equal(status, 201);
        assert.equal(corpo.cadastro.mensagem, null);
    }
});

test('remove espaços das pontas e ignora campos desconhecidos', async () => {
    const { corpo } = await enviar({ ...VALIDO, id: 99, nome: '  João Silva ', email: ' joao@email.com ', admin: true });
    assert.deepEqual(corpo.cadastro, { id: 1, ...VALIDO });
});

test('aceita os valores no limite das regras', async () => {
    const { status } = await enviar({ ...VALIDO, nome: 'Ana', telefone: '1133334444', mensagem: 'a'.repeat(500) });
    assert.equal(status, 201);
});

const INVALIDOS = {
    nome: [undefined, '', 'Jo', '   ', 12345, ['a', 'b', 'c']],
    email: [undefined, '', 'joao', 'joao@email', 'joao silva@email.com', ['joao@email.com']],
    telefone: [undefined, '', '119999988', '119999988887', '(11) 99999-8888', 11999998888],
    mensagem: ['a'.repeat(501), 123, false, { texto: 'oi' }]
};

for (const [campo, valores] of Object.entries(INVALIDOS)) {
    test(`recusa ${campo} inválido sem salvar nada`, async () => {
        for (const valor of valores) {
            const { status, corpo } = await enviar({ ...VALIDO, [campo]: valor });
            assert.equal(status, 400, `${campo}: ${JSON.stringify(valor)}`);
            assert.match(corpo.error, new RegExp(`campo ${campo} `));
        }
        assert.deepEqual(await listar(), []);
    });
}

test('corpo que não é JSON recebe 400', async () => {
    const { status, corpo } = await enviar('nome=Ana', 'application/x-www-form-urlencoded');
    assert.equal(status, 400);
    assert.match(corpo.error, /Content-Type/);
});

test('JSON malformado recebe 400', async () => {
    assert.deepEqual(await enviar('{nome'), {
        status: 400,
        corpo: { error: 'O corpo da requisição não é um JSON válido.' }
    });
});

test('corpo grande demais recebe 413', async () => {
    const { status, corpo } = await enviar({ ...VALIDO, mensagem: 'a'.repeat(200_000) });
    assert.equal(status, 413);
    assert.match(corpo.error, /grande demais/);
});

test('rota inexistente recebe 404 em JSON', async () => {
    const resposta = await fetch(`${url}/nao-existe`);
    assert.equal(resposta.status, 404);
    assert.deepEqual(await resposta.json(), { error: 'Rota não encontrada.' });
});
