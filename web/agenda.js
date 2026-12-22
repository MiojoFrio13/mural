// Lê as agendas (iCal) fora da tela principal e devolve os eventos de um período.
import ICAL from './ical.min.js';
let series = [];
const dia = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

function ler(textos) {
  series = [];
  for (const txt of textos) {
    const cal = new ICAL.Component(ICAL.parse(txt));
    for (const z of cal.getAllSubcomponents('vtimezone')) {
      const t = new ICAL.Timezone(z);
      if (!ICAL.TimezoneService.has(t.tzid)) ICAL.TimezoneService.register(t);
    }
    const porId = new Map(), soltas = [];
    for (const c of cal.getAllSubcomponents('vevent')) {
      try {
        const e = new ICAL.Event(c, { exceptions: [] });
        if (e.isRecurrenceException()) soltas.push(e); else porId.set(e.uid, e);
      } catch (_) { /* evento malformado: ignora só ele */ }
    }
    for (const x of soltas) { const m = porId.get(x.uid); if (m) m.relateException(x); else porId.set(x.uid + '|' + x.recurrenceId, x); }
    series.push(...porId.values());
  }
}
function eventos(de, ate) {
  const out = [];
  const por = (item, ini, fim) => {
    if (String(item.component.getFirstPropertyValue('status') || '').toUpperCase() === 'CANCELLED') return;
    const inteiro = ini.isDate;
    const a = inteiro ? new Date(ini.year, ini.month - 1, ini.day) : ini.toJSDate();
    let b = inteiro ? new Date(fim.year, fim.month - 1, fim.day) : fim.toJSDate();
    if (b < a) b = a;
    if (a >= ate || (b <= de && !(+a === +b && a >= de))) return;
    out.push({ t: item.summary || '(sem título)', i: +a, f: +b, d: inteiro });
  };
  for (const e of series) {
    try {
      if (!e.isRecurring()) { por(e, e.startDate, e.endDate); continue; }
      const it = e.iterator(); let n, k = 0;
      // Folga de 40 dias: uma ocorrência pode ter sido movida para dentro do período.
      const teto = +ate + 40 * 864e5;
      while ((n = it.next()) && k++ < 30000) {
        if (+n.toJSDate() > teto) break;
        if (+n.toJSDate() < +de - 80 * 864e5) continue;
        const o = e.getOccurrenceDetails(n); por(o.item, o.startDate, o.endDate);
      }
    } catch (_) { /* repetição que a biblioteca não entende */ }
  }
  const dias = {};
  for (const e of out) {
    const ultimo = e.f > e.i ? new Date(e.f - 1) : new Date(e.i);
    for (let d = dia(new Date(Math.max(e.i, +de))); d <= ultimo && d < ate; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      (dias[k] = dias[k] || []).push(e);
    }
  }
  for (const k in dias) dias[k].sort((a, b) => (b.d - a.d) || a.i - b.i);
  return dias;
}
onmessage = ({ data: m }) => {
  try {
    if (m.textos) { ler(m.textos); postMessage({ lido: true }); }
    else postMessage({ chave: m.chave, dias: eventos(new Date(m.de), new Date(m.ate)) });
  } catch (e) { postMessage({ erro: String(e.message || e) }); }
};
