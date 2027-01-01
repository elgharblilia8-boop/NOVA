/* NOVA 3.0 (étape 1) : navigation, thèmes, compagnon, bien-être. Les données vont dans db.nova3. */
(function (g) {
"use strict";
const N = g.N, E = N.esc, ic = N.ic;
const data = () => { const d = N.db.nova3 || (N.db.nova3 = {}); d.well = d.well || {}; return d; };
const PAL = { cherry: "Cerise", matcha: "Matcha", butter: "Beurre", lavender: "Lavande", midnight: "Minuit", terracotta: "Terracotta" };
const ANIMALS = { "🐼": "Panda", "🐯": "Tigre", "🐻": "Ours", "🐰": "Lapin", "🐱": "Chat", "🐶": "Chien", "🦊": "Renard", "🦦": "Loutre", "🐧": "Pingouin", "🐨": "Koala", "🦫": "Capybara", "🦔": "Hérisson" };
const SAY = {
  Doux: ["Tout doucement, on commence par une petite tâche.", "Bravo, je suis fier de toi."],
  Drôle: ["Une petite tâche ? Elle ne mord pas, promis.", "WAH, tu l’as fait ! Danse de la victoire !"],
  Énergique: ["Prêt ? On attaque la première étape !", "OUI ! Quel élan, bravo !"],
  Calme: ["Respire. Une chose à la fois.", "C’est fait. Savoure un instant."],
  Curieux: ["Par quoi as-tu envie de commencer ?", "Bien joué ! Qu’as-tu appris ?"],
  Sarcastique: ["Ton cahier t’attend. Il est très patient.", "Terminé ? Incroyable. J’applaudis, vraiment."],
  Encourageant: ["Une étape à la fois, tu vas y arriver.", "Tu avances vraiment, bravo !"] };
const GIFTS = [["🎀", 1], ["🧣", 5], ["🎓", 15], ["👑", 30]];
let cheer = false;
const score = () => N.db.tasks.filter(t => t.done).length + N.db.focusLog.length;

const card = () => { const b = data().buddy;
  if (!b) return `<div class="card buddy"><span class="pet">🐾</span><div class="f"><div class="t">Choisis ton compagnon</div><div class="s">Il t’accompagne et fête tes réussites.</div></div><button class="btn sm" data-a="buddy">Choisir</button></div>`;
  const line = SAY[b.trait][cheer ? 1 : 0], got = GIFTS.filter(x => score() >= x[1]);
  return `<div class="card buddy ${cheer ? "yay" : ""}"><span class="pet" role="img" aria-label="${ANIMALS[b.animal]}">${b.animal}<i>${got.some(x => x[0] === b.wear) ? b.wear : ""}</i></span><div class="f"><div class="t">${E(b.name)}</div>${b.talk ? `<div class="s">${line}</div>` : ""}</div><button class="btn o sm" data-a="buddy">Modifier</button></div>`; };
const pick = (name, list, cur) => `<div class="seg">${list.map(x => `<label><input type="radio" name="${name}" value="${x[0]}" ${x[0] === cur ? "checked" : ""}><span>${x[1]}</span></label>`).join("")}</div>`;
N.act.buddy = () => { const b = data().buddy || { animal: "🐼", name: "", trait: "Doux", talk: true, wear: "" }, got = GIFTS.filter(x => score() >= x[1]), next = GIFTS.find(x => score() < x[1]);
  N.modal(`<h2>Ton compagnon</h2><form data-f="buddy"><label>Animal</label>${pick("animal", Object.entries(ANIMALS).map(x => [x[0], x[0] + " " + x[1]]), b.animal)}
<label>Son nom</label><input name="name" required maxlength="20" value="${E(b.name)}"><label>Personnalité</label>${pick("trait", Object.keys(SAY).map(x => [x, x]), b.trait)}
<label>Accessoire</label>${pick("wear", [["", "Aucun"]].concat(got.map(x => [x[0], x[0]])), b.wear)}<div class="s">${next ? `Prochain accessoire dans ${next[1] - score()} tâche(s) ou session(s).` : "Tous les accessoires sont débloqués."}</div>
<label class="pk"><input type="checkbox" name="talk" ${b.talk ? "checked" : ""}>Afficher ses messages</label><div class="row"><button type="button" class="btn o" data-a="close">Annuler</button><button class="btn">Enregistrer</button></div></form>`); };
N.form.buddy = fd => { data().buddy = { animal: fd.get("animal"), name: String(fd.get("name")).trim() || "Nova", trait: fd.get("trait"), wear: fd.get("wear") || "", talk: !!fd.get("talk") }; N.save(); N.close(); N.render(); };
const toggle = N.toggleTask; N.toggleTask = id => { const r = toggle(id); if (r) cheer = r.task.done; return r; };
const finish = N.runFinish; N.runFinish = early => { const r = finish(early); if (r.was === "work" && r.min) cheer = true; return r; };

const home = N.views.home; N.views.home = () => card() + home();
const more = N.views.more; N.views.more = () => {
  const tile = (v, t, i) => `<button class="card tl row" data-a="go" data-v="${v}">${ic(i)}<div class="f t">${t}</div></button>`;
  return N.head("Mon espace") + card() + `<h2>Couleurs</h2><div class="seg">${Object.entries(PAL).map(([k, v]) => `<button class="tab ${(data().pal || "cherry") === k ? "on" : ""}" data-a="pal" data-k="${k}">${v}</button>`).join("")}</div>
<div class="g" style="margin-top:12px">${tile("wellness", "Bien-être", "spark")}${tile("rewards", "Récompenses", "gift")}${tile("rem", "Rappels", "bell")}</div>` + more().replace(/^[\s\S]*?(?=<h2>Profil)/, ""); };
N.act.pal = d => { data().pal = d.k; N.save(); N.render(); };
N.views.study = () => { const a = N.overall(), t = (v, title, s, i) => `<button class="card tl row" data-a="go" data-v="${v}">${ic(i)}<div class="f"><div class="t">${title}</div><div class="s">${s}</div></div></button>`;
  return N.head("Étude") + `<div class="g">${t("grades", "Matières et notes", "Moyenne générale : " + N.f1(a), "book")}${t("plan", "Examens et révisions", N.db.exams.filter(x => x.date >= N.todayS()).length + " examen(s) à venir", "cal")}${t("progress", "Progrès", "Ta régularité, à ton rythme", "chart")}</div>`; };

const WELL = [["sleep", "Sommeil (heures)", 0, 24, .5], ["water", "Verres d’eau", 0, 30, 1], ["move", "Mouvement (min)", 0, 600, 5], ["rest", "Repos (min)", 0, 600, 5]];
N.views.wellness = () => { const w = data().well[N.todayS()] || {};
  return N.head("Bien-être") + `<div class="card fg">${WELL.map(([k, l, a, b, s]) => `<div><label>${l}</label><input type="number" min="${a}" max="${b}" step="${s}" value="${w[k] ?? ""}" data-c="well" data-k="${k}"></div>`).join("")}</div>
<h2>Humeur</h2><div class="seg">${["😊", "🙂", "😐", "😔", "😴"].map(m => `<button class="tab ${w.mood === m ? "on" : ""}" data-a="mood" data-m="${m}">${m}</button>`).join("")}</div><label>Un mot sur ta journée</label><input maxlength="200" value="${E(w.note || "")}" data-c="well" data-k="note">`; };
const put = (k, v) => { const t = N.todayS(), w = data().well; (w[t] = w[t] || {})[k] = v; N.save(); };
N.chg.well = (d, el) => { const f = WELL.find(x => x[0] === d.k); put(d.k, !f ? el.value : el.value === "" ? "" : Math.min(f[3], Math.max(f[2], +el.value || 0))); };
N.act.mood = d => { put("mood", d.m); N.render(); };

const NAV = [["home", "Accueil", "home"], ["study", "Étude", "book"], ["plan", "Planner", "cal"], ["wellness", "Bien-être", "spark"], ["focus", "Focus", "timer"], ["rewards", "Récompenses", "gift"], ["more", "Mon espace", "gear"]];
const UNDER = { tasks: "plan", grades: "study", progress: "study", rem: "more" };
N.nav = () => { const btn = (list, bot) => { let cur = UNDER[N.S.v] || N.S.v; if (bot && !list.some(n => n[0] === cur)) cur = "more";
    return list.map(n => `<button data-a="go" data-v="${n[0]}" class="${n[0] === cur ? "on" : ""}"${n[0] === cur ? ' aria-current="page"' : ""}>${ic(n[2])}<span>${n[1]}</span></button>`).join(""); };
  N.$("sb").innerHTML = N.brand() + btn(NAV); N.$("bn").innerHTML = btn(NAV.filter(n => !["wellness", "rewards"].includes(n[0])), true); };
const tabs = () => `<div class="tabs">${[["plan", "Calendrier"], ["tasks", "Tâches"]].map(x => `<button class="tab ${N.S.v === x[0] ? "on" : ""}" data-a="go" data-v="${x[0]}">${x[1]}</button>`).join("")}</div>`;
["plan", "tasks"].forEach(k => { const f = N.views[k]; N.views[k] = () => tabs() + f(); });
const render = N.render; N.render = () => { document.documentElement.dataset.pal = data().pal || "cherry"; render(); };
})(globalThis);
