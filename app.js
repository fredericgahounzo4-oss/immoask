(function () {
  "use strict";
  var C = CONFIG, B = document.body, P = B.dataset.page, $ = function (s) { return document.querySelector(s); };
  var KEY = C.slug + "-ajouts", extra = [];
  try { extra = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { extra = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(extra)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function all() { return DATA.concat(extra); }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }).sort(); }
  function price(a) { return Number(a.prix).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, "\u00a0") + "\u00a0FCFA" + (a.offre === "Location" && a.unite ? " / " + a.unite : ""); }
  function catOf(id) { return C.cats.filter(function (c) { return c.id === id; })[0] || C.cats[0]; }
  function wa(t) { return "https://wa.me/" + C.wa + "?text=" + encodeURIComponent(t); }
  function qs() { var o = {}; new URLSearchParams(location.search).forEach(function (v, k) { o[k] = v; }); return o; }
  function tag(a) { return a.user ? "ajoutée (simulation)" : "exemple"; }

  function svgArt(a, i) {
    var h = ((a.hue || 200) + i * 22) % 360, bg = "hsl(" + h + ",45%,89%)", fg = "hsl(" + h + ",42%,36%)", s;
    if (a.cat === "auto") s = '<path d="M70 98l16-26h68l18 26z" fill="' + fg + '"/><rect x="48" y="96" width="144" height="32" rx="12" fill="' + fg + '"/><circle cx="88" cy="130" r="12" fill="#222"/><circle cx="154" cy="130" r="12" fill="#222"/>';
    else if (/terrain/i.test(a.type)) s = '<path d="M20 132h200l-34-46H54z" fill="' + fg + '" opacity=".75"/><path d="M96 132l24-46 24 46" fill="none" stroke="' + bg + '" stroke-width="3"/>';
    else s = '<path d="M52 132V86l68-40 68 40v46z" fill="' + fg + '"/><rect x="106" y="98" width="28" height="34" fill="' + bg + '"/><rect x="66" y="94" width="24" height="20" fill="' + bg + '" opacity=".8"/><rect x="150" y="94" width="24" height="20" fill="' + bg + '" opacity=".8"/>';
    return '<svg viewBox="0 0 240 160" role="img" aria-label="Illustration d’exemple"><rect width="240" height="160" fill="' + bg + '"/>' + s + '<text x="10" y="153" font-size="10" fill="' + fg + '">illustration d’exemple</text></svg>';
  }
  /* Vraie photo si elle existe : images/annonce-<id>-<n>.jpg (ou a.photos), sinon illustration */
  function art(a, i) {
    var src = (a.photos && a.photos[i]) || "images/annonce-" + a.id + "-" + (i + 1) + ".jpg";
    return '<img class="pic" src="' + esc(src) + '" alt="' + esc(a.titre) + ", " + esc(a.quartier) + '" loading="lazy" data-a="' + esc(a.id) + '" data-i="' + i + '">';
  }
  document.addEventListener("error", function (e) {
    var t = e.target; if (!t || t.tagName !== "IMG" || !t.dataset.a) return;
    var a = all().filter(function (x) { return String(x.id) === t.dataset.a; })[0];
    if (a) t.outerHTML = svgArt(a, +t.dataset.i);
  }, true);
  function card(a) {
    var u = "fiche.html?id=" + encodeURIComponent(a.id);
    return '<article class="card"><a class="thumb" href="' + u + '" aria-label="Voir la fiche : ' + esc(a.titre) + '">' + art(a, 0) + '</a><div class="cb"><div class="tags"><span>' + esc(a.offre) + "</span><span>" + esc(a.type) + '</span><span class="ex">' + tag(a) + "</span></div><h3>" + esc(a.titre) + '</h3><p class="loc">' + esc(a.quartier) + ', Lomé</p><p class="pr">' + price(a) + '</p><a class="btn sec" href="' + u + '">Voir la fiche</a></div></article>';
  }

  /* ---------- Éléments communs : thème, menu, pied de page ---------- */
  var r = document.documentElement.style;
  r.setProperty("--c1", C.theme.c1); r.setProperty("--c2", C.theme.c2); r.setProperty("--c3", C.theme.c3);
  if (C.theme.font) r.setProperty("--fh", C.theme.font);
  $("#brandName").textContent = C.brand.name; $("#mark").textContent = C.brand.short;
  ["#hCall", "#bCall"].forEach(function (s) { var e = $(s); e.href = "tel:" + C.tel; e.textContent = "📞 Appeler " + C.phone; });
  $("#bWa").href = wa("Bonjour, je souhaite des informations.");
  var here = location.pathname.split("/").pop() || "index.html";
  $("#nav").innerHTML = C.nav.map(function (n) { return '<a href="' + n[0] + '"' + (n[0] === here ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("");
  $("#burger").onclick = function () { var o = $(".top").classList.toggle("open"); this.setAttribute("aria-expanded", o); this.textContent = o ? "✕" : "☰"; };
  $("#foot").innerHTML = '<div class="wrap"><strong>' + esc(C.brand.name) + "</strong><p>" + esc(C.contact.address) + '</p><p><a href="tel:' + C.tel + '">' + esc(C.phone) + '</a></p><p class="note">Maquette réalisée à titre de proposition. Aucun logo, aucune photo ni aucun texte de l’entreprise n’est utilisé sans la mention « proposition ». Informations à confirmer auprès de l’entreprise.</p></div>';
  var label = (C.nav.filter(function (n) { return n[0] === here; })[0] || [0, "Fiche"])[1];
  document.title = label + " – " + C.brand.name + " (maquette, proposition)";

  /* ---------- Filtres (formulaire) ---------- */
  function sel(n, t, vals, cur) { return "<label>" + t + '<select name="' + n + '">' + vals.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(cur || "") ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select></label>"; }
  function pairs(l, a) { return [["", l]].concat(a.map(function (x) { return [x, x]; })); }
  function filterHtml(cat, v) {
    var L = all().filter(function (a) { return a.cat === cat; });
    var g = function (k) { return uniq(L.map(function (a) { return a[k]; })); };
    return sel("offre", "Offre", pairs("Vente ou location", g("offre")), v.offre) + sel("type", "Type de bien", pairs("Tous les types", g("type")), v.type) +
      sel("quartier", "Quartier", pairs("Tous les quartiers", g("quartier")), v.quartier) + sel("budget", "Budget", C.budgets, v.budget);
  }
  function pills(active) {
    if (C.cats.length < 2) return "";
    return '<div class="pills">' + C.cats.map(function (c) { return '<a href="' + c.page + '"' + (c.id === active ? ' aria-current="page"' : "") + ">" + esc(c.label) + "</a>"; }).join("") + "</div>";
  }
  function ph(t, sub) { return '<section class="ph"><div class="wrap"><h1>' + t + "</h1>" + (sub ? "<p>" + sub + "</p>" : "") + "</div></section>"; }
  var M = $("#main");

  /* ---------- Pages ---------- */
  var R = {};
  R.home = function () {
    var multi = C.cats.length > 1, c0 = C.cats[0];
    M.innerHTML = '<section class="hero"><div class="wrap"><p class="eyebrow">' + esc(C.eyebrow) + "</p><h1>" + esc(C.h1) + '</h1><p class="lead">' + esc(C.lead) + "</p>" + pills() +
      '<form id="hs" class="search' + (multi ? " multi" : "") + '" method="get" action="' + c0.page + '">' +
      (multi ? '<label>Je cherche<select id="fCat">' + C.cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.label) + "</option>"; }).join("") + "</select></label>" : "") +
      '<span id="fs">' + filterHtml(c0.id, {}) + '</span><button class="btn" type="submit">Rechercher</button></form></div></section>' +
      C.cats.map(function (c) {
        return '<section class="wrap"><div class="rh"><h2>' + esc(c.label) + " à la une</h2><a href=\"" + c.page + '">Tout voir →</a></div><div class="grid">' +
          all().filter(function (a) { return a.cat === c.id; }).slice(0, 3).map(card).join("") + "</div></section>";
      }).join("") +
      '<section class="wrap"><div class="rh"><h2>Nos services</h2><a href="services.html">Détails →</a></div><ul class="svc">' + C.services.slice(0, 3).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></section>" +
      '<section class="cta"><div class="wrap"><h2>Une question ? Parlons-en.</h2><p>Appelez-nous ou écrivez-nous sur WhatsApp.</p><a class="btn call" href="tel:' + C.tel + '">📞 ' + esc(C.phone) + '</a> <a class="btn wa" href="' + wa("Bonjour, je souhaite des informations.") + '" target="_blank" rel="noopener">WhatsApp</a></div></section>';
    if (multi) $("#fCat").onchange = function () { var c = catOf(this.value); $("#fs").innerHTML = filterHtml(c.id, {}); $("#hs").action = c.page; };
  };

  R.catalog = function () {
    var cat = B.dataset.cat || C.cats[0].id, c = catOf(cat), q = qs();
    M.innerHTML = ph(esc(c.title), esc(c.sub || "")) + '<section class="wrap">' + pills(cat) + '<form id="cf" class="search flat" onsubmit="return false">' + filterHtml(cat, q) + '<button class="btn sec" type="button" id="reset">Réinitialiser</button></form><h2 id="count" class="cnt"></h2><div id="grid" class="grid"></div><p id="empty" class="empty" hidden>Aucune annonce d’exemple ne correspond. Modifiez vos filtres.</p></section>';
    var f = $("#cf");
    function render() {
      var e = f.elements, mx = +e.budget.value;
      var L = all().filter(function (a) { return a.cat === cat && (!e.offre.value || a.offre === e.offre.value) && (!e.type.value || a.type === e.type.value) && (!e.quartier.value || a.quartier === e.quartier.value) && (!mx || a.prix <= mx); });
      $("#count").textContent = L.length + " annonce" + (L.length > 1 ? "s" : "") + " d’exemple";
      $("#empty").hidden = L.length > 0; $("#grid").innerHTML = L.map(card).join("");
      var p = new URLSearchParams(); ["offre", "type", "quartier", "budget"].forEach(function (k) { if (e[k].value && e[k].value !== "0") p.set(k, e[k].value); });
      try { history.replaceState(null, "", p.toString() ? "?" + p : location.pathname); } catch (x) {}
    }
    f.addEventListener("change", render);
    $("#reset").onclick = function () { f.reset(); [].forEach.call(f.querySelectorAll("select"), function (s) { s.selectedIndex = 0; }); render(); };
    render();
  };

  R.fiche = function () {
    var q = qs(), a = all().filter(function (x) { return String(x.id) === q.id; })[0];
    if (!a) { M.innerHTML = ph("Annonce introuvable") + '<section class="wrap"><p><a href="' + C.cats[0].page + '">← Retour aux annonces</a></p></section>'; return; }
    var c = catOf(a.cat), sl = 0, det = (a.details || []).map(function (d) { return "<dt>" + esc(d[0]) + "</dt><dd>" + esc(d[1]) + "</dd>"; }).join("");
    var txt = "Annonce (exemple) : " + a.titre + " – " + a.quartier + ", Lomé – " + price(a) + " – " + C.brand.name + " " + location.href;
    document.title = a.titre + " – " + C.brand.name + " (maquette, proposition)";
    M.innerHTML = '<section class="wrap"><a class="back" href="' + c.page + '">← Retour : ' + esc(c.label) + '</a><div class="fi"><div class="gal"><div id="gS"></div><button class="gp" aria-label="Photo précédente">‹</button><button class="gn" aria-label="Photo suivante">›</button><span class="gc" id="gC"></span></div>' +
      '<div class="db"><div class="tags"><span>' + esc(a.offre) + "</span><span>" + esc(a.type) + '</span><span class="ex">' + tag(a) + "</span></div><h1>" + esc(a.titre) + '</h1><p class="loc">' + esc(a.quartier) + ', Lomé</p><p class="pr big">' + price(a) + "</p>" + (det ? "<dl>" + det + "</dl>" : "") + "<p>" + esc(a.desc || "") + "</p>" +
      '<div class="acts"><button class="btn" id="visit">' + esc(c.cta) + '</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '">Partager sur WhatsApp</a><a class="btn call" href="tel:' + C.tel + '">📞 ' + esc(C.phone) + '</a></div>' +
      '<form id="vf" hidden><strong>' + esc(c.cta) + ' (simulation)</strong><label>Prénom<input name="n" required maxlength="40" autocomplete="given-name"></label><label>Créneau souhaité<select name="s">' + C.slots.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("") + '</select></label><button class="btn" type="submit">Envoyer la demande</button><span class="note">Aucune donnée n’est envoyée ni conservée.</span></form><p class="ok" id="vok" role="status" hidden></p></div></div>' +
      '<h2 class="sim">À voir aussi</h2><div class="grid">' + all().filter(function (x) { return x.cat === a.cat && x.id !== a.id; }).slice(0, 3).map(card).join("") + "</div></section>";
    function slide() { $("#gS").innerHTML = art(a, sl); $("#gC").textContent = (sl + 1) + "/3"; }
    slide();
    $(".gp").onclick = function () { sl = (sl + 2) % 3; slide(); };
    $(".gn").onclick = function () { sl = (sl + 1) % 3; slide(); };
    $("#visit").onclick = function () { $("#vf").hidden = false; $("#vf").elements.n.focus(); };
    $("#vf").addEventListener("submit", function (e) {
      e.preventDefault(); var ok = $("#vok");
      ok.textContent = "Merci " + e.target.elements.n.value + " ! Demande simulée pour « " + a.titre + " » (" + e.target.elements.s.value + "). Rien n’a été envoyé : dans la version réelle, l’agence recevrait ce message.";
      e.target.hidden = true; ok.hidden = false;
    });
  };

  R.services = function () {
    M.innerHTML = ph("Nos services", esc(C.lead)) + '<section class="wrap"><ul class="svc">' + C.services.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ul></section><section class="cta"><div class="wrap"><h2>Un projet ?</h2><p>Décrivez-le-nous par téléphone ou sur WhatsApp.</p><a class="btn call" href="tel:' + C.tel + '">📞 ' + esc(C.phone) + '</a> <a class="btn wa" href="' + wa("Bonjour, j’ai un projet.") + '" target="_blank" rel="noopener">WhatsApp</a></div></section>';
  };

  R.contact = function () {
    var ct = C.contact;
    M.innerHTML = ph("Contact") + '<section class="wrap"><div class="ct"><div><h3>Adresse</h3><p>' + esc(ct.address) + '</p><p class="note">' + esc(ct.addressNote) + '</p></div><div><h3>Horaires publics</h3><ul>' + ct.hours.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + '</ul><p class="note">' + esc(ct.hoursNote) + '</p></div><div><h3>Joindre l’agence</h3><p><a class="btn call" href="tel:' + C.tel + '">📞 ' + esc(C.phone) + '</a></p><p><a class="btn wa" href="' + wa("Bonjour, je souhaite des informations.") + '" target="_blank" rel="noopener">WhatsApp</a></p>' +
      ct.links.map(function (l) { return '<p><a href="' + l[1] + '" target="_blank" rel="noopener">' + esc(l[0]) + "</a></p>"; }).join("") + '<p class="note">' + esc(ct.phoneNote) + "</p></div></div></section>";
  };

  R.ajouter = function () {
    var multi = C.cats.length > 1;
    M.innerHTML = ph("Ajouter une annonce <small>(simulation)</small>", "Remplissez le formulaire : la carte apparaît dans la liste. Les données restent uniquement dans votre navigateur.") + '<section class="wrap"><form id="af" class="af">' +
      '<label>Titre<input name="titre" required maxlength="70" placeholder="Ex. Villa 3 chambres"></label>' +
      (multi ? '<label>Catégorie<select name="cat">' + C.cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.label) + "</option>"; }).join("") + "</select></label>" : "") +
      '<label>Offre<select name="offre"><option>Vente</option><option>Location</option></select></label><label>Type<input name="type" required maxlength="30" placeholder="Villa, Terrain…"></label><label>Quartier<input name="quartier" required maxlength="40" placeholder="Ex. Tokoin"></label><label>Prix (FCFA)<input name="prix" type="number" min="1" required inputmode="numeric"></label>' +
      '<label class="full">Description<textarea name="desc" rows="3" maxlength="300"></textarea></label><div class="full row"><button class="btn" type="submit">Ajouter à la liste</button><button class="link" type="button" id="clear">Supprimer mes ajouts</button></div></form><p class="ok" id="aok" role="status" hidden></p></section>';
    $("#af").addEventListener("submit", function (e) {
      e.preventDefault(); var d = e.target.elements, cat = multi ? d.cat.value : C.cats[0].id;
      extra.push({ id: "u" + Date.now(), cat: cat, titre: d.titre.value.trim(), offre: d.offre.value, type: d.type.value.trim(), quartier: d.quartier.value.trim(), prix: +d.prix.value, unite: d.offre.value === "Location" ? "mois" : "", hue: Math.floor(Math.random() * 360), desc: d.desc.value.trim(), details: [], user: true });
      save(); location.href = catOf(cat).page;
    });
    $("#clear").onclick = function () { extra = []; save(); var o = $("#aok"); o.hidden = false; o.textContent = "Vos ajouts ont été supprimés."; };
  };

  R.logo = function () {
    var L = C.logoBoard, T = C.theme, ex = DATA[0];
    function logo(v, bg, fg, ac) {
      var m = v === 1 ? '<rect x="12" y="16" width="58" height="58" rx="14" fill="' + ac + '"/><text x="41" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="' + bg + '">' + L.initials + "</text>"
        : '<path d="M14 46L41 20l27 26" fill="none" stroke="' + ac + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="48" width="30" height="26" rx="4" fill="' + fg + '"/>';
      return '<svg viewBox="0 0 290 90" role="img" aria-label="Proposition de logo"><rect width="290" height="90" rx="12" fill="' + bg + '"/>' + m + '<text x="84" y="50" font-size="21" font-weight="800" fill="' + fg + '">' + L.name + '</text><text x="84" y="70" font-size="10" fill="' + fg + '" opacity=".75">' + L.tag + "</text></svg>";
    }
    var h = ex.hue || 200;
    M.innerHTML = ph("Proposition de logo", "Deux pistes, sur fond clair et sombre, avec la palette. Aucun logo existant n’est recopié.") + '<section class="wrap"><div class="lg">' +
      [1, 2].map(function (v) { return "<figure>" + logo(v, "#ffffff", T.c1, T.c2) + "<figcaption>Piste " + v + " · fond clair — Proposition de logo</figcaption></figure><figure>" + logo(v, T.c1, "#ffffff", T.c2) + "<figcaption>Piste " + v + " · fond sombre — Proposition de logo</figcaption></figure>"; }).join("") +
      '</div><h2 class="sim">Palette</h2><div class="pal">' + [[T.c1, "#fff"], [T.c2, "#1b1b1b"], [T.c3, "#1b1b1b"], ["#1b2430", "#fff"]].map(function (p) { return '<span style="background:' + p[0] + ";color:" + p[1] + '">' + p[0].toUpperCase() + "</span>"; }).join("") +
      '</div><h2 class="sim">Modèle de visuel d’annonce (exemple)</h2><div class="lg"><figure><svg viewBox="0 0 300 300" role="img" aria-label="Modèle de visuel d’annonce"><rect width="300" height="170" fill="hsl(' + h + ',45%,89%)"/><path d="M80 150V92l70-42 70 42v58z" fill="hsl(' + h + ',42%,36%)"/><rect y="170" width="300" height="130" fill="' + T.c1 + '"/><text x="16" y="200" font-size="12" font-weight="700" fill="' + T.c2 + '">' + ex.offre.toUpperCase() + " · " + ex.quartier.toUpperCase() + '</text><text x="16" y="228" font-size="19" font-weight="800" fill="#fff">' + esc(ex.titre) + '</text><text x="16" y="254" font-size="17" font-weight="700" fill="' + T.c2 + '">' + Number(ex.prix).toLocaleString("fr-FR") + ' FCFA</text><text x="16" y="284" font-size="10" fill="#fff" opacity=".8">' + C.phone + ' · exemple · proposition</text></svg><figcaption>Format carré réutilisable pour Facebook et WhatsApp — exemple</figcaption></figure></div></section>';
  };

  R[P]();
})();
