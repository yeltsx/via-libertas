export function withoutSurgeToken(environment=process.env){
  const clean={...environment};
  for(const name of Object.keys(clean))if(name.toUpperCase()==='SURGE_TOKEN')delete clean[name];
  return clean;
}

export function getSurgeToken(environment=process.env){
  // Optional: without an explicit environment token, Surge uses its saved login.
  // Do not reload a User token removed from the current PowerShell session.
  return Object.entries(environment).find(([name,value])=>name.toUpperCase()==='SURGE_TOKEN'&&value?.trim())?.[1].trim();
}
