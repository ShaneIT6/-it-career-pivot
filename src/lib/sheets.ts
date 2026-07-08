import { ChecklistItem } from '../data/planData';

export async function exportToGoogleSheets(accessToken: string, checklist: ChecklistItem[]): Promise<string> {
  let targetSheetId = localStorage.getItem('shane_study_tracker_sheet_id');

  if (!targetSheetId) {
    // Create a new spreadsheet
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        properties: {
          title: "Shane's Study Tracker"
        }
      })
    });
    
    if (!createRes.ok) {
      const errorData = await createRes.json();
      throw new Error(`Failed to create spreadsheet: ${errorData.error?.message || 'Unknown error'}`);
    }
    
    const createData = await createRes.json();
    targetSheetId = createData.spreadsheetId;
    
    if (targetSheetId) {
      localStorage.setItem('shane_study_tracker_sheet_id', targetSheetId);
    } else {
      throw new Error("Spreadsheet created but ID was missing");
    }
  }

  // Determine the name of the first sheet to ensure we write to the correct place
  const getRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${targetSheetId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!getRes.ok) {
    // If we can't find it (maybe deleted by user), clear cache and throw
    if (getRes.status === 404) {
      localStorage.removeItem('shane_study_tracker_sheet_id');
      throw new Error("Saved spreadsheet was not found. Please try again to create a new one.");
    }
    const errorData = await getRes.json();
    throw new Error(`Failed to fetch spreadsheet details: ${errorData.error?.message}`);
  }

  const getSheetData = await getRes.json();
  const firstSheetTitle = getSheetData.sheets?.[0]?.properties?.title || 'Sheet1';

  // Update data
  const values = [
    ['Done', 'Priority', 'Goal', 'Task', 'Expected Output', 'Next Action Step', 'Day'],
    ...checklist.map(item => [
      item.status ? 'Yes' : 'No',
      item.priority || 'Medium',
      item.category,
      item.task,
      item.output,
      item.nextStep || '',
      item.day || ''
    ])
  ];

  const updateRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${targetSheetId}/values/${encodeURIComponent(firstSheetTitle)}!A1:G${values.length}?valueInputOption=USER_ENTERED`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      range: `${firstSheetTitle}!A1:G${values.length}`,
      majorDimension: "ROWS",
      values
    })
  });

  if (!updateRes.ok) {
    const errorData = await updateRes.json();
    throw new Error(`Failed to update spreadsheet: ${errorData.error?.message || 'Unknown error'}`);
  }

  return targetSheetId;
}
