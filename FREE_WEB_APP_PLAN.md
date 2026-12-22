# Movie Chase — Free web app

## Product goal

Make it easy to remember a movie while watching its preview in a theater, save it to a personal list, and receive a reminder when it arrives in theaters.

The primary experience is a fast, simple mobile website. It is free, accountless, and ad-free. The site is static and user preferences live in the browser. Calendar reminders provide release-day notifications without a Movie Chase backend or database.

See [market research](MARKET_RESEARCH.md) for the competitive analysis and product positioning, and the [SEO plan](SEO_PLAN.md) for search keyword and page-level targets.

## User experience

### Discover movies

- Open directly to **Top 20 Upcoming Trailers**, ranked by movie popularity on TMDB and refreshed daily. Use this as a proxy for the trailers people are most likely to recognize. Actual previews vary by theater and screening.
- Make each movie's artwork, title, and release date easy to recognize at a glance. Use compact, touch-friendly cards with a prominent thumbs-up and **Remind Me** button.
- Provide a lightweight search and a view ordered by release date for titles beyond the featured list.
- Start with U.S. theatrical release dates. Distinguish limited and wide releases and identify titles with an unannounced release date.
- Give each movie a shareable detail page with its description and trailer. Start video playback only on request.
- Keep the interface fast on mobile connections and easy to operate one-handed in a theater. Keep advertising, account prompts, and unrelated content out of the experience.

### My Watchlist

- Tap the thumbs-up on a movie card to save it immediately. A second tap can remove it. Show its saved state on the same card.
- Open **My Watchlist** to see saved movies and their upcoming release dates, with recently released titles also accessible.
- Show the latest release information when the user returns. Highlight changes to a previously known release date.
- Store the watchlist in the browser using stable movie IDs, so saving a movie requires no sign-in or submission to a server.

The watchlist is specific to the browser and device. Clearing site data can clear the watchlist.

### Release reminders

1. The user taps **Remind Me** directly on a movie card.
2. Movie Chase offers Apple Calendar, Google Calendar, and Outlook or other calendar apps. The browser remembers the user's choice for next time, with an option to change it.
3. The preferred calendar opens a prefilled event for the movie's theatrical release day.
4. The user reviews the event and saves it. Their calendar handles the notification.

For example, the suggested event for a movie might be:

| Field | Value |
| --- | --- |
| Title | 🎬 Sonic the Hedgehog 4 — In Theaters |
| Date | The published release date |
| Time | 9:00 AM in the user's local time zone |
| Alert | At the time of the event, where supported |
| Details | Release type and a link to the movie on Movie Chase |

Use a free/busy status of free where supported, since this is a reminder about a release. Let the user adjust the time, alert, and destination calendar before saving. If a release date is TBA, the movie can still be saved to the watchlist and a calendar reminder can be created when the date becomes known.

#### Calendar support

| Calendar | Implementation | Expected handoff |
| --- | --- | --- |
| Apple Calendar | A hosted `.ics` file with the event and a `VALARM` alert | Safari opens an event preview for the user to add. Some browsers require opening a downloaded file. |
| Google Calendar | A Google Calendar URL with the event title, date, time, and description filled in | Google opens an event form. The user confirms the alert settings and taps Save. |
| Outlook and other calendars | An `.ics` file or a supported event-creation link | The user opens the event and adds it to their calendar. |

Users confirm the event in their own calendar. The website cannot reliably determine whether they completed the save, and calendar apps may handle imported alarms differently. Test the Apple Calendar flow on iPhone Safari and macOS, and the Google Calendar flow on mobile and desktop.

An individually added calendar event retains the original release date if the movie is delayed. Show the current date on the watchlist and offer an updated calendar event when the user returns. The user can remove or edit the prior event in their calendar.

## Technical approach

| Component | Approach |
| --- | --- |
| Hosting | GitHub Pages with HTTPS. Free hosting is available for public repositories. |
| Website | Responsive HTML, CSS, and JavaScript, with static movie detail pages and client-side watchlist interactions. |
| Movie data | A static catalog JSON file generated from TMDB. Include stable movie IDs, artwork, descriptions, trailer links, release dates, territory, release type, and the latest refresh timestamp. |
| Data refresh | A daily GitHub Actions workflow fetches and validates source data, generates the site and calendar files, and publishes to GitHub Pages. Include a manual refresh option. |
| Watchlist | `localStorage` for movie IDs, a small snapshot of saved movie details, and the preferred calendar. |
| Reminders | Calendar event links and static `.ics` files or browser-generated event data. |

The published site consists of static files. A build-time refresh job handles the changing movie catalog. Keep TMDB API credentials in GitHub Actions secrets and publish only the data needed by the website. Include TMDB attribution and follow its terms for noncommercial use of data and images.

The refresh job should retain the previous published catalog on failure, keep recently released movies accessible, and preserve movie identifiers across updates. If a saved title is absent from the latest feed, retain its locally saved details until updated information is available. A dated catalog and a manual refresh make feed outages or stale data visible and recoverable.

Use the existing [movie data-source research](MOVIE_DATA_SOURCES.md) for the TMDB release and trailer selection rules. The current project has a locally generated trailer feed, which can help seed the prototype. The published feed will need stable movie IDs and a reproducible daily refresh.

## Operating cost

The initial version can run with free GitHub Pages hosting, a daily workflow within GitHub Actions' free usage, and TMDB's noncommercial data access. Visitors use their existing calendar apps for reminders. The plan assumes a noncommercial, ad-free launch and a free `github.io` address. A custom domain and a commercial data license may involve expenses if the project changes direction.

## Future notification option

If calendar handoffs prove too cumbersome, add anonymous Web Push notifications. A user would tap **Enable Notifications**, grant permission, and receive a release-day notification even while the website is closed. On iPhone and iPad, this requires adding Movie Chase to the Home Screen.

Web Push would require a scheduled sender and persistent storage for device subscriptions and the movie IDs they follow. A managed notification service could provide those capabilities while the site stays static and users remain account-free. This can be considered after the free calendar-based version is validated.

## Implementation milestones

1. Create the static, mobile-first discovery experience, with the top 20 trailers, search, and movie detail pages using the existing data-source plan.
2. Implement the daily catalog refresh and static site publishing workflow.
3. Implement the local watchlist and test that saved movies persist across visits and catalog updates.
4. Add the calendar reminder workflow, remember the preferred calendar, and test event details and alerts on the major calendar platforms.
5. Verify the public site on phones and desktops, including trailer playback, missing release dates, changed release dates, and a failed data refresh. Confirm that a first-time mobile visitor can immediately find a featured movie, save it with one tap, and start adding a calendar event from its card.

## References

- [Movie Chase data sources](MOVIE_DATA_SOURCES.md)
- [GitHub Pages availability and setup](https://docs.github.com/en/pages/getting-started-with-github-pages)
- [TMDB licensing and attribution](https://developer.themoviedb.org/docs/faq)
- [iCalendar event and alarm standard](https://www.rfc-editor.org/rfc/rfc5545.html)
- [Google Calendar event links](https://developers.google.com/workspace/calendar/api/concepts/inviting-attendees-to-events)
- [Apple Calendar file import on Mac](https://support.apple.com/en-us/guide/calendar/icl1023/mac)
- [Calendar file handoff on iPhone](https://help.addevent.com/docs/add-to-calendar-on-iphone)
- [Web Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
- [Web Push on iPhone and iPad](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
