'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
let existentes = [], reembolsos = [];
function consulta(tabelaDados) {
    const q = { select: () => q, eq: () => q, gte: () => q, in: () => q, limit: () => q, then: (f, j) => Promise.resolve({ data: tabelaDados(), error: null }).then(f, j) };
    return q;
}
const falso = { from: () => { let primeira = true; const q = { select: () => q, eq: () => q, gte: () => q, limit: () => q, in: () => { primeira = false; return q; }, then: (f, j) => Promise.resolve({ data: primeira ? existentes : reembolsos, error: null }).then(f, j) }; return q; }, rpc: async () => ({ data: { ok: true }, error: null }) };
const caminho = require.resolve(path.join(__dirname, '../config/supabase'));
require.cache[caminho] = { id: caminho, filename: caminho, loaded: true, exports: falso };
const financeiro = require('../services/financeiro');
const usuario = { id: 'u1', email: 'a@b.c', user_metadata: { nome: 'Teste' } };
const dados = (op) => ({ tipo: 'atendimento', descricao: 'Preenchimento de malar e mento', valor: 1950, forma_pagamento: 'credito', parcelas: 6, canal_pagamento: 'maquininha', bandeira: 'mastercard', operacao_id: op });
const op1 = '60af5011-0aa5-4141-a738-4a71d327c18f', op2 = '733c5e87-1a93-41f9-827b-8edfc68fbf09';

test('sem lançamento igual, registra', async () => {
    existentes = []; reembolsos = [];
    assert.deepEqual(await financeiro.registrar('p1', dados(op1), usuario), { ok: true });
});
test('bloqueia lançamento igual feito há pouco', async () => {
    existentes = [{ id: 6, operacao_id: op2 }]; reembolsos = [];
    await assert.rejects(financeiro.registrar('p1', dados(op1), usuario), (e) => e.statusCode === 409 && /lançamento igual/.test(e.message));
});
test('reenvio da mesma operação não conta como duplicado', async () => {
    existentes = [{ id: 6, operacao_id: op1 }]; reembolsos = [];
    assert.deepEqual(await financeiro.registrar('p1', dados(op1), usuario), { ok: true });
});
test('permite lançar de novo se o igual foi reembolsado', async () => {
    existentes = [{ id: 6, operacao_id: op2 }]; reembolsos = [{ reembolso_de_id: 6 }];
    assert.deepEqual(await financeiro.registrar('p1', dados(op1), usuario), { ok: true });
});
