/**
 * Jukebox bimbi – ponte con Google Drive.
 *
 * 1. Incolla qui sotto l'ID della cartella "Jukebox" (la parte finale del link:
 *    https://drive.google.com/drive/folders/QUESTO_È_L_ID).
 * 2. Esegui il deployment → Nuovo deployment → tipo "App web"
 *    - Esegui come: Me
 *    - Chi ha accesso: Chiunque
 * 3. Copia l'URL dell'app web e incollalo nel jukebox (Area genitori → Google Drive).
 *
 * Lo script legge solo la cartella indicata e le sue sottocartelle (una per raccolta).
 * La cartella NON serve condividerla: lo script la legge con il tuo account.
 */
const FOLDER_ID = 'INCOLLA_QUI_ID_CARTELLA';

function doGet(e) {
  let out;
  try {
    const root = DriveApp.getFolderById(FOLDER_ID);
    const id = e && e.parameter && e.parameter.file;
    if (id) {
      const f = DriveApp.getFileById(id);
      if (!inside_(f, root)) throw new Error('file non consentito');
      out = { name: f.getName(), mime: f.getMimeType(), data: Utilities.base64Encode(f.getBlob().getBytes()) };
    } else {
      let files = list_(root, '');
      const sub = root.getFolders();
      while (sub.hasNext()) { const d = sub.next(); files = files.concat(list_(d, d.getName())); }
      out = { files: files };
    }
  } catch (err) {
    out = { error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function list_(folder, col) {
  const r = [], it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next(), mime = f.getMimeType();
    if (mime.indexOf('application/vnd.google-apps') === 0) continue; // documenti Google, scorciatoie
    r.push({ id: f.getId(), name: f.getName(), mime: mime, size: f.getSize(), updated: f.getLastUpdated().getTime(), col: col });
  }
  return r;
}

// Il file deve stare nella cartella Jukebox o in una sua sottocartella diretta.
function inside_(f, root) {
  const rid = root.getId(), p = f.getParents();
  while (p.hasNext()) {
    const d = p.next();
    if (d.getId() === rid) return true;
    const pp = d.getParents();
    while (pp.hasNext()) if (pp.next().getId() === rid) return true;
  }
  return false;
}
