# Movie Chase web app

Run `make site-serve` and open [localhost:8000](http://localhost:8000/). It builds the site and serves it on loopback. It requires Python 3 and uses plain HTML, CSS, and JavaScript.

`make site-build` reads [the locally generated trailer snapshot](generated/trailers.json) and renders the ranked movie list, release dates, descriptions, artwork URLs, and trailer links. It copies the JSON byte-for-byte to `build/site/trailers.json` and creates one calendar file per dated movie. Run the build again after a feed refresh. The page displays the date of the input snapshot.

## Testing the site

- Browse and scroll, open a movie for its description and trailer, or expand the search field and type part of a title.
- Tap the thumb three times to see **1 → 2 → 0**. Reload after choosing a rating to check that the value persists.
- Tap a calendar button and choose a destination. With Apple Calendar, the browser opens or downloads an `.ics` file. Google opens a prefilled event in a new tab. Outlook and other calendars get an `.ics` file to import. Follow the receiving calendar’s save or import steps.
- Tap a different movie’s calendar button to use the saved choice directly. Use Calendar settings beside Search to change it. The calendar event includes the movie title, all-day release date, and **Created by** with the homepage. Files request a release-day alert at 9:00 a.m. where supported. Google uses the calendar’s alert settings.

Ratings and the calendar choice use browser local storage. Localhost, a LAN address, and the eventual HTTPS deployment each have their own browser storage. For an optional phone browser check on a trusted local network, run `make site-serve BIND=0.0.0.0 SITE_URL=http://YOUR_MAC_LAN_IP:8000/` and open that URL on the phone.

## Static output

`build/site/` is the self-contained static site output. Artwork and trailers reference the public URLs in the feed. The output includes relative asset and calendar paths and a `.nojekyll` marker for eventual GitHub Pages use.

The public homepage is [Movie Chase](https://chase-seibert.github.io/movie-chase-site/). Build with `make site-build SITE_URL=https://chase-seibert.github.io/movie-chase-site/` so calendar events point back to it.

GitHub Pages serves the generated site from the `main` branch of [movie-chase-site](https://github.com/chase-seibert/movie-chase-site). The app source lives in the private `movie-chase` repository. Publish the generated HTML, CSS, JavaScript, Credits logo, calendar files, and `.nojekyll` from `build/site/`.
