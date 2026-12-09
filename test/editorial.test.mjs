import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const manifest=JSON.parse(read('build-manifest.json'));
const visible=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

test('a comunicação apresenta um movimento e retira a oferta de Diaelo gratuito',()=>{
  for(const page of manifest.pages){
    const text=visible(read('dist/'+page));
    assert.doesNotMatch(text,/\bordem\b|\bseita\b/i,page);
    assert.doesNotMatch(text,/gratuit[oa][\s\S]{0,100}Diaelo|Diaelo[\s\S]{0,100}gratuit/i,page);
  }
});

test('as três máximas têm destaque e a liberdade exige uma situação realmente extrema',()=>{
  const home=JSON.parse(read('content/home.json'));
  const manifesto=read('dist/manifesto.html');
  for(const phrase of home.axioms){
    assert.ok(visible(read('dist/index.html')).includes(phrase));
    assert.ok(manifesto.includes('<strong class="principle-emphasis">'+phrase+'</strong>'));
  }
  assert.match(manifesto,/situações realmente extremas/);
  assert.match(manifesto,/sem alternativa capaz/);
});

test('a memória de Giovanni é acessível e indica a fonte sem inventar uma citação',()=>{
  assert.match(read('dist/index.html'),/href="memoria\/giovanni-di-giovanni"/);
  const page=read('dist/memoria/giovanni-di-giovanni.html');
  assert.match(page,/https:\/\/academic.oup.com\/book\/47528/);
  assert.match(page,/quinze anos/);
  assert.match(page,/n[aã]o fornece, por si s[oó], uma comprova[cç][aã]o/);
  assert.match(page,/Não atribuímos a Giovanni palavras/);
});

test('as memórias têm páginas próprias e Antônio é apresentado como vítima sem imagens',()=>{
  const home=read('dist/index.html');
  const giovanni=read('dist/memoria/giovanni-di-giovanni.html');
  const antonio=read('dist/memoria/antonio-oliveira-coimbra.html');
  assert.match(home,/href="memoria\/giovanni-di-giovanni"/);
  assert.match(home,/href="memoria\/antonio-oliveira-coimbra"/);
  const giovanniContent=giovanni.match(/<main id="conteudo"[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.doesNotMatch(giovanniContent,/Antônio Oliveira Coimbra|Marco Antônio Oliveira/);
  assert.match(antonio,/Antônio é a vítima desta memória/);
  assert.doesNotMatch(antonio,/<(?:img|video|iframe)\b/i);
});

test('a posição religiosa distingue espaço comum e prática privada sem ocultar a restrição',()=>{
  const page=read('dist/principios/consciencia-e-humanismo.html');
  assert.match(page,/em casa ou em locais reservados/);
  assert.match(page,/restringe manifestações religiosas no espaço público comum/);
  assert.match(page,/não autoriza perseguir seus seguidores/);
});
