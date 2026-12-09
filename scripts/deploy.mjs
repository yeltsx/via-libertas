import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {getSurgeToken,withoutSurgeToken} from './surge-env.mjs';

const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const authorizedDomain='vialibertas.com.br';

export function readDeployConfig(root=projectRoot){
  const config=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8'));
  if(config.domain!==authorizedDomain||config.url!=='https://'+authorizedDomain){
    throw new Error('A configuração deve apontar para https://'+authorizedDomain+'. Atualize os arquivos do projeto antes de publicar.');
  }
  return config;
}

export function deploy({command='preview',revision,root=projectRoot,readToken=getSurgeToken,run=spawnSync,environment=process.env,log=console.log}={}){
  if(!['preview','promote'].includes(command))throw new Error('Use preview ou promote <revisão autorizada>.');
  if(command==='promote'&&!/^\d{10,20}$/.test(revision||''))throw new Error('Informe o ID exato da prévia aprovada: npm run promover -- ID_DA_REVISAO.');
  const config=readDeployConfig(root);
  const token=readToken(environment);
  const env=withoutSurgeToken(environment);
  if(token)env.SURGE_TOKEN=token;
  const windows=process.platform==='win32';
  const surge=args=>run(windows?'cmd.exe':'npx',windows?['/d','/s','/c','npx','--yes','surge@latest',...args]:['--yes','surge@latest',...args],{cwd:root,env,stdio:'inherit',timeout:120000,windowsHide:true});
  const identity=surge(['whoami']);
  if(identity.error||identity.status!==0)throw new Error('A verificação de acesso falhou. Faça login no seu terminal com surge login --browser. Nenhuma publicação foi iniciada.');
  log(command==='preview'
    ?'Criando uma prévia temporária em .surge.sh para '+config.domain+'. O site principal só muda após promover a revisão.'
    :'Promovendo a revisão '+revision+' em '+config.domain+'.');
  const args=command==='preview'?['./dist',config.domain,'--preview']:[config.domain,'cutover',revision];
  const result=surge(args);
  if(result.error||result.status!==0)throw new Error('O Surge não concluiu a operação. Se aparecer scoped to via-libertas.surge.sh, remova SURGE_TOKEN desta sessão ou use um token autorizado para '+config.domain+'.');
  if(command==='preview'){
    log('Abra o URL temporário exibido acima. Depois de revisar, use: npm run promover -- ID_DA_REVISAO');
    log('Use o ID numérico dessa prévia de '+config.domain+', não uma revisão antiga de via-libertas.surge.sh.');
  }else log('Revisão '+revision+' promovida. Endereço principal: '+config.url);
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{deploy({command:process.argv[2]||'preview',revision:process.argv[3]})}
  catch(error){console.error(error.message);process.exitCode=1}
}
