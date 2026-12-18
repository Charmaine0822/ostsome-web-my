/**
 * OSTSOME — "Show us your setup" photos
 * Paste this whole file into Extensions > Apps Script of a NEW Google Sheet.
 *
 * 1. Change SECRET below to any long random text (the same text goes into
 *    Netlify as SETUP_SHEET_SECRET).
 * 2. Run "setup" once (Run button). Approve the permissions it asks for.
 * 3. Deploy > New deployment > Web app
 *      Execute as: Me
 *      Who has access: Anyone
 *    Copy the Web app URL into Netlify as SETUP_SHEET_URL.
 *
 * To approve a photo: change its Status to "Approved". Only Approved rows
 * show on the website (newest 4). "Pending" and "Rejected" never show.
 */

const SECRET = 'CHANGE-ME-to-a-long-random-text';
const SHEET_NAME = 'Setup Photos';
const FOLDER_NAME = 'OSTSOME Setup Photos';
const HEADERS = ['Submitted', 'Name', 'Email', 'Comment', 'Photo', 'File ID', 'Status'];
const STATUSES = ['Pending', 'Approved', 'Rejected'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sh.setFrozenRows(1);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  sh.getRange(2, 7, 1000, 1).setDataValidation(rule);
  sh.hideColumns(6); // File ID (used by the website, no need to see it)
  getFolder_();
}

function getFolder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  if (b.secret !== SECRET) return json_({ ok: false });

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sh) return json_({ ok: false });

  if (b.action === 'submit') {
    const blob = Utilities.newBlob(Utilities.base64Decode(b.photo.data), b.photo.mime,
      'setup-' + new Date().getTime() + (b.photo.mime === 'image/png' ? '.png' : '.jpg'));
    const file = getFolder_().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    sh.appendRow([new Date(), b.name, b.email, b.comment, file.getUrl(), file.getId(), 'Pending']);
    sh.getRange(sh.getLastRow(), 7).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
    return json_({ ok: true });
  }

  if (b.action === 'list') {
    const rows = sh.getDataRange().getValues().slice(1);
    const approved = rows
      .filter(r => String(r[6]).trim() === 'Approved' && r[5])
      .sort((a, c) => new Date(c[0]) - new Date(a[0]))
      .slice(0, 4)
      .map(r => ({
        name: String(r[1]),
        comment: String(r[3]),
        image: 'https://drive.google.com/thumbnail?id=' + r[5] + '&sz=w1000',
      }));
    return json_({ ok: true, photos: approved });
  }

  return json_({ ok: false });
}
