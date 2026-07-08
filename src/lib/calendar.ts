import { DAY1_SCHEDULE } from '../data/planData';

export async function syncScheduleToCalendar(accessToken: string): Promise<string> {
  // First, check if a "Career Pivot Study Plan" calendar exists
  let calendarId = 'primary';
  
  // You might optionally create a secondary calendar, but 'primary' is easier for the user to see immediately.
  
  // Calculate today's date, starting at 9 AM
  const today = new Date();
  today.setHours(9, 0, 0, 0);

  let eventsCreated = 0;

  for (const slot of DAY1_SCHEDULE) {
    // Parse time like "09:00 - 09:30"
    const [startStr, endStr] = slot.time.split(' - ');
    const [startH, startM] = startStr.split(':').map(Number);
    const [endH, endM] = endStr.split(':').map(Number);

    const startTime = new Date(today);
    startTime.setHours(startH, startM, 0, 0);

    const endTime = new Date(today);
    endTime.setHours(endH, endM, 0, 0);

    const event = {
      summary: `[Study] ${slot.focus}`,
      description: `Task: ${slot.task}\nRequired Proof: ${slot.proof}`,
      start: {
        dateTime: startTime.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    };

    const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      throw new Error(`Failed to create calendar event: ${response.statusText}`);
    }
    
    eventsCreated++;
  }

  return `Successfully added ${eventsCreated} study blocks to your Google Calendar!`;
}
