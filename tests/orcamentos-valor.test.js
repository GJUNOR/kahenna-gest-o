'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {criarServico}=require('../services/orcamentos');
const lab={id:randomUUID(),nome:'Preenchimento labial',unidade:'ml',valor:550,ativo:true};
function fakeDb(){const r={error:null};const q={select:()=>q,order:()=>q,limit:()=>q,eq:()=>q,maybeSingle:async()=>({data:null,error:null}),then:(f,j)=>Promise.resolve({data:[lab],error:null}).then(f,j)};return {from:()=>q};}
const base=()=>({id:randomUUID(),paciente_id:randomUUID(),titulo:'Teste',pagamento:[]});
function dados(valor,total){const d=base();d.itens=[{procedimento_id:lab.id,quantidade:2,...(valor===undefined?{}:{valor_unitario:valor})}];d.pagamento=[{forma_pagamento:'pix',valor:total}];return d;}
test('usa o valor digitado pelo usuário no lugar do valor da tabela',async()=>{
 const p=await criarServico(fakeDb()).preparar(dados(549.9,1099.8));
 assert.equal(p.itens[0].valor_unitario,549.9);assert.equal(p.total,1099.8);
});
test('sem valor digitado, usa o valor da tabela',async()=>{
 const p=await criarServico(fakeDb()).preparar(dados(undefined,1100));
 assert.equal(p.itens[0].valor_unitario,550);assert.equal(p.total,1100);
});
test('rejeita valor inválido',async()=>{
 for(const v of [0,-5,1.234,'abc',2000000])await assert.rejects(criarServico(fakeDb()).preparar(dados(v,100)),/valor válido/);
});
