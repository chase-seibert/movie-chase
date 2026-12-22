# Movie Chase storyboards

Run `make storyboard` or open [the interactive storyboard](storyboard/index.html). Switch between **Desktop web** and **Mobile app**. The scenes show fictional movies and simulate calendar handoffs.

## Browse

The home screen opens directly to the ranked list in dark mode.

> **Movie Chase**  
> Watching previews at the theater? Set a reminder for the movies you want to see.

The list is headed **Popular trailers for upcoming theatrical releases**. It contains 20 upcoming titles ordered by online trailer popularity. Theater lineups vary by screening. Artwork, title, and release date help a viewer recognize a preview while scrolling.

| Desktop web | Mobile app |
| --- | --- |
| Two columns on wide screens. Each row includes a thumb with its current count and a labeled **Calendar** button. | One column. Each row includes a thumb with its current count and a calendar icon. Both actions stay on the row for quick taps. |

Tap the thumb to cycle **0 → 1 → 2 → 0**. Zero clears the rating, one means interested, and two means very interested. The count updates on the row, and the storyboard remembers it on this device. Opening a title shows its details with the same actions.

## Search

Select the magnifying glass in the upper right to expand and focus the search field. A partial title filters the visible list as you type. Results keep their original ranks, ratings, and calendar actions. Closing search clears the filter and brings back the full list.

## Set a release reminder

1. Tap the calendar action on a movie. The first tap asks which calendar to use.
2. Selecting an option opens the destination immediately. On later taps, Movie Chase goes straight to the remembered destination.
3. Save or import the all-day release event in the receiving calendar. It contains the movie title, release date, and a **Created by** link to the Movie Chase homepage.

The calendar settings control next to Search lets viewers change the remembered destination on either platform. The browser and native app each keep their own preference. Movies with an unannounced release date can still be rated and their calendar button is disabled.

The interactive storyboard represents the destination with a labeled handoff preview so reviewers can inspect the event. Its sample homepage link returns to Browse.

See [Calendar handoffs](storyboard/CALENDAR_HANDOFFS.md) for each destination’s behavior.
