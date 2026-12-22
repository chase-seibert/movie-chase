# Calendar handoffs

iCalendar (`.ics`) is the common exchange format. Apple Calendar on Mac, Google Calendar on desktop, and Outlook on the web document file imports. Google’s desktop instructions involve opening Settings and importing the file manually. The exchange format is shared, and each calendar controls how users open and save the event. [iCalendar standard](https://www.rfc-editor.org/rfc/rfc5545), [Apple Calendar import](https://support.apple.com/guide/calendar/icl1023/mac), [Google Calendar import](https://support.google.com/calendar/answer/37118), [Outlook import](https://support.microsoft.com/en-us/outlook/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web?kod=h60148d).

## Destinations shown in the storyboard

| Destination | Desktop web | iPhone app |
| --- | --- | --- |
| Apple Calendar / Device calendar | Hand off an `.ics` file. The browser can open or download it for import. | Open the native event editor with the release prefilled. The viewer can choose a calendar available on the device and save. |
| Google Calendar | Open a prefilled Google Calendar event from the movie’s calendar button. | Open the same prefilled Google Calendar link for viewers who prefer Google’s own interface. |
| Outlook or other calendar | Download an `.ics` file for import. | Share or download the same `.ics` file for import. |

Google documents the prefilled event link. Apple’s EventKit UI can present an event editor on iOS 17 and later without requesting calendar data access when the person saves the event. [Google’s prefilled event link](https://developers.google.com/workspace/calendar/api/concepts/inviting-attendees-to-events), [Apple’s EventKit guidance](https://developer.apple.com/documentation/technotes/tn3153-adopting-api-changes-for-eventkit-in-ios-macos-and-watchos).

Movie Chase asks for the preferred destination on first use and remembers the selection as soon as the viewer chooses. Saving the event is a separate action in the receiving calendar. The calendar settings control changes the destination for future taps without opening an event. The web choice is browser-local and the native app choice belongs to that app. The interactive storyboard uses browser storage for both previews and keeps the two choices independent.

## Event content

| Field | Example |
| --- | --- |
| Title | Afterlight in theaters |
| Date | March 19, 2027, all day |
| Notes | Created by https://moviechase.example/ |

The notes use the same Movie Chase homepage for every title. The storyboard uses a placeholder homepage and demonstrates the handoffs locally. Actual save, import, and alert behavior belongs to the receiving calendar.
