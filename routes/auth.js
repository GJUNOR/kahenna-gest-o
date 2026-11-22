"use strict";

const express = require("express");
const authController =
    require("../controllers/authController");

const router = express.Router();

const { criarLimitador } = require("../middleware/limite");

const limitarLogin = criarLimitador({
    janelaMs: 15 * 60 * 1000,
    maximo: 15,
    mensagem: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente."
});
const limitarDefinirSenha = criarLimitador({
    janelaMs: 15 * 60 * 1000,
    maximo: 10,
    mensagem: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente."
});
router.post("/login", limitarLogin, authController.entrar);
router.get("/session", authController.consultarSessao);
router.post("/logout", authController.sair);
router.post("/definir-senha", limitarDefinirSenha, authController.definirSenha);

module.exports = router;
