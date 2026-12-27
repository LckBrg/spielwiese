import { pruefeSicherung } from './kern.js';

const DB_NAME = 'kidsapp-offline';
const STORES = ['bilder', 'fortschritt', 'einstellungen', 'frisuren', 'vorlagen', 'werke'];
let dbPromise;

function db() {
  if (!('indexedDB' in globalThis)) return Promise.reject(new Error('Dieser Browser bietet keinen lokalen Speicher.'));
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 3);
    request.onupgradeneeded = () => { const database = request.result; for (const name of STORES) if (!database.objectStoreNames.contains(name)) database.createObjectStore(name, { keyPath: 'id' }); };
    request.onsuccess = () => { const database = request.result; database.onversionchange = () => { database.close(); dbPromise = undefined; }; resolve(database); };
    request.onerror = () => reject(request.error || new Error('Der lokale Speicher konnte nicht geöffnet werden.'));
    request.onblocked = () => reject(new Error('Der lokale Speicher ist noch in einem anderen Fenster geöffnet.'));
  });
  return dbPromise;
}

async function transaction(store, mode, action) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const names = Array.isArray(store) ? store : [store], tx = database.transaction(names, mode);
    const objectStore = Array.isArray(store) ? Object.fromEntries(names.map(name => [name, tx.objectStore(name)])) : tx.objectStore(store);
    let result;
    try { result = action(objectStore); } catch (error) { try { tx.abort(); } catch { /* Transaktion ist bereits beendet. */ } reject(error); return; }
    tx.oncomplete = () => resolve(result?.result);
    tx.onerror = () => reject(speicherFehler(tx.error));
    tx.onabort = () => reject(speicherFehler(tx.error, 'Der Speichervorgang wurde abgebrochen.'));
  });
}

function speicherFehler(error, ersatz = 'Der Speichervorgang ist fehlgeschlagen.') {
  if (error?.name === 'QuotaExceededError' || error?.code === 22 || /quota|storage full/i.test(error?.message || '')) {
    const voll = new Error('Der Gerätespeicher ist voll. Lösche alte Bilder oder mache Platz frei.'); voll.name = 'QuotaExceededError'; voll.cause = error; return voll;
  }
  return error || new Error(ersatz);
}

const requestValue = request => request;
export const speichern = {
  async persistieren() { try { return await navigator.storage?.persist?.() ?? false; } catch (error) { console.warn('Dauerhafter Speicher wurde abgelehnt.', error); return false; } },
  async alle(store, anfang = '') { const result = await transaction(store, 'readonly', os => requestValue(os.getAll(anfang ? IDBKeyRange.bound(anfang, `${anfang}\uffff`) : undefined))); return result || []; },
  async schluessel(store) { return (await transaction(store, 'readonly', os => requestValue(os.getAllKeys()))) || []; },
  async holen(store, id) { return transaction(store, 'readonly', os => requestValue(os.get(id))); },
  async setzen(store, value) { return transaction(store, 'readwrite', os => requestValue(os.put(value))); },
  async entfernen(store, id) { return transaction(store, 'readwrite', os => requestValue(os.delete(id))); },
  async leeren(store) { return transaction(store, 'readwrite', os => requestValue(os.clear())); },
  async exportieren(stand) {
    const daten = { version: 1, bilder: await this.alle('bilder'), fortschritt: await this.alle('fortschritt'), frisuren: await this.alle('frisuren'), vorlagen: await this.alle('vorlagen'), werke: await this.alle('werke'), stand };
    return pruefeSicherung(daten);
  },
  /** Bilder und Einstellungen in einem Zug: Geht etwas schief, bleibt alles beim Alten. */
  async importieren(daten, einstellungen = null) {
    const names = ['bilder', 'fortschritt', 'frisuren', 'vorlagen', 'werke'];
    await transaction([...names, 'einstellungen'], 'readwrite', stores => { if (einstellungen) stores.einstellungen.put(einstellungen); for (const name of names) { stores[name].clear(); for (const item of daten[name]) stores[name].put(item); } });
    return daten;
  },
  async allesLoeschen() { for (const name of STORES) await this.leeren(name); },
};

export function speicherJson(daten, name = 'kidsapp-sicherung.json') {
  const blob = new Blob([JSON.stringify(pruefeSicherung(daten), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
