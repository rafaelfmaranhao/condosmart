const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const mod = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/utils/contextoAtivo.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { module: mod, exports: mod.exports });
const { construirSessao, destinoContexto, vinculosDoPerfil, candidatoUnico } = mod.exports;
const v = (id, papel = 'proprietario', unidade = id) => ({ vinculo_id: id, condominio_id: 'condo', condominio_nome: 'Condo', papel, tipo: papel === 'sindico' ? 'condominio' : 'unidade', unidade_id: papel === 'sindico' ? undefined : unidade, unidade, bloco: 'A' });
const perfil = vinculos => ({ id: 'user', nome: 'Teste', email: 'test@example.com', vinculos });

test('um vinculo de proprietario seleciona sua unidade e destino', () => {
    const sessao = construirSessao(perfil([v('v1')]));
    assert.equal(sessao.unidadeId, 'v1');
    assert.equal(sessao.vinculoId, 'v1');
    assert.equal(destinoContexto(sessao), '/proprietario/inicio');
});
test('varias unidades no mesmo condominio exigem escolha', () => {
    const sessao = construirSessao(perfil([v('v1'), v('v2')]));
    assert.equal(sessao.vinculoId, undefined);
    assert.equal(sessao.unidadeId, undefined);
    assert.equal(destinoContexto(sessao), '/auth/selecionar-contexto');
});
test('nao prioriza sindico automaticamente entre varios papeis', () => {
    assert.equal(construirSessao(perfil([v('v1'), v('s1', 'sindico')])).papel, undefined);
});
test('selecao usa o vinculo exato e limpa unidade ao mudar para sindico', () => {
    const sessao = construirSessao(perfil([v('v1'), v('s1', 'sindico')]), undefined, 's1');
    assert.equal(sessao.unidadeId, undefined);
    assert.equal(sessao.papel, 'sindico');
    assert.equal(destinoContexto(sessao), '/sindico/inicio');
});
test('restauracao preserva segunda unidade e exige nova escolha se vinculo removido', () => {
    const antigo = construirSessao(perfil([v('v1'), v('v2')]), undefined, 'v2');
    assert.equal(construirSessao(perfil([v('v1'), v('v2')]), antigo).vinculoId, 'v2');
    assert.equal(construirSessao(perfil([v('v1')]), antigo).vinculoId, undefined);
});
test('migracao da sessao antiga so aceita combinacao inequivoca', () => {
    const antigo = { usuarioId: 'user', condominioId: 'condo', papel: 'proprietario', unidade_id: 'u2' };
    const atual = construirSessao(perfil([v('v1', 'proprietario', 'u1'), v('v2', 'proprietario', 'u2')]), antigo);
    assert.equal(atual.vinculoId, 'v2');
    assert.equal(atual.unidade_id, undefined);
    assert.equal(construirSessao(perfil([v('v1'), v('v2')]), { ...antigo, unidade_id: undefined }).vinculoId, undefined);
});
test('vinculo de outro usuario e identificador inexistente nao sao aceitos', () => {
    const sessao = construirSessao(perfil([v('v1'), v('v2')]), { usuarioId: 'outro', vinculoId: 'v2' });
    assert.equal(sessao.vinculoId, undefined);
    assert.equal(construirSessao(perfil([v('v1')]), undefined, 'inexistente').vinculoId, undefined);
});
test('porteiro e papel desconhecido nunca recebem destino administrativo', () => {
    for (const papel of ['porteiro', 'desconhecido']) assert.equal(destinoContexto(construirSessao(perfil([v('v1', papel)]))), '/auth/contexto-indisponivel');
    assert.equal(destinoContexto(null), '/auth/login');
});
test('sem vinculos vai para selecao e backend desatualizado gera erro explicito', () => {
    assert.equal(destinoContexto(construirSessao(perfil([]))), '/auth/selecionar-contexto');
    assert.throws(() => construirSessao(perfil([{ ...v('v1'), vinculo_id: undefined }])));
});

test('troca de perfil filtra rigorosamente o condominio atual', () => {
    const todos = [v('p1'), v('m1', 'morador'), { ...v('m2', 'morador'), condominio_id: 'outro' }];
    const opcoes = vinculosDoPerfil(todos, 'condo', 'morador');
    assert.equal(opcoes.length, 1);
    assert.equal(opcoes[0].vinculo_id, 'm1');
    assert.equal(vinculosDoPerfil(todos, 'condo', 'sindico').length, 0);
});
test('troca de perfil preserva a unidade quando ela existe no novo papel', () => {
    const opcoes = [v('p1', 'proprietario', 'u1'), v('p2', 'proprietario', 'u2')];
    assert.equal(candidatoUnico(opcoes, 'u2').vinculo_id, 'p2');
});
test('troca de condominio nao seleciona primeira unidade entre varias', () => {
    const opcoes = [v('p1'), v('p2')];
    assert.equal(candidatoUnico(opcoes), undefined);
    assert.equal(candidatoUnico(opcoes, 'unidade-de-outro-condominio'), undefined);
    assert.equal(candidatoUnico([v('p1')]).vinculo_id, 'p1');
    assert.equal(candidatoUnico([]), undefined);
});
