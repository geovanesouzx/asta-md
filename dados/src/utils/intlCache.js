/**
 * ★彡 ASTA MD 彡★ — DATAS MAIS RÁPIDAS
 * date.toLocaleString('pt-BR', { timeZone: ... }) cria um formatador novo a cada chamada, o que é muito lento
 * (os robôs chamavam isso milhares de vezes por segundo). Aqui o formatador é guardado e reaproveitado.
 * O resultado é exatamente o mesmo de antes.
 */
if (!globalThis.__astaIntlCache) {
  globalThis.__astaIntlCache = true;
  const cache = new Map();
  const DATA = ['weekday', 'year', 'month', 'day'], HORA = ['dayPeriod', 'hour', 'minute', 'second', 'fractionalSecondDigits'];
  const tem = (o, l) => l.some(k => o[k] !== undefined);
  const prep = { /* mesmas regras do JavaScript (ToDateTimeOptions) */
    toLocaleString: (o) => (tem(o, DATA) || tem(o, HORA) || o.dateStyle || o.timeStyle) ? o : { ...o, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' },
    toLocaleDateString: (o) => (tem(o, DATA) || o.dateStyle || o.timeStyle) ? o : { ...o, year: 'numeric', month: 'numeric', day: 'numeric' },
    toLocaleTimeString: (o) => (tem(o, HORA) || o.dateStyle || o.timeStyle) ? o : { ...o, hour: 'numeric', minute: 'numeric', second: 'numeric' }
  };
  for (const nome of Object.keys(prep)) {
    const orig = Date.prototype[nome];
    Date.prototype[nome] = function (loc, opt) {
      if (Number.isNaN(this.getTime()) || (nome === 'toLocaleDateString' && opt?.timeStyle) || (nome === 'toLocaleTimeString' && opt?.dateStyle)) return orig.call(this, loc, opt);
      try {
        const chave = nome + '|' + (Array.isArray(loc) ? loc.join(',') : (loc ?? '')) + '|' + (opt ? JSON.stringify(opt) : '');
        let f = cache.get(chave);
        if (!f) { if (cache.size > 500) cache.clear(); f = new Intl.DateTimeFormat(loc, prep[nome](opt ? { ...opt } : {})); cache.set(chave, f); }
        return f.format(this);
      } catch { return orig.call(this, loc, opt); }
    };
  }
}
export { };
