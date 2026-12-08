import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {getSurgeToken} from './surge-env.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const config=JSON.parse(fs.readFileSync(path.join(root,'site.config.json'),'utf8'));
const command=process.argv[2]||'preview';
const revision=process.argv[3];
let token;
try{token=getSurgeToken()}catch(error){console.error(error.message);process.exit(1)}
if(!['preview','promote'].includes(command)){console.error('Use preview ou promote <revisão autorizada>.');process.exit(1)}
if(command==='promote'&&!/^\d+$/.test(revision||'')){console.error('Informe a revisão exata cuja promoção foi autorizada.');process.exit(1)}
const run=args=>{
  const windows=process.platform==='win32';
  return spawnSync(windows?'cmd.exe':'npx',windows?['/d','/s','/c','npx','--yes','surge@latest',...args]:['--yes','surge@latest',...args],{cwd:root,env:{...process.env,SURGE_TOKEN:token},stdio:'inherit',timeout:120000});
};
const identity=run(['whoami']);
if(identity.error||identity.status!==0){console.error('A verificação de acesso falhou. Nenhuma publicação foi iniciada.');process.exit(1)}
const args=command==='preview'?['./dist',config.domain,'--preview']:[config.domain,'cutover',revision];
const result=run(args);process.exitCode=result.status??1;
