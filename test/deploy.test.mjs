import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {deploy} from '../scripts/deploy.mjs';
import {getSurgeToken} from '../scripts/surge-env.mjs';

function fixture(t,{domain='vialibertas.com.br',url='https://vialibertas.com.br',failAt=-1}={}){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'via-deploy-test-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  fs.writeFileSync(path.join(root,'site.config.json'),JSON.stringify({domain,url}));
  const calls=[];
  return {root,calls,environment:{PATH:'test-path'},log(){},run:(command,args,options)=>{
    calls.push({command,args,options});
    return {status:calls.length-1===failAt?1:0};
  }};
}

test('prévia usa o domínio principal com --preview e deixa o Surge gerar o URL temporário',t=>{
  const setup=fixture(t);deploy(setup);
  assert.equal(setup.calls.length,2);
  assert.equal(setup.calls[0].args.at(-1),'whoami');
  assert.deepEqual(setup.calls[1].args.slice(-3),['./dist','vialibertas.com.br','--preview']);
  for(const call of setup.calls)assert.equal('SURGE_TOKEN' in call.options.env,false);
  assert.equal(setup.calls.some(call=>call.args.includes('cutover')),false);
});

test('promove apenas o ID aprovado no mesmo domínio da prévia',t=>{
  const setup=fixture(t);deploy({...setup,command:'promote',revision:'1785787164375'});
  assert.deepEqual(setup.calls[1].args.slice(-3),['vialibertas.com.br','cutover','1785787164375']);
  assert.equal(setup.calls[1].args.includes('./dist'),false);
});

test('recusa promoção sem ID exato e comandos desconhecidos antes de chamar o Surge',t=>{
  for(const revision of [undefined,'','latest','12','1234567890 & echo x']){
    const setup=fixture(t);
    assert.throws(()=>deploy({...setup,command:'promote',revision}),/ID exato/);
    assert.equal(setup.calls.length,0);
  }
  const setup=fixture(t);assert.throws(()=>deploy({...setup,command:'publish'}),/Use preview/);
});

test('recusa domínio inesperado ou URL canônica de outro projeto',t=>{
  for(const values of [{domain:'via-libertas.surge.sh'},{url:'https://outro.example'}]){
    const setup=fixture(t,values);assert.throws(()=>deploy(setup),/configuração/);
    assert.equal(setup.calls.length,0);
  }
});

test('autenticação inválida interrompe o fluxo antes de publicar',t=>{
  const setup=fixture(t,{failAt:0});assert.throws(()=>deploy(setup),/surge login --browser/);
  assert.equal(setup.calls.length,1);
});

test('erro no Surge não é reportado como sucesso nem tenta outro domínio',t=>{
  const setup=fixture(t,{failAt:1});assert.throws(()=>deploy(setup),/não concluiu/);
  assert.equal(setup.calls.length,2);
});

test('token explícito continua aceito, sem consultar variável persistente do Windows',t=>{
  assert.equal(getSurgeToken({}),undefined);
  assert.equal(getSurgeToken({SURGE_TOKEN:'   '}),undefined);
  assert.equal(getSurgeToken({surge_token:' test-token '}),'test-token');
  const setup=fixture(t);
  deploy({...setup,environment:{PATH:'test-path',SURGE_TOKEN:'test-token'}});
  for(const call of setup.calls)assert.equal(call.options.env.SURGE_TOKEN,'test-token');
});
