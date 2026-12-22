# Movie Chase — Market research

Research and product observations, December 2026.

## Target use case

Someone is sitting in a movie theater watching previews. They see a trailer for a movie they want to see and want to remember it before the next preview starts. They open Movie Chase on their phone, identify the movie from a short list of popular upcoming trailers, give it a thumbs-up, and optionally add a release-day reminder to their calendar.

The service should be free, accountless, ad-free, and exceptionally simple to use on a phone. Discovery and reminders are the primary actions.

## Closest competitors

### The Chant Movies

The Chant Movies is the closest existing website in terms of features. It offers a popularity-ranked list of upcoming movies, trailers, theatrical release dates, country filtering, a watchlist, and a calendar reminder button. Its privacy policy confirms that saved movies are stored in browser local storage and that an account is unnecessary. It also uses Google AdSense and includes a ticket giveaway.

The hands-on review of the competitor sites found advertising and competing content distracting, with the calendar action often difficult to find. The Chant is especially important to evaluate because it already solves the accountless watchlist and individual calendar reminder problems.

[Website](https://thechantnews.com/) · [About and features](https://thechantnews.com/about.html) · [Privacy policy](https://thechantnews.com/privacy.html)

### MovieCal

MovieCal focuses on adding the release dates of movies on a personal watchlist to a calendar. Its approach is broader, covering theatrical, streaming, and physical releases as well as local repertory screenings. It advertises a calendar subscription that stays up to date with the watchlist.

The public homepage collects email addresses for beta or launch access. The beta website reviewed by Chase requires an account. Its simpler presentation and emphasis on the calendar make it a close competitor and a useful product reference.

[Website](https://moviecal.app/) · [Beta website](https://beta.moviecal.app/)

## Other competitors

| Product | Relevant features | Observations | Sources |
| --- | --- | --- | --- |
| Movie Insider | Upcoming film dates, new trailers, and personalized movie email alerts | An established source for release and production news, with advertising and email-based alerts. | [Website](https://www.movieinsider.com/) · [About and alert policy](https://www.movieinsider.com/contact) |
| IMDb | Movie and TV discovery, watchlists, and theatrical release notifications | Watchlist reminders require an account. Push alerts are available in its mobile apps. The experience includes a much broader catalog of entertainment information. | [Website](https://www.imdb.com/) · [Watchlist FAQ](https://help.imdb.com/article/imdb/track-movies-tv/watchlist-faq/G9PA556494DM8YBA) |
| Bingebase | Theatrical and digital release calendars, personal watchlists, and digital release notifications | Free account for tracking and notifications. Optional paid plan includes calendar synchronization and an ad-free experience. | [Website](https://bingebase.com/) · [How it works](https://bingebase.com/how-it-works) |
| Letterboxd | Movie discovery, reviews, ratings, and watchlists | Chase already has an account but did not find an obvious coming-soon discovery experience when opening the phone app. Streaming availability alerts are available to paying members. | [Website](https://letterboxd.com/) · [Watchlist alert documentation](https://support.letterboxd.com/hc/en-us/articles/15178655699471-Can-I-get-notified-when-films-in-my-watchlist-are-ready-to-watch) |

## Product positioning

The hands-on review found that many movie sites mix release information with advertising, TV shows, ratings, reviews, rental and streaming links, and other entertainment content. The steps to create a release reminder can be hard to discover in those interfaces.

The opportunity for Movie Chase is a focused experience built around the short window between movie previews. The Chant Movies already offers many of the proposed features. MovieCal's calendar emphasis is close to our goal. Simplicity, speed, and immediate accessibility are therefore the proposed differentiators.

### Product priorities

- **Mobile first.** Optimize for opening the site and using it one-handed in a theater, including on a smaller phone screen.
- **Fast discovery.** Lead with roughly 20 of the most popular upcoming movies with trailers, so users can recognize a movie quickly from its poster and title. Keep release dates visible. Make search accessible for titles outside the list.
- **One-tap interest.** A thumbs-up saves the film immediately in browser local storage. Provide an easily accessible list of liked movies.
- **Prominent reminders.** Put the Remind Me action directly on each movie card. Let the user select their preferred calendar and save a prefilled release-day event.
- **Free, accountless, and ad-free.** Provide the entire core experience immediately on the first visit, with no registration or email collection and no advertising.
- **Fast, uncluttered pages.** Keep the initial experience focused on upcoming theatrical movies, trailers, likes, and release reminders. Load video players when requested by the user.

### What success looks like

A first-time visitor in a theater can open the mobile site, find a movie from the featured list, and save it with a single tap. They can start a calendar reminder from the same card and complete it within a few taps. Both actions are free. A returning visitor can do the same and see the movies they have already liked.

The [free web app plan](FREE_WEB_APP_PLAN.md) describes the technical implementation, reminder flow, and launch milestones.
