'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
let agendado, patch;
const falso = { from: () => { const b = { select: () => b, eq: () => b, neq: () => b, update: (v) => { patch = v; return b; }, maybeSingle: async () => ({ data: patch ? { id: 1, ...patch } : { data_avaliacao: agendado } }) }; return b; } };
const caminho = require.resolve(path.join(__dirname, '../config/supabase'));
require.cache[caminho] = { id: caminho, filename: caminho, loaded: true, exports: falso };
const service = require('../services/agendamentos');

test('atendimento confirmado vale no horário agendado quando já passou', async () => {
    agendado = '2026-12-01T17:00:00.000Z'; patch = undefined;
    const r = await service.atualizarAcompanhamento('1', { atendido: true });
    assert.equal(r.atendido_em, '2026-12-01T17:00:00.000Z');
});
test('atendimento confirmado antes do horário vale agora', async () => {
    agendado = '2099-01-01T12:00:00.000Z'; patch = undefined;
    const antes = Date.now();
    const r = await service.atualizarAcompanhamento('1', { atendido: true });
    assert.ok(Date.parse(r.atendido_em) >= antes && Date.parse(r.atendido_em) <= Date.now());
});
test('desmarcar limpa o atendimento', async () => {
    agendado = '2026-12-01T17:00:00.000Z'; patch = undefined;
    const r = await service.atualizarAcompanhamento('1', { atendido: false });
    assert.equal(r.atendido_em, null);
});
