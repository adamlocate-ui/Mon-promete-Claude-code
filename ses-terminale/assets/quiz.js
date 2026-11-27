/* Composants de quiz partagés par toutes les leçons SES.
   SES.mcq(el, questions, onDone)   questions: [{t:"Éco", q:"…", o:["…"], a:indexBonneRéponse, e:"explication"}]
   SES.tagger(el, items, labels, onDone, topic?)   items: [{s:"phrase", a:"A", e:"explication"}]
   onDone reçoit [{t, q, ok}] */
window.SES = (function () {
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function mcq(el, qs, onDone) {
    var i = 0, res = [];
    function show() {
      if (i >= qs.length) { onDone(res); return; }
      var x = qs[i];
      el.innerHTML = '<div class="row" style="justify-content:space-between"><span class="tag">' + esc(x.t) + '</span><span class="meta">Question ' + (i + 1) + ' / ' + qs.length + '</span></div>' +
        '<div class="bar"><i style="width:' + (i / qs.length * 100) + '%"></i></div>' +
        '<p class="q">' + esc(x.q) + '</p><div class="opts">' +
        x.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join("") +
        '</div><div class="fb" aria-live="polite"></div>';
      el.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          var k = +b.dataset.k, ok = k === x.a;
          res.push({ t: x.t, q: x.q, ok: ok });
          el.querySelectorAll(".opt").forEach(function (o) { o.disabled = true; if (+o.dataset.k === x.a) o.classList.add("good"); });
          if (!ok) b.classList.add("bad");
          el.querySelector(".fb").innerHTML = '<div class="expl"><b>' + (ok ? "Juste." : "Raté.") + '</b> ' + esc(x.e) + '</div>' +
            '<div class="row" style="margin-top:14px"><button class="nx">' + (i + 1 < qs.length ? "Question suivante" : "Terminer") + '</button></div>';
          var nx = el.querySelector(".nx"); nx.onclick = function () { i++; show(); }; nx.focus();
        };
      });
    }
    show();
  }

  function tagger(el, items, labels, onDone, topic) {
    topic = topic || "Méthode";
    var res = [], left = items.length;
    el.innerHTML = items.map(function (x, n) {
      return '<div class="sent" data-n="' + n + '"><p>' + esc(x.s) + '</p><div class="row">' +
        labels.map(function (l) { return '<button class="ghost" data-l="' + esc(l) + '">' + esc(l) + '</button>'; }).join("") +
        '</div><div class="fb" aria-live="polite"></div></div>';
    }).join("");
    el.querySelectorAll(".sent").forEach(function (box) {
      var x = items[+box.dataset.n];
      box.querySelectorAll("button").forEach(function (b) {
        b.onclick = function () {
          var ok = b.dataset.l === x.a;
          res.push({ t: topic, q: x.s, ok: ok });
          box.querySelectorAll("button").forEach(function (o) { o.disabled = true; if (o.dataset.l === x.a) { o.classList.remove("ghost"); } });
          box.classList.add(ok ? "done-ok" : "done-ko");
          box.querySelector(".fb").innerHTML = '<div class="expl"><b>' + (ok ? "Juste : " : "Non, c'est " ) + esc(x.a) + '.</b> ' + esc(x.e) + '</div>';
          if (--left === 0) onDone(res);
        };
      });
    });
  }

  function copy(btn, area) {
    btn.onclick = function () {
      var done = function () { btn.textContent = "Copié"; };
      try {
        navigator.clipboard.writeText(area.value).then(done, function () { area.select(); btn.textContent = "Sélectionné : copie-le"; });
      } catch (e) { area.select(); btn.textContent = "Sélectionné : copie-le"; }
    };
  }

  return { mcq: mcq, tagger: tagger, copy: copy, esc: esc };
})();
