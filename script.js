(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, P = document.body.dataset.page, V = $("#view");
  var q = {}; new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; });
  var favs = []; try { favs = JSON.parse(localStorage.getItem("immoask-favs") || "[]"); } catch (e) {}
  function saveFavs() { try { localStorage.setItem("immoask-favs", JSON.stringify(favs)); } catch (e) {} navCount(); }
  function navCount() { $("#navFav").textContent = favs.length; }
  function price(b) { return b.prix.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, "\u00a0") + "\u00a0FCFA" + (b.unite ? " / " + b.unite : ""); }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }).sort(); }
  function byId(id) { return BIENS.filter(function (b) { return String(b.id) === String(id); })[0]; }

  /* Vraie photo images/annonce-<id>-<n>.jpg ; illustration si absente */
  function svgArt(b, i) {
    var h = (b.hue + i * 22) % 360, bg = "hsl(" + h + ",45%,89%)", fg = "hsl(" + h + ",42%,36%)";
    var s = /terrain/i.test(b.type) ? '<path d="M20 132h200l-34-46H54z" fill="' + fg + '" opacity=".75"/>' : '<path d="M52 132V86l68-40 68 40v46z" fill="' + fg + '"/><rect x="106" y="98" width="28" height="34" fill="' + bg + '"/>';
    return '<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration d’exemple"><rect width="240" height="160" fill="' + bg + '"/>' + s + "</svg>";
  }
  function art(b, i) { return '<img class="pic" src="images/annonce-' + b.id + "-" + (i + 1) + '.jpg" alt="' + b.titre + ", " + b.quartier + '" loading="lazy" data-b="' + b.id + '" data-i="' + i + '">'; }
  document.addEventListener("error", function (e) {
    var t = e.target; if (!t || t.tagName !== "IMG" || !t.dataset.b) return;
    var b = byId(t.dataset.b); if (b) t.outerHTML = svgArt(b, +t.dataset.i);
  }, true);

  function card(b) {
    var u = "fiche.html?id=" + b.id, on = favs.indexOf(b.id) > -1;
    return '<li class="card"><a class="th" href="' + u + '" aria-label="Voir ' + b.titre + '">' + art(b, 0) + '</a><a class="tx" href="' + u + '"><h3>' + b.titre + "</h3><p>" + b.quartier + ', Lomé<span class="tg">exemple</span></p><p class="pr">' + price(b) + '</p></a><button class="heart' + (on ? " on" : "") + '" data-fav="' + b.id + '" aria-pressed="' + on + '" aria-label="Favori : ' + b.titre + '">♥</button></li>';
  }
  function toggleFav(id) { var i = favs.indexOf(id); if (i > -1) favs.splice(i, 1); else favs.push(id); saveFavs(); }

  document.querySelectorAll("[data-p]").forEach(function (a) { if (a.dataset.p === P) a.setAttribute("aria-current", "page"); });
  navCount();
  var R = {};

  R.search = function () {
    var offre = q.o === "Vente" ? "Vente" : "Location";
    V.innerHTML = '<section class="hero"><div class="in"><h1>Trouvez votre logement à Lomé</h1><p>Recherchez, mettez en favori et contactez un agent en un geste.</p><div class="seg" id="seg"><button data-o="Location">Louer</button><button data-o="Vente">Acheter</button></div><div class="fld"><select id="fType" aria-label="Type de bien"></select><select id="fQuartier" aria-label="Quartier"></select><select id="fBudget" aria-label="Budget"></select></div></div></section>' +
      '<div class="in"><div class="sec-h"><h2 id="n"></h2><label class="sw"><input type="checkbox" id="alert"><span>Alerte nouveaux biens</span></label></div><p class="ok" id="alertMsg" hidden role="status"></p><ul class="res" id="res"></ul></div>';
    var f = { type: $("#fType"), quartier: $("#fQuartier"), budget: $("#fBudget") };
    function opts() {
      var L = BIENS.filter(function (b) { return b.offre === offre; });
      var set = function (el, label, vals) { var v = el.value; el.innerHTML = '<option value="">' + label + "</option>" + vals.map(function (x) { return "<option>" + x + "</option>"; }).join(""); if (vals.indexOf(v) > -1) el.value = v; };
      set(f.type, "Tous les types", uniq(L.map(function (b) { return b.type; })));
      set(f.quartier, "Tous les quartiers", uniq(L.map(function (b) { return b.quartier; })));
      var bud = offre === "Location" ? [[0, "Tous budgets"], [100000, "Jusqu’à 100 000 FCFA / mois"], [200000, "Jusqu’à 200 000 FCFA / mois"]] : [[0, "Tous budgets"], [20000000, "Jusqu’à 20 M FCFA"], [60000000, "Jusqu’à 60 M FCFA"]];
      f.budget.innerHTML = bud.map(function (b) { return '<option value="' + b[0] + '">' + b[1] + "</option>"; }).join("");
      [].forEach.call($("#seg").children, function (x) { x.classList.toggle("on", x.dataset.o === offre); });
    }
    function list() {
      var mx = +f.budget.value;
      var L = BIENS.filter(function (b) { return b.offre === offre && (!f.type.value || b.type === f.type.value) && (!f.quartier.value || b.quartier === f.quartier.value) && (!mx || b.prix <= mx); });
      $("#n").textContent = L.length + " résultat" + (L.length > 1 ? "s" : "") + " d’exemple";
      $("#res").innerHTML = L.length ? L.map(card).join("") : '<li class="empty">Aucun résultat. Essayez d’autres filtres.</li>';
    }
    $("#seg").addEventListener("click", function (e) { var s = e.target.closest("button"); if (s) { offre = s.dataset.o; opts(); list(); } });
    Object.keys(f).forEach(function (k) { f[k].addEventListener("change", list); });
    $("#alert").addEventListener("change", function () {
      var m = $("#alertMsg"); m.hidden = !this.checked;
      m.textContent = "Alerte simulée : vous seriez prévenu des nouveaux biens « " + offre.toLowerCase() + " » correspondant à vos filtres. Rien n’est enregistré.";
    });
    opts(); list();
  };

  R.favoris = function () {
    function draw() {
      var L = BIENS.filter(function (b) { return favs.indexOf(b.id) > -1; });
      V.innerHTML = '<div class="in"><div class="sec-h"><h2>Mes favoris (' + L.length + ')</h2></div><ul class="res" id="res">' + (L.length ? L.map(card).join("") : '<li class="empty">Aucun favori pour l’instant.<br><a class="b" href="index.html" style="margin-top:.8rem">Parcourir les annonces</a></li>') + "</ul></div>";
    }
    draw(); V.addEventListener("click", function (e) { if (e.target.closest("[data-fav]")) draw(); });
  };

  R.fiche = function () {
    var b = byId(q.id) || BIENS[0], sl = 0, on = favs.indexOf(b.id) > -1;
    document.title = b.titre + " – ImmoAsk (maquette, proposition)";
    V.innerHTML = '<div class="in"><a class="back" href="index.html">← Retour aux résultats</a><div class="fi"><div class="gal"><div id="gS"></div><button class="arr gp" aria-label="Photo précédente">‹</button><button class="arr gn" aria-label="Photo suivante">›</button><span class="gc" id="gC"></span></div>' +
      '<div class="info"><button class="heart' + (on ? " on" : "") + '" data-fav="' + b.id + '" aria-pressed="' + on + '" aria-label="Ajouter aux favoris">♥</button><div class="tgs"><span>' + b.offre + "</span><span>" + b.type + '</span><span class="e">exemple</span></div><h1>' + b.titre + '</h1><p class="mut">' + b.quartier + ', Lomé</p><p class="pr2">' + price(b) + "</p><dl>" +
      b.details.map(function (d) { return "<dt>" + d[0] + "</dt><dd>" + d[1] + "</dd>"; }).join("") + "</dl><p>" + b.desc + '</p><a class="b full" href="contact.html?id=' + b.id + '">Contacter l’agent</a><a class="b call full" href="tel:+22891849090">📞 Appeler +228 91 84 90 90</a></div></div>' +
      '<div class="sec-h"><h2>À voir aussi</h2></div><ul class="res">' + BIENS.filter(function (x) { return x.offre === b.offre && x.id !== b.id; }).slice(0, 3).map(card).join("") + "</ul></div>";
    function slide() { $("#gS").innerHTML = art(b, sl); $("#gC").textContent = (sl + 1) + "/3"; }
    slide();
    $(".gp").onclick = function () { sl = (sl + 2) % 3; slide(); };
    $(".gn").onclick = function () { sl = (sl + 1) % 3; slide(); };
  };

  R.contact = function () {
    var b = byId(q.id) || BIENS[0];
    V.innerHTML = '<div class="in"><div class="sec-h"><h2>Contacter l’agent</h2></div><div class="two"><div class="box"><p class="mut">À propos de : ' + b.titre + ' (exemple)</p><div class="agent"><span class="av">A</span><div><strong>Agent ImmoAsk</strong><br><span class="mut">Profil d’exemple</span></div></div>' +
      '<a class="b call full" href="tel:+22891849090">📞 Appeler +228 91 84 90 90</a><a class="b wa full" target="_blank" rel="noopener" href="https://wa.me/22891849090?text=' + encodeURIComponent("Bonjour, je suis intéressé par : " + b.titre + " – " + b.quartier + " (annonce d’exemple).") + '">WhatsApp</a><p class="note mut">À côté de T Oil, Avénou, Lomé (à confirmer). Numéro à confirmer avant publication.</p></div>' +
      '<div class="box"><form id="cf" class="cf"><label>Votre prénom<input name="n" required maxlength="40"></label><label>Message<textarea name="m" rows="4" maxlength="200">Bonjour, ce bien est-il toujours disponible ?</textarea></label><button class="b" type="submit">Envoyer (simulation)</button></form><p class="ok" id="cOk" role="status" hidden></p></div></div></div>';
    $("#cf").addEventListener("submit", function (e) {
      e.preventDefault(); var o = $("#cOk");
      o.textContent = "Merci " + e.target.elements.n.value + " ! Message simulé : rien n’a été envoyé. Pour joindre l’agent maintenant, utilisez Appeler ou WhatsApp.";
      o.hidden = false; e.target.hidden = true;
    });
  };

  document.addEventListener("click", function (e) {
    var h = e.target.closest("[data-fav]"); if (!h) return;
    var id = +h.dataset.fav; toggleFav(id);
    var on = favs.indexOf(id) > -1; h.classList.toggle("on", on); h.setAttribute("aria-pressed", on);
  });
  R[P]();
})();
