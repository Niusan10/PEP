/* PDF mínimo sin dependencias: texto con Helvetica (WinAnsi), A4, saltos de página automáticos. */
(function () {
  'use strict';
  const WR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 761, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 761, 611, 761, 761, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 761, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500];
  const WB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 761, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 761, 611, 761, 761, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 761, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];
  const CP = { 0x20ac: 128, 0x201a: 130, 0x192: 131, 0x201e: 132, 0x2026: 133, 0x2020: 134, 0x2021: 135, 0x2c6: 136, 0x2030: 137, 0x160: 138, 0x2039: 139, 0x152: 140, 0x17d: 142,
    0x2018: 145, 0x2019: 146, 0x201c: 147, 0x201d: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x2dc: 152, 0x2122: 153, 0x161: 154, 0x203a: 155, 0x153: 156, 0x17e: 158, 0x178: 159 };
  const code = (ch) => { const c = ch.codePointAt(0); if (c >= 32 && c < 127) return c; if (c >= 160 && c <= 255) return c; return CP[c] || 63; };
  const width = (s, bold, size) => { let w = 0; for (const ch of s) { const c = code(ch); w += (bold ? WB : WR)[c - 32] || 556; } return (w * size) / 1000; };
  const enc = (s) => { let o = ''; for (const ch of s) { const c = code(ch); if (c === 40 || c === 41 || c === 92) o += '\\' + String.fromCharCode(c); else if (c < 127) o += String.fromCharCode(c); else o += '\\' + c.toString(8).padStart(3, '0'); } return o; };
  const hex = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3)).join(' '); };

  function MiniPDF(opts = {}) {
    const PW = 595.28, PH = 841.89, M = 56, BOTTOM = 64;
    const pages = [];
    let cur = null, y = 0;
    const footer = opts.footer || '';
    const newPage = () => { cur = []; pages.push(cur); y = PH - M; };
    newPage();
    const ensure = (h) => { if (y - h < BOTTOM) newPage(); };
    const draw = (x, yy, s, size, bold, color) => cur.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${hex(color || '#1f2430')} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td (${enc(s)}) Tj ET`);
    function wrap(text, size, bold, maxW) {
      const lines = [];
      String(text).split(/\r?\n/).forEach((para) => {
        const words = para.split(/\s+/).filter(Boolean);
        if (!words.length) { lines.push(''); return; }
        let line = '';
        words.forEach((w) => {
          const t = line ? line + ' ' + w : w;
          if (width(t, bold, size) <= maxW) { line = t; return; }
          if (line) lines.push(line);
          while (width(w, bold, size) > maxW) { let i = w.length; while (i > 1 && width(w.slice(0, i), bold, size) > maxW) i--; lines.push(w.slice(0, i)); w = w.slice(i); }
          line = w;
        });
        lines.push(line);
      });
      return lines;
    }
    const api = {
      text(t, o = {}) {
        const size = o.size || 11, lh = size * (o.lh || 1.45), x = M + (o.indent || 0);
        wrap(t, size, o.bold, PW - M - x).forEach((ln) => { ensure(lh); y -= lh; if (ln) draw(x, y + size * 0.28, ln, size, o.bold, o.color); });
        return api;
      },
      bullet(t, o = {}) {
        const size = o.size || 11, lh = size * 1.45, ind = 14;
        const lines = wrap(t, size, o.bold, PW - 2 * M - ind);
        lines.forEach((ln, i) => { ensure(lh); y -= lh; if (i === 0) draw(M + 2, y + size * 0.28, '•', size, false, o.dot || '#5b7bff'); draw(M + ind, y + size * 0.28, ln, size, o.bold, o.color); });
        return api;
      },
      heading(t, o = {}) {
        const size = o.size || 15;
        ensure(size * 4.2);
        y -= o.space == null ? 18 : o.space;
        api.text(t, { size, bold: true, lh: 1.3, color: o.color || '#1f2430' });
        y -= 4;
        cur.push(`${hex('#5b7bff')} RG 1.2 w ${M} ${y.toFixed(2)} m ${(M + 36).toFixed(2)} ${y.toFixed(2)} l S`);
        y -= 8;
        return api;
      },
      kicker(t) { return api.text(String(t).toUpperCase(), { size: 9, bold: true, color: '#5b7bff', lh: 1.6 }); },
      space(h = 8) { y -= h; return api; },
      rule() { ensure(14); y -= 7; cur.push(`${hex('#d9dce3')} RG 0.6 w ${M} ${y.toFixed(2)} m ${(PW - M).toFixed(2)} ${y.toFixed(2)} l S`); y -= 7; return api; },
      output() {
        const objs = [];
        const add = (s) => { objs.push(s); return objs.length; };
        const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const pagesId = objs.length + 1; objs.push(null);
        const kids = [];
        pages.forEach((ops, i) => {
          const foot = `BT /F1 8.5 Tf ${hex('#8a90a0')} rg ${M} 34 Td (${enc(footer)}) Tj ET BT /F1 8.5 Tf ${hex('#8a90a0')} rg ${(PW - M - width(`${i + 1} / ${pages.length}`, false, 8.5)).toFixed(2)} 34 Td (${enc(`${i + 1} / ${pages.length}`)}) Tj ET`;
          const stream = ops.concat(foot).join('\n');
          const c = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
          kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
        });
        objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
        const info = add(`<< /Title (${enc(opts.title || '')}) /Producer (PEP) >>`);
        const cat = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
        let out = '%PDF-1.4\n';
        const offs = [];
        objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
        return new Blob([out], { type: 'application/pdf' });
      },
    };
    return api;
  }
  window.MiniPDF = MiniPDF;
})();
