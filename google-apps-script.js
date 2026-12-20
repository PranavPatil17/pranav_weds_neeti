/*
Deploy this file through Google Apps Script as a Web App:
1. Open https://script.google.com, create a new project, and paste this code.
2. Deploy > New deployment > Web app.
3. Execute as: Me. Who has access: Anyone.
4. Copy the Web App URL ending in /exec into config.js as rsvpEndpoint.
*/

const SPREADSHEET_ID = "1Ms4Gw1Vv25axZxvkQXlAOVtes1l1AiQfv5sUKuNNGdQ";
const SHEET_NAME = "Sheet1";

function doPost(event) {
  const response = {
    success: false,
    message: "Invalid RSVP",
  };

  try {
    const payload = JSON.parse(event.postData.contents);
    const name = String(payload.name || "").trim().toUpperCase().replace(/[^A-Z ]/g, "");
    const mobile = String(payload.mobile || "").replace(/[^0-9]/g, "").trim();
    const guestCount = Number(payload.guestCount);

    if (!/^[A-Z][A-Z ]*$/.test(name)) {
      response.message = "Name must contain only capital letters and spaces";
      return jsonResponse(response);
    }

    if (!/^[0-9]{10,15}$/.test(mobile) ||
        !Number.isSafeInteger(guestCount) || guestCount < 1) {
      response.message = "Invalid mobile number or guest count";
      return jsonResponse(response);
    }

    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.getSheets()[0];
    const headers = ["Mobile", "Name", "Number of Guests", "Updated At"];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
    } else {
      const lastColumn = sheet.getLastColumn();
      const existingHeaders = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
      if (existingHeaders[0] === "Mobile") {
        if (existingHeaders[2] === "Attendance (Boolean)") {
          sheet.deleteColumn(3);
        }

        const updatedHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        if (updatedHeaders[2] === "Updated At") {
          sheet.insertColumnBefore(3);
        }
      } else if (existingHeaders[0] !== "Mobile") {
        sheet.insertRowBefore(1);
      }
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }

    const allRows = sheet.getDataRange().getValues();
    const matchingRows = [];

    for (let index = 1; index < allRows.length; index++) {
      const rowMobile = String(allRows[index][0] || "").replace(/[^0-9]/g, "").trim();
      if (rowMobile === mobile) matchingRows.push(index + 1);
    }

    const timestamp = new Date();
    const row = [mobile, name, guestCount, timestamp];

    if (matchingRows.length > 0) {
      matchingRows.sort((a, b) => b - a);
      let latestRow = matchingRows[0];

      for (const duplicateRow of matchingRows.slice(1)) {
        sheet.deleteRow(duplicateRow);
        latestRow--;
      }

      sheet.getRange(latestRow, 1, 1, headers.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }

    response.success = true;
    response.message = "RSVP saved";
  } catch (error) {
    response.message = error instanceof Error ? error.message : String(error);
  }

  return jsonResponse(response);
}

function doGet() {
  return jsonResponse({ success: true, message: "RSVP endpoint is running" });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
