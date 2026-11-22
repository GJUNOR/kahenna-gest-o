"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { criarLimitador } = require("../middleware/limite");

function chamar(limitar, ip) {
    const res = {
        cabecalhos: {},
        set(nome, valor) { this.cabecalhos[nome] = valor; return this; },
        status(codigo) { this.codigo = codigo; return this; },
        json(corpo) { this.corpo = corpo; return this; }
    };
    let passou = false;
    limitar({ ip }, res, () => { passou = true; });
    return { res, passou };
}

test("bloqueia após o máximo de tentativas na janela", () => {
    const limitar = criarLimitador({ janelaMs: 60000, maximo: 3 });
    for (let i = 0; i < 3; i++) assert.equal(chamar(limitar, "1.1.1.1").passou, true);
    const { res, passou } = chamar(limitar, "1.1.1.1");
    assert.equal(passou, false);
    assert.equal(res.codigo, 429);
    assert.ok(Number(res.cabecalhos["Retry-After"]) > 0);
});

test("IPs diferentes têm contagens independentes", () => {
    const limitar = criarLimitador({ janelaMs: 60000, maximo: 1 });
    assert.equal(chamar(limitar, "1.1.1.1").passou, true);
    assert.equal(chamar(limitar, "2.2.2.2").passou, true);
    assert.equal(chamar(limitar, "1.1.1.1").passou, false);
});
