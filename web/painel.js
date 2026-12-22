'use strict';
const $ = s => document.querySelector(s), host = window.chrome && window.chrome.webview, pedir = (t, v = '') => host && host.postMessage(t + '|' + v);
const SIT = { noAr: 'No ar, atrás das suas janelas', frente: 'Na frente das outras janelas', dormindo: 'Dormindo, porque algo está cobrindo ele', semMonitor: 'Esperando o segundo monitor voltar', desligado: 'Desligado. Seus papéis continuam guardados' };
let temFoto = false;
function mostrar(e) {
  if (e.foto) { temFoto = true; $('#foto').src = 'data:image/jpeg;base64,' + e.foto; $('#foto').hidden = false; $('#vazio').hidden = true; return; }
  document.body.classList.toggle('off', !e.ligado);
  $('#ligado').checked = e.ligado; $('#lt').textContent = e.ligado ? 'Ligado' : 'Desligado'; $('#sit').textContent = SIT[e.situacao] || '';
  if (!temFoto) $('#vazio').textContent = e.ligado ? (e.situacao === 'semMonitor' ? 'O mural volta quando o monitor voltar.' : 'Carregando o mural...') : 'Ligue o mural para ver como ele está.';
  $('#frente').textContent = e.frente ? 'Mandar para o fundo' : 'Trazer para a frente';
  $('#inicio').checked = e.inicio;
  const m = e.monitores, x0 = Math.min(...m.map(t => t.x)), y0 = Math.min(...m.map(t => t.y)), L = Math.max(...m.map(t => t.x + t.l)) - x0, A = Math.max(...m.map(t => t.y + t.a)) - y0, k = Math.min(326 / L, 74 / A);
  const foco = document.activeElement && document.activeElement.dataset.id;
  $('#mons').replaceChildren(...m.map(t => { const b = document.createElement('button'), s = document.createElement('small'); b.textContent = t.n; s.textContent = t.principal ? 'principal' : ''; if (t.principal) b.append(s); b.dataset.id = t.id;
    b.style.cssText = `left:${(t.x - x0) * k}px;top:${(t.y - y0) * k}px;width:${t.l * k - 5}px;height:${t.a * k}px`; b.setAttribute('aria-pressed', t.atual); b.setAttribute('aria-label', `Monitor ${t.n}, ${t.l} por ${t.a}${t.principal ? ', principal' : ''}`); b.onclick = () => pedir('monitor', t.id); return b; }));
  if (foco) { const b = [...$('#mons').children].find(b => b.dataset.id === foco); if (b) b.focus(); }
  const tem = e.agendas.length;
  $('#ag').textContent = !tem ? 'Nenhuma agenda conectada.' : e.buscando ? 'Atualizando...' : `${e.agendas.join(', ')}. ${e.falha ? 'Sem conexão agora; última atualização' : 'Atualizada'} ${e.atualizada.includes('/') ? 'em' : 'às'} ${e.atualizada}.`;
  $('#atualizar').hidden = !tem; $('#agenda').textContent = tem ? 'Configurar' : 'Conectar Google Agenda';
  $('#ata').hidden = !e.semAtalho.length; $('#ata').textContent = e.semAtalho.length ? 'Outro programa já usa ' + e.semAtalho.join(' e ') + '.' : '';
}
['recado', 'frente', 'atualizar', 'agenda', 'backup', 'fechar'].forEach(t => $('#' + t).onclick = () => pedir(t));
['ligado', 'inicio'].forEach(t => $('#' + t).onchange = e => pedir(t === 'ligado' ? 'ligar' : t, e.target.checked ? '1' : '0'));
if (host) host.addEventListener('message', e => mostrar(e.data));
pedir('pronto');
