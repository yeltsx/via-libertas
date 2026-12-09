import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {publishLatest} from '../scripts/publish-latest.mjs';
import {withoutSurgeToken} from '../scripts/surge-env.mjs';

function fixture({failAt=-1,remoteDomain='vialibertas.com.br'}={}){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'via-libertas-pc-test-'));
  fs.writeFileSync(path.join(root,'site.config.json'),JSON.stringify({domain:'vialibertas.com.br',url:'https://vialibertas.com.br'}));
  fs.writeFileSync(path.join(root,'meu-rascunho.txt'),'preservar');
  const calls=[];
  const run=(command,args,options)=>{
    const index=calls.length;calls.push({command,args,options});
    if(index===failAt)return {status:1};
    if(args[0]==='clone'){
      const target=args.at(-1);fs.mkdirSync(target,{recursive:true});
      fs.writeFileSync(path.join(target,'site.config.json'),JSON.stringify({domain:remoteDomain,url:'https://'+remoteDomain}));
    }
    return {status:0};
  };
  return {root,calls,run,readToken:()=> 'TOKEN-FICTICIO-DE-TESTE',stageParent:root,log(){}};
}

test('baixa main, verifica e publica somente uma prévia sem modificar a cópia local',()=>{
  const setup=fixture();const result=publishLatest(setup);
  assert.equal(setup.calls.length,5);
  assert.equal(setup.calls[1].args.at(-2),'https://github.com/yeltsx/via-libertas.git');
  assert.ok(setup.calls[1].args.includes('main'));
  assert.ok(result.checkout.startsWith(setup.root+path.sep));
  assert.notEqual(result.checkout,setup.root);
  assert.deepEqual(setup.calls[4].args,['scripts/deploy.mjs','preview']);
  assert.equal(fs.readFileSync(path.join(setup.root,'meu-rascunho.txt'),'utf8'),'preservar');
});

test('o token só é repassado ao processo de publicação',()=>{
  const setup=fixture();publishLatest(setup);
  for(const call of setup.calls.slice(0,4))assert.equal(Object.keys(call.options.env).some(key=>key.toUpperCase()==='SURGE_TOKEN'),false);
  assert.equal(setup.calls[4].options.env.SURGE_TOKEN,'TOKEN-FICTICIO-DE-TESTE');
  assert.equal(withoutSurgeToken({SURGE_TOKEN:'a',surge_token:'b',PATH:'c'}).PATH,'c');
  assert.equal(Object.keys(withoutSurgeToken({SURGE_TOKEN:'a',surge_token:'b'})).length,0);
});

test('aceita o login salvo sem exigir token nem recolocá-lo no ambiente',()=>{
  const setup=fixture();setup.readToken=()=>undefined;
  const result=publishLatest(setup);
  assert.equal(result.domain,'vialibertas.com.br');
  for(const call of setup.calls)assert.equal(Object.keys(call.options.env).some(key=>key.toUpperCase()==='SURGE_TOKEN'),false);
  assert.deepEqual(setup.calls.at(-1).args,['scripts/deploy.mjs','preview']);
});

test('não publica quando clone, build ou verificação falham',()=>{
  for(const failAt of [1,2,3]){
    const setup=fixture({failAt});assert.throws(()=>publishLatest(setup),/interrompida/);
    assert.equal(setup.calls.length,failAt+1);
    assert.equal(setup.calls.some(call=>call.args[0]==='scripts/deploy.mjs'),false);
  }
});

test('recusa uma cópia recebida que aponte para outro domínio',()=>{
  const setup=fixture({remoteDomain:'outro.surge.sh'});
  assert.throws(()=>publishLatest(setup),/outro domínio/);
  assert.equal(setup.calls.length,2);
});

test('o checkout preserva os bytes dos originais mesmo com conversão de linhas ativada no Windows',()=>{
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'via-libertas-lines-test-'));
  const repository=path.join(base,'origem');const checkout=path.join(base,'copia');
  fs.mkdirSync(path.join(repository,'content/originais'),{recursive:true});
  const original='Primeiro parágrafo.\n\nTexto original preservado.\n';
  fs.writeFileSync(path.join(repository,'content/originais/artigo.txt'),original);
  fs.copyFileSync(new URL('../.gitattributes',import.meta.url),path.join(repository,'.gitattributes'));
  const git=args=>{
    const result=spawnSync('git',args,{cwd:repository,encoding:'utf8',env:withoutSurgeToken()});
    assert.equal(result.status,0,result.stderr);
  };
  git(['init']);git(['config','user.name','Teste local']);git(['config','user.email','teste@example.com']);
  git(['add','.']);git(['commit','-m','Arquivo de teste']);
  fs.mkdirSync(checkout);
  git(['-c','core.autocrlf=true','checkout-index','--all','--prefix='+checkout.replaceAll('\\','/')+'/']);
  assert.equal(fs.readFileSync(path.join(checkout,'content/originais/artigo.txt'),'utf8'),original);
});
