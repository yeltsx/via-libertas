import {spawnSync} from 'node:child_process';

export function withoutSurgeToken(environment=process.env){
  const clean={...environment};
  for(const name of Object.keys(clean))if(name.toUpperCase()==='SURGE_TOKEN')delete clean[name];
  return clean;
}

export function getSurgeToken(){
  if(process.env.SURGE_TOKEN?.trim())return process.env.SURGE_TOKEN.trim();
  if(process.platform==='win32'){
    const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"[Environment]::GetEnvironmentVariable('SURGE_TOKEN','User')"],{encoding:'utf8',env:withoutSurgeToken(),stdio:['ignore','pipe','pipe'],timeout:10000,windowsHide:true});
    if(result.status===0&&result.stdout?.trim())return result.stdout.trim();
  }
  throw new Error('SURGE_TOKEN não foi encontrado no ambiente nem na variável de usuário do Windows. Configure o token limitado a via-libertas.surge.sh.');
}
