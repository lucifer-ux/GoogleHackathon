// Google Calendar v3 API Service
// Assumes OAuth 2.0 Access Token is available via the scoped Google Auth flow.

import { env } from '../config/env';

const CALENDAR_API_KEY = env.GOOGLE_CALENDAR_API_KEY || '';

export interface MeetingDetails {
  summary: string;
  description: string;
  startDateTime: string; // ISO String
  endDateTime: string;   // ISO String
  attendees: Array<{ email: string }>;
}

export const createCalendarMeeting = async (details: MeetingDetails, authAccessToken?: string): Promise<{ eventId?: string; success: boolean, htmlLink?: string }> => {
  if (!CALENDAR_API_KEY && !authAccessToken) {
    console.warn("Missing Google Calendar credentials. Mocking successful meeting creation.");
    return {
      success: true,
      eventId: "mock-event-1234",
      htmlLink: "https://calendar.google.com/calendar/r/eventedit"
    };
  }

  try {
    // Requires standard OAuth token from the User/Agent context
    if (!authAccessToken) {
        throw new Error("Creating a meeting strictly requires an OAuth access token, an API Key is insufficient for writing events to the logged in user's calendar.");
    }
    
    // We append the event to the primary calendar
    const url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
    
    const response = await fetch(url, {
      method: 'POST', // POST /calendar/v3/calendars/primary/events
      headers: {
        'Authorization': `Bearer ${authAccessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        summary: details.summary,
        description: details.description,
        start: {
          dateTime: details.startDateTime,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        end: {
          dateTime: details.endDateTime,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        attendees: details.attendees,
        conferenceData: {
          createRequest: {
              requestId: `loan-meet-${Date.now()}`,
              conferenceSolutionKey: {
                 type: "hangoutsMeet"
              }
          }
        }
       })
    });

    if (!response.ok) {
      const errorJson = await response.json();
      console.error("Calendar API Error payload:", errorJson);
      throw new Error(`Google Calendar API error: ${response.status}`);
    }

    const data = await response.json();
    return {
        success: true,
        eventId: data.id,
        htmlLink: data.htmlLink
    };

  } catch (error) {
    console.error("Failed to create Google Calendar Event:", error);
    return { success: false };
  }
};
