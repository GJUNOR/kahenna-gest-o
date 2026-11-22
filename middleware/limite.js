"use strict";

// Limitador simples em memória, sem dependências. Conta tentativas por IP em janela fixa.
function criarLimitador({ janelaMs, maximo, mensagem }) {
    const tentativas = new Map();

    const limpeza = setInterval(() => {
        const agora = Date.now();
        for (const [chave, item] of tentativas) {
            if (item.expira <= agora) tentativas.delete(chave);
        }
    }, Math.max(janelaMs, 60 * 1000));
    if (limpeza.unref) limpeza.unref();

    return function limitar(req, res, next) {
        const agora = Date.now();
        const chave = req.ip || "desconhecido";
        let item = tentativas.get(chave);

        if (!item || item.expira <= agora) {
            item = { total: 0, expira: agora + janelaMs };
            tentativas.set(chave, item);
        }

        item.total += 1;

        if (item.total > maximo) {
            res.set("Retry-After", String(Math.ceil((item.expira - agora) / 1000)));
            return res.status(429).json({
                sucesso: false,
                mensagem: mensagem || "Muitas tentativas. Aguarde alguns minutos."
            });
        }

        return next();
    };
}

module.exports = { criarLimitador };
