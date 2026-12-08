import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {getSurgeToken,withoutSurgeToken} from './surge-env.mjs';

const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const repository='https://github.com/yeltsx/via-libertas.git';
const authorizedDomain='via-libertas.surge.sh';

const execute=(command,args,options)=>spawnSync(command,args,{...options,stdio:'inherit',timeout:120000});

export function publishLatest({root=projectRoot,run=execute,readToken=getSurgeToken,stageParent=os.tmpdir(),log=console.log}={}){
  if(Number(process.versions.node.split('.')[0])<20)throw new Error('Use Node.js 20 ou superior.');
  const localConfig=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8'));
  if(localConfig.domain!==authorizedDomain)throw new Error('O domínio desta cópia não corresponde ao domínio autorizado.');
  const token=readToken();
  if(!token)throw new Error('O token do Surge não está disponível.');
  const cleanEnvironment=withoutSurgeToken();
  const step=(command,args,options,description)=>{
    log('\n'+description);
    const result=run(command,args,options);
    if(result.error||result.status!==0)throw new Error(description+' falhou. A publicação foi interrompida.');
  };
  step('git',['--version'],{cwd:root,env:cleanEnvironment},'Verificando o Git');
  const stage=fs.mkdtempSync(path.join(stageParent,'via-libertas-publicacao-'));
  const checkout=path.join(stage,'site');
  step('git',['clone','--depth','1','--single-branch','--branch','main','--',repository,checkout],{cwd:stage,env:cleanEnvironment},'Baixando a versão atual salva no CMS');
  const remoteConfig=JSON.parse(fs.readFileSync(path.join(checkout,'site.config.json'),'utf8'));
  if(remoteConfig.domain!==authorizedDomain)throw new Error('O conteúdo recebido aponta para outro domínio. Nenhuma publicação foi iniciada.');
  step(process.execPath,['scripts/build.mjs'],{cwd:checkout,env:cleanEnvironment},'Gerando as páginas no computador');
  step(process.execPath,['scripts/check.mjs'],{cwd:checkout,env:cleanEnvironment},'Verificando o site e os originais preservados');
  step(process.execPath,['scripts/deploy.mjs','preview'],{cwd:checkout,env:{...cleanEnvironment,SURGE_TOKEN:token}},'Publicando uma prévia no Surge');
  log('\nUse o endereço de prévia exibido pelo Surge para revisar esta versão.');
  log('Para promover uma revisão já aprovada: npm run promover -- ID_DA_REVISAO');
  log('A sua pasta de trabalho foi preservada. Cópia usada nesta publicação: '+checkout);
  return {checkout,domain:authorizedDomain};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{publishLatest()}catch(error){console.error('\n'+error.message);process.exitCode=1}
}
