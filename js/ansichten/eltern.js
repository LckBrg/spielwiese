import { button, element, motivBild } from '../ui.js';
import { FELDER, HOECHSTE, KINDTIERE, felder } from '../empfehlung.js';
import { formSvg } from '../spiele/bilder.js';
import { KOENNEN } from '../lernweg.js';
import { speicherJson } from '../speicher.js';
import { THEMEN, themenbilder } from '../motive-alle.js';
import { WELTEN, jahreAlt, gruppeFuer } from '../welt.js';

export async function start(wurzel, api) {
  const aborter = new AbortController(), signal = aborter.signal;
  const header = element('header', { class: 'kopf' }, [button('', () => api.route('wiese'), { class: 'kopf-knopf', icon: 'zurueck', label: 'Zur Spielwiese' }), element('h1', { text: 'Elternbereich' }), element('span')]);
  const content = element('div', { class: 'eltern' });
  const status = element('p', { class: 'meldung', role: 'status', 'aria-live': 'polite' });
  const printSheet = element('section', { class: 'druckblatt' });
  wurzel.classList.add('elternseite'); wurzel.replaceChildren(header, content, status, printSheet);
  const save = async () => { try { await api.settingsSpeichern(); status.textContent = 'Einstellung gespeichert.'; } catch (error) { console.error('Einstellung konnte nicht gespeichert werden.', error); status.textContent = 'Einstellung konnte nicht gespeichert werden.'; } };
  const toggle = (label, key) => {
    const control = element('button', { type: 'button', class: 'auswahlkarte', 'aria-pressed': String(Boolean(api.settings[key])) });
    control.textContent = `${label}: ${api.settings[key] ? 'an' : 'aus'}`;
    control.addEventListener('click', async () => { api.settings[key] = !api.settings[key]; control.setAttribute('aria-pressed', String(api.settings[key])); control.textContent = `${label}: ${api.settings[key] ? 'an' : 'aus'}`; await save(); }, { signal });
    return control;
  };
  const section = (title, children) => { const box = element('section', { class: 'feldkarte' }, [element('h2', { text: title }), ...children]); content.append(box); return box; };

  const times = element('div', { class: 'aktionsreihe', role: 'group', 'aria-label': 'Spielzeit' });
  for (const minutes of [0, 10, 20, 30]) times.append(button(minutes ? `${minutes} Minuten` : 'Aus', async () => { api.settings.minuten = minutes; for (const item of times.children) item.setAttribute('aria-pressed', String(item.textContent.startsWith(String(minutes)) || (minutes === 0 && item.textContent === 'Aus'))); await save(); }, { class: 'mini-knopf', attrs: { 'aria-pressed': String(api.settings.minuten === minutes) } }));
  section('Spielzeit', [element('p', { text: 'Vorgabe: 20 Minuten am Tag. Ein Bild darf fertig gemalt werden; danach geht die Sonne unter.' }), times]);
  const kinder = api.settings.kinder || [], kindListe = element('div', { class: 'kinderliste' }), tierWahl = element('div', { class: 'aktionsreihe', role: 'group', 'aria-label': 'Tier aussuchen' }), kindName = element('input', { class: 'eingabe', maxlength: '20', placeholder: 'Rufname (freiwillig)', 'aria-label': 'Rufname, freiwillig' }); let tier = KINDTIERE.find(t => !kinder.some(k => k.tier === t)) || KINDTIERE[0];
  for (const k of kinder) { const z = element('div', { class: 'kindzeile' }, [element('span', { class: 'kindtier', html: formSvg(k.tier) }), element('b', { text: `${k.name || 'Ohne Namen'}${k.id === api.settings.kind ? ' (spielt gerade)' : ''}` })]); if (k.id !== api.settings.kind) z.append(button('Ansehen', async () => { await api.kindWechseln(k.id); aborter.abort(); await start(wurzel, api); }, { class: 'mini-knopf' })); z.append(button('Entfernen', () => confirmOnPage(z, 'Dieses Profil mit Lernstand, Sternen und Schätzen löschen? Bilder bleiben erhalten.', async () => { await api.kindWeg(k.id); aborter.abort(); await start(wurzel, api); }), { class: 'mini-knopf' })); kindListe.append(z); }
  for (const t of KINDTIERE) { const b = element('button', { type: 'button', class: 'kindtier', 'aria-pressed': String(t === tier), 'aria-label': `Tier ${KINDTIERE.indexOf(t) + 1}`, html: formSvg(t) }); b.addEventListener('click', () => { tier = t; for (const x of tierWahl.children) x.setAttribute('aria-pressed', String(x === b)); }, { signal }); tierWahl.append(b); }
  section('Kinder', [element('p', { text: kinder.length ? 'Jedes Kind hat eigenen Lernstand, Sterne, Schätze und eigene Spielzeit. Bilder gehören allen. Ab zwei Kindern erscheint oben auf der Wiese das Tierbild zum Wechseln.' : 'Spielen mehrere Kinder? Dann lege für jedes ein Profil an. Das erste übernimmt den bisherigen Stand.' }), kindListe, tierWahl, kindName, button('Kind anlegen', async () => { await api.kindDazu({ tier, name: kindName.value, alter: kinder.length ? 'mittel' : api.settings.alter }); aborter.abort(); await start(wurzel, api); }, { class: 'mini-knopf' })]);
  const alter = element('div', { class: 'aktionsreihe', role: 'group', 'aria-label': 'Alter' });
  for (const [id, name] of [['klein', '4 Jahre'], ['mittel', '5 Jahre'], ['gross', '6 bis 7 Jahre'], ['profi', '8 bis 10 Jahre']]) alter.append(button(name, async () => { api.settings.alter = id; for (const b of alter.children) b.setAttribute('aria-pressed', String(b.textContent === name)); await save(); }, { class: 'mini-knopf', attrs: { 'aria-pressed': String(api.settings.alter === id) } }));
  const geburt = element('input', { type: 'month', class: 'eingabe', min: '2010-01', max: api.heute().slice(0, 7), value: api.settings.geburt || '', 'aria-label': 'Geburtsmonat, freiwillig' }), gruppenName = () => ['klein', 'mittel', 'gross', 'profi'].indexOf(api.settings.alter);
  geburt.addEventListener('change', async () => { const j = jahreAlt(geburt.value, api.heute()); if (geburt.value && j === null) { status.textContent = 'Bitte Jahr und Monat angeben, zum Beispiel 2019-04.'; return; } api.settings.geburt = geburt.value; if (j !== null) { api.settings.alter = gruppeFuer(j); [...alter.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === gruppenName()))); } await save(); }, { signal });
  const welten = element('div', { class: 'aktionsreihe', role: 'group', 'aria-label': 'Aussehen' }); for (const [id, name] of [['', 'Kind darf wählen'], ...WELTEN]) welten.append(button(name, async () => { api.settings.welt = id; for (const b of welten.children) b.setAttribute('aria-pressed', String(b.textContent === name)); await save(); }, { class: 'mini-knopf', attrs: { 'aria-pressed': String((api.settings.welt || '') === id) } }));
  section('Alter und Aussehen', [element('p', { text: 'Mit dem Geburtsmonat wächst die App von selbst mit: Ab 6 und ab 8 Jahren werden neue Übungen schwerer, und Ihr Kind darf sich eine neue Welt aussuchen. Der Monat bleibt auf diesem Gerät.' }), geburt, welten, element('p', { text: 'Das Alter bestimmt, wie leicht neue Übungen beginnen. Bei 4 Jahren bleiben die Buchstabenspiele in der Lernwelt ausgeblendet. Danach wird es erst schwerer, wenn Ihr Kind drei Aufgaben ohne Hilfe gelöst hat.' }), alter]);
  const weg = api.settings.lernweg || {}, geuebte = Object.keys(KOENNEN).filter(k => weg[k]), zeilen = geuebte.map(k => { const s = weg[k], h = HOECHSTE[k] ?? 4; return element('li', {}, [element('span', { text: KOENNEN[k] }), element('b', { text: '●'.repeat(s.stufe + 1) + '○'.repeat(h - s.stufe), 'aria-label': `Stufe ${s.stufe + 1} von ${h + 1}` }), element('small', { text: s.schwer ? 'übt gerade' : s.gut ? 'gelingt allein' : '' })]); });
  if (weg.robo) zeilen.unshift(element('li', {}, [element('span', { text: 'Programmieren mit Robo' }), element('b', { text: `${weg.robo.weiter} von 30` }), element('small', { text: weg.robo.uebt ? 'übt gerade' : '' })]));
  if (weg.wege) zeilen.unshift(element('li', {}, [element('span', { text: 'Wege bauen' }), element('b', { text: `${weg.wege.weiter - (weg.wege.ab || 0)} von 25` }), element('small')]));
  section('Lernstand', [element('p', { text: zeilen.length ? 'So weit ist Ihr Kind. Weiter geht es erst nach mehreren Aufgaben ohne Hilfe; bis dahin kommen neue Aufgaben derselben Stufe.' : 'Sobald Ihr Kind geübt hat, sehen Sie hier seinen Stand.' }), element('ul', { class: 'lernstand' }, zeilen)]);
  const FL = felder(api.settings.nutzung, api.heute()), SATZ = { interesse: 'Interessiert sich dafür: kommt seit Wochen von selbst zurück.', gern: 'Probiert das gerade gern aus.', kennt: 'Kennt es schon.', neu: 'Noch nicht entdeckt.' }, gespielt = FL.filter(f => f.tage);
  section('Interessen', [element('p', { text: gespielt.length ? 'Beobachtet auf diesem Gerät, aus Spielzeit und Rückkehr an anderen Tagen. Das ist kein Begabungstest. Interessen wechseln in diesem Alter oft; bleibt eines über Wochen, lohnt es sich, es zu nähren.' : 'Nach einigen Spieltagen steht hier, was Ihr Kind gern macht, mit Ideen für zu Hause.' }), element('ul', { class: 'lernstand' }, FL.filter(f => f.tage || gespielt.length).map(f => element('li', {}, [element('span', { text: f.name }), element('b', { text: f.tage ? `${f.tage} ${f.tage === 1 ? 'Tag' : 'Tage'}` : '' }), element('small', { text: `${SATZ[f.zustand]}${['interesse', 'gern'].includes(f.zustand) ? ` Für zu Hause: ${FELDER[f.id][2]}` : ''}` })])))]);
  section('Gemeinsam spielen', [element('ul', {}, [['Malen und Ausmalen', 'Was ist auf deinem Bild gerade los?'], ['Foto', 'Geht zusammen auf Fotojagd: Findest du etwas Rundes?'], ['Backstube', 'Welche Zutaten habt ihr daheim? Backt einmal wirklich.'], ['Zahnarzt und Tierarzt', 'Spielt den nächsten Besuch mit einem Kuscheltier nach.'], ['Feuerwehr', 'Wo ist euer Treffpunkt, wenn es brennt?'], ['Gefühle', 'Wann warst du heute fröhlich, wann wütend?'], ['Buchstaben', 'Sprecht den Laut, nicht den Namen: „fff“ wie Fisch, nicht „Eff“.'], ['Turnen und Tanzen', 'Tablet weglegen, Platz machen, mitmachen.'], ['Computer und Roboter', 'Spielt Roboter ohne Tablet: Ein Kind gibt Befehle, der Erwachsene macht genau das. Tippen und Maus üben sich am besten an einem echten Computer.'], ['Forschen', 'Fragt vorher: Was glaubst du, passiert? Stimmt es nicht, umso besser: Dann habt ihr etwas herausgefunden.'], ['Wege und Bauen', 'Baut den Weg am Boden mit Klötzen nach.']].map(([a, b]) => element('li', { text: `${a}: ${b}` })))]);
  section('Stimme und Hilfe', [toggle('Sprachausgabe', 'stimme'), toggle('Töne', 'ton'), toggle('Flächenhilfe: ein Tipp füllt die ganze Fläche', 'tipphilfe'), toggle('Malhelfer (Zauberhut, Eimer, Lampe, Farbklecks)', 'helfer')]);
  section('Mikrofon', [toggle('Mikrofon beim Singen', 'mikrofon'), element('p', { text: 'Beim Singen fragt das Gerät einmal nach der Erlaubnis. Zugehört wird nur, solange das Singspiel offen ist und dein Kind auf das Mikrofon getippt hat. Aufnahmen werden nicht gespeichert und nicht verschickt; beim Verlassen des Liedes sind sie weg.' })]);
  section('Foto', [toggle('Fotos im Kinderbereich', 'kamera'), element('p', { text: 'Dein Kind darf beliebig viele Fotos in Malbilder verwandeln. Beim Malen wird nur das grobe Zahlenbild gespeichert. Für ein Foto-Puzzle bleibt der verkleinerte Bildausschnitt auf diesem Gerät, darauf sind Personen erkennbar; löschen könnt ihr ihn hier unten. Mehrere Fotos auf einmal gehen auch.' })]);

  const backupButtons = element('div', { class: 'aktionsreihe' });
  backupButtons.append(button('Sicherung herunterladen', async () => { try { const data = await api.exportSicherung(); speicherJson(data); status.textContent = 'Sicherungsdatei wurde erstellt.'; } catch (error) { console.error('Sicherung konnte nicht erstellt werden.', error); status.textContent = 'Sicherung konnte nicht erstellt werden.'; } }, { class: 'mini-knopf' }));
  const file = element('input', { type: 'file', accept: 'application/json,.json', class: 'eingabe', 'aria-label': 'Sicherungsdatei auswählen' });
  const importButton = button('Sicherung einspielen', () => {
    if (!file.files?.[0]) { status.textContent = 'Wähle zuerst eine JSON-Sicherungsdatei aus.'; return; }
    const datei = file.files[0]; confirmOnPage(importFeld, 'Die Sicherung ersetzt Bilder, Lernstand, Sterne und Kinderprofile auf diesem Gerät. Einspielen?', async () => {
    try { const d = await api.importSicherung(JSON.parse(await datei.text())); aborter.abort(); await start(wurzel, api); wurzel.querySelector('.meldung').textContent = d.stand ? 'Sicherung eingespielt, mit Lernstand, Sternen und Profilen.' : 'Bilder eingespielt. Diese ältere Datei enthält keinen Lernstand, der bisherige bleibt.'; }
    catch (error) { console.error('Sicherung konnte nicht eingespielt werden.', error); status.textContent = `Sicherung abgelehnt: ${error.message}`; } }, 'Ja, einspielen', 'Nein, abbrechen');
  }, { class: 'mini-knopf' });
  backupButtons.append(element('label', { class: 'feldkarte' }, [element('span', { text: 'Sicherungsdatei wählen' }), file]), importButton);
  const importFeld = section('Sichern und Einspielen', [element('p', { text: 'Die Datei enthält fertige Bilder, Foto-Vorlagen, Foto-Puzzles, Bauwerke und Frisuren, dazu für jedes Kind Rufname, Lernstand, Interessen, Sterne und Schätze. Lege sie nur dort ab, wo du sie wiederfindest.' }), backupButtons]);

  const pictureSection = section('Bilder auf diesem Gerät', [element('p', { text: 'Ein Bild oder alles kann hier mit einer Bestätigung gelöscht werden.' })]);
  const pictureList = element('div', { class: 'karten' }); pictureSection.append(pictureList);
  const pictures = await api.bilder(Infinity, 256).catch(error => { console.error('Bilderliste konnte nicht geladen werden.', error); status.textContent = 'Bilder konnten nicht geladen werden.'; return []; });
  if (!pictures.length) pictureList.append(element('p', { text: 'Noch keine fertigen Bilder.' }));
  for (const picture of pictures) {
    const card = element('article', { class: 'motivkarte' }); card.append(picture.canvas, element('span', { text: picture.name }));
    card.append(button('Als Bild sichern', () => bildSichern(picture), { class: 'mini-knopf', icon: 'drucken' }));
    card.append(button('Bild löschen', () => confirmOnPage(card, `Das Bild „${picture.name}“ löschen?`, async () => { await api.entferneBild(picture.id); card.remove(); status.textContent = 'Bild gelöscht.'; }), { class: 'mini-knopf', icon: 'loeschen' })); pictureList.append(card);
  }
  section('Alle Bilder löschen', [button('Alles löschen', event => { const kasten = event.currentTarget.parentElement; confirmOnPage(kasten, 'Alle Bilder, Foto-Vorlagen, Fortschritte, Tierchen und Frisuren auf diesem Gerät löschen? Auch Lernstand, Sterne, Schätze und alle Kinderprofile gehen verloren.', () => confirmOnPage(kasten, 'Ganz sicher? Das lässt sich nicht rückgängig machen. Oben unter „Sicherung herunterladen“ könnt ihr vorher alles aufheben.', async () => { await api.allesLoeschen(); status.textContent = 'Alles auf diesem Gerät wurde gelöscht.'; pictureList.replaceChildren(element('p', { text: 'Noch keine fertigen Bilder.' })); fotoListe.replaceChildren(); puzzleListe.replaceChildren(); }, 'Ja, wirklich alles löschen', 'Nein, alles behalten', true), 'Weiter', 'Nein, behalten'); }, { class: 'knopf', icon: 'loeschen' })]);

  const fotoListe = element('div', { class: 'karten' }), fotos = await api.vorlagen().catch(error => { console.error('Foto-Vorlagen konnten nicht geladen werden.', error); return []; });
  section('Foto-Vorlagen', [element('p', { text: fotos.length ? 'Diese Zahlenbilder sind aus euren Fotos entstanden.' : 'Noch keine Fotos verwandelt.' }), fotoListe]);
  for (const m of fotos) { const card = element('article', { class: 'motivkarte' }); card.append(motivBild(m, 200), button('Drucken', () => printMotif(m), { class: 'mini-knopf', icon: 'drucken' }), button('Löschen', () => confirmOnPage(card, 'Diese Foto-Vorlage löschen?', async () => { await api.entferneVorlage(m.id); card.remove(); status.textContent = 'Foto-Vorlage gelöscht.'; }), { class: 'mini-knopf', icon: 'loeschen' })); fotoListe.append(card); }
  const puzzleListe = element('div', { class: 'karten' }), puzzles = (await api.werke('pfoto-').catch(error => { console.error('Foto-Puzzles konnten nicht geladen werden.', error); return []; })).sort((a, b) => b.zeit - a.zeit);
  section('Foto-Puzzles', [element('p', { text: puzzles.length ? 'Diese verkleinerten Fotos liegen auf diesem Gerät.' : 'Noch keine Foto-Puzzles.' }), puzzleListe]);
  for (const w of puzzles) { const card = element('article', { class: 'motivkarte' }); card.append(element('img', { src: w.klein || w.daten, alt: 'Puzzlefoto', width: '200' }), button('Löschen', () => confirmOnPage(card, 'Dieses Foto-Puzzle löschen?', async () => { await api.entferneWerk(w.id); await api.entferneWerk(`ps-${w.id}`); card.remove(); status.textContent = 'Foto-Puzzle gelöscht.'; }), { class: 'mini-knopf', icon: 'loeschen' })); puzzleListe.append(card); }

  const printSection = section('Vorlage auf Papier', [element('p', { text: 'Wähle eine Vorlage. Sie wird mit Zahlen und Farblegende gedruckt.' })]);
  for (const motiv of api.motive) printSection.append(button(`Vorlage: ${motiv.name}`, () => printMotif(motiv), { class: 'mini-knopf', icon: 'drucken' }));
  const wahl = element('select', { class: 'eingabe', 'aria-label': 'Vorlage aus der Sammlung' }), sammlung = new Map();
  for (const [id, name] of THEMEN) { const gruppe = element('optgroup', { label: name }); for (const m of themenbilder(id, 1)) { sammlung.set(m.id, m); gruppe.append(element('option', { value: m.id, text: m.name })); } wahl.append(gruppe); }
  printSection.append(wahl, button('Aus der Sammlung drucken', () => printMotif(sammlung.get(wahl.value)), { class: 'mini-knopf', icon: 'drucken' }));
  section('Datenschutz', [element('p', { text: 'Die Bilder, Fotos und Einstellungen bleiben in diesem Browser auf diesem Gerät. Es gibt kein Konto, keine Werbung, keine Käufe und keine Verbindungen zu anderen Seiten. Ein Foto wird nur auf dem Gerät in ein Zahlenbild oder Puzzle umgewandelt; die Originaldatei wird nicht abgelegt.' }), element('p', { text: 'Die Malmotive der Sammlung beruhen auf Fluent Emoji, Copyright Microsoft Corporation, MIT-Lizenz. Der volle Text liegt in der Datei LIZENZEN.txt.' })]);
  section('Zum Home-Bildschirm', [element('ol', {}, [element('li', { text: 'Öffne diese Spielwiese in Safari.' }), element('li', { text: 'Tippe auf das Teilen-Symbol.' }), element('li', { text: 'Wähle „Zum Home-Bildschirm“.' })])]);

  /** Am iPad über das Teilen-Blatt („Bild sichern“), sonst als Datei. */
  async function bildSichern(picture) {
    try {
      const daten = await (await fetch(picture.data)).blob(), datei = new File([daten], `${picture.name.replace(/[^\p{L}\p{N} -]/gu, '') || 'Bild'}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [datei] })) await navigator.share({ files: [datei] }); else { const url = URL.createObjectURL(datei), link = element('a', { href: url, download: datei.name }); link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); } status.textContent = 'Bild gesichert.';
    } catch (error) { if (error.name !== 'AbortError') { console.error('Bild konnte nicht gesichert werden.', error); status.textContent = 'Bild konnte nicht gesichert werden.'; } }
  }
  function confirmOnPage(parent, question, action, ja = 'Ja, löschen', nein = 'Nein, behalten', neinZuerst = false) {
    parent.querySelector(':scope > [role=alertdialog]')?.remove();
    const confirm = element('div', { class: 'hinweisbox', role: 'alertdialog', 'aria-modal': 'true' }, [element('p', { text: question })]);
    const K = [button(ja, async () => { try { await action(); } catch (error) { console.error('Löschen ist fehlgeschlagen.', error); status.textContent = `Löschen fehlgeschlagen: ${error.message}`; } confirm.remove(); }, { class: 'mini-knopf' }), button(nein, () => confirm.remove(), { class: 'mini-knopf' })]; confirm.append(...(neinZuerst ? K.reverse() : K));
    parent.append(confirm); confirm.querySelector('button')?.focus();
  }
  function printMotif(motiv) {
    printSheet.replaceChildren(element('h1', { text: motiv.name }));
    const canvas = element('canvas', { width: '512', height: '512', 'aria-label': `Druckvorlage ${motiv.name}` });
    const c = canvas.getContext('2d'), n = motiv.rows.length, cell = 512 / n;
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#777'; c.lineWidth = Math.max(.6, 2 / n); c.font = `700 ${Math.max(8, 24 - n / 2)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#222'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const value = motiv.rows[y][x] === '.' ? '.' : String(parseInt(motiv.rows[y][x], 36)); c.strokeRect(x * cell, y * cell, cell, cell); if (value !== '.') c.fillText(value, (x + .5) * cell, (y + .5) * cell); }
    const legend = element('ol'); motiv.pal.forEach((paint, i) => legend.append(element('li', { text: paint.name }))); printSheet.append(canvas, legend);
    setTimeout(() => window.print(), 80);
  }

  return () => aborter.abort();
}
