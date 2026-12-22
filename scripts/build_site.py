#!/usr/bin/env python3
"""Render Movie Chase from the locally generated trailer snapshot."""

import argparse
from datetime import date, datetime, timedelta, timezone
from html import escape
import json
from pathlib import Path
import re
import shutil
import unicodedata
from urllib.parse import urlencode, urlsplit, urlunsplit


SOURCE = Path(__file__).resolve().parents[1] / "site"
DAY = timedelta(days=1)


def date_value(value):
    parsed = date.fromisoformat(value)
    if parsed.isoformat() != value:
        raise ValueError(f"Expected an ISO date, got {value!r}")
    return parsed


def web_url(value, *, allow_http=False):
    url = urlsplit(value)
    schemes = ("https", "http") if allow_http else ("https",)
    if url.scheme not in schemes or not url.hostname or url.username or url.password:
        raise ValueError(f"Expected a web URL, got {value!r}")
    if any(character.isspace() for character in value):
        raise ValueError(f"Unexpected whitespace in URL {value!r}")
    return value


def homepage_url(value):
    url = urlsplit(web_url(value, allow_http=True))
    if url.query or url.fragment:
        raise ValueError("The site URL must be the homepage without a query or fragment.")
    return urlunsplit(url._replace(path=url.path.rstrip("/") + "/"))


def movie_key(movie):
    # The current feed has unique titles but no durable IDs. Prefer an ID when supplied.
    source_id = movie.get("id")
    text = f"id-{source_id}" if source_id is not None else movie["title"]
    normalized = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-")


def validate(snapshot):
    date_value(snapshot["as_of"])
    web_url(snapshot["ranking_source_url"])
    movies = snapshot["trailers"]
    if not isinstance(movies, list) or not movies:
        raise ValueError("The trailer feed must have at least one movie.")

    keys = set()
    last_rank = 0
    for movie in movies:
        for field in ("title", "description"):
            if not isinstance(movie[field], str) or not movie[field].strip():
                raise ValueError(f"Missing movie {field}.")
        rank = movie["rank"]
        if type(rank) is not int or rank <= last_rank:
            raise ValueError("Movie ranks must be positive and strictly increasing.")
        last_rank = rank
        key = movie_key(movie)
        if not key or key in keys:
            raise ValueError(f"Missing or duplicate movie identifier for {movie['title']!r}")
        keys.add(key)
        if movie.get("release_date") is not None:
            date_value(movie["release_date"])
        if movie.get("artwork_url"):
            web_url(movie["artwork_url"])
        web_url(movie["trailer_url"])
    return movies


def icon(name):
    return f'<svg aria-hidden="true"><use href="#{name}"/></svg>'


def date_label(day):
    if day is None:
        return "Release date TBA"
    return f'{day.strftime("%b")} {day.day}, {day.year}'


def event_title(movie):
    return f"{movie['title']} in theaters"


def all_day(day):
    return day.isoformat().replace("-", "")


def google_calendar_url(movie, day, homepage):
    params = {
        "action": "TEMPLATE",
        "text": event_title(movie),
        "dates": f"{all_day(day)}/{all_day(day + DAY)}",
        "details": f"Created by {homepage}",
    }
    return f"https://calendar.google.com/calendar/r/eventedit?{urlencode(params)}"


def ical_text(value):
    return (
        value.replace("\\", "\\\\")
        .replace("\r\n", "\n")
        .replace("\r", "\n")
        .replace("\n", "\\n")
        .replace(";", "\\;")
        .replace(",", "\\,")
    )


def fold_line(line):
    # A continuation starts with one space. Keep UTF-8 characters intact.
    segments = []
    segment = bytearray()
    for character in line:
        encoded = character.encode("utf-8")
        if len(segment) + len(encoded) > 75:
            segments.append(bytes(segment))
            segment = bytearray(b" ")
        segment.extend(encoded)
    segments.append(bytes(segment))
    return b"\r\n".join(segments)


def calendar_file(movie, key, day, homepage, timestamp):
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Movie Chase//Movie Release Reminder//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        f"UID:{key}@movie-chase",
        f"DTSTAMP:{timestamp}",
        f"DTSTART;VALUE=DATE:{all_day(day)}",
        f"DTEND;VALUE=DATE:{all_day(day + DAY)}",
        f"SUMMARY:{ical_text(event_title(movie))}",
        f"DESCRIPTION:{ical_text(f'Created by {homepage}')}",
        f"URL:{homepage}",
        "TRANSP:TRANSPARENT",
        "BEGIN:VALARM",
        "TRIGGER:PT9H",
        "ACTION:DISPLAY",
        f"DESCRIPTION:{ical_text(event_title(movie))}",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return b"\r\n".join(fold_line(line) for line in lines) + b"\r\n"


def poster_thumbnail(artwork):
    url = urlsplit(artwork)
    if url.hostname == "image.tmdb.org" and url.path.startswith("/t/p/w500/"):
        return urlunsplit(url._replace(path=url.path.replace("/t/p/w500/", "/t/p/w154/", 1)))
    return artwork


def movie_card(movie, key, day, homepage, *, eager):
    title = escape(movie["title"])
    calendar_url = escape(google_calendar_url(movie, day, homepage)) if day else ""
    calendar_file_url = f"calendar/{key}.ics" if day else ""
    artwork = movie.get("artwork_url")
    loading = "eager" if eager else "lazy"
    image = (
        f'<img src="{escape(poster_thumbnail(artwork))}" alt="" loading="{loading}" decoding="async">'
        if artwork else ""
    )
    calendar_label = f"Add {title} to calendar" if day else f"Calendar unavailable for {title}. Release date TBA."
    disabled = "" if day else " disabled"
    return f"""
        <li class="movie" id="{key}" data-title="{title}" data-description="{escape(movie['description'])}"
            data-trailer="{escape(movie['trailer_url'])}" data-date="{date_label(day)}"
            data-google="{calendar_url}" data-ics="{calendar_file_url}">
          <button class="movie-info" type="button" data-action="detail" aria-haspopup="dialog">
            <span class="poster" aria-hidden="true">{icon('film')}{image}<span class="rank">{movie['rank']}</span></span>
            <span><strong>{title}</strong><span class="release-date">{date_label(day)}</span></span>
          </button>
          <div class="movie-actions">
            <button class="button" type="button" data-action="rate" aria-label="Thumbs up for {title}, 0 out of 2">
              {icon('thumb')}<span class="rating-count">0</span>
            </button>
            <button class="button" type="button" data-action="calendar" aria-label="{calendar_label}"{disabled}>
              {icon('calendar')}<span class="calendar-label">Calendar</span>
            </button>
          </div>
        </li>"""


def build(feed, output, homepage):
    raw_feed = feed.read_bytes()
    snapshot = json.loads(raw_feed)
    movies = validate(snapshot)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    calendar_files = {}
    cards = []
    for index, movie in enumerate(movies):
        key = movie_key(movie)
        day = date_value(movie["release_date"]) if movie.get("release_date") is not None else None
        cards.append(movie_card(movie, key, day, homepage, eager=index < 2))
        if day:
            calendar_files[f"{key}.ics"] = calendar_file(movie, key, day, homepage, timestamp)

    as_of = date_value(snapshot["as_of"])
    snapshot_note = f'<p>U.S. release dates · Snapshot from <time datetime="{as_of}">{date_label(as_of)}</time>.</p>'
    html = (SOURCE / "index.html").read_text(encoding="utf-8")
    css = (SOURCE / "movie-chase.css").read_text(encoding="utf-8").rstrip()
    javascript = (SOURCE / "movie-chase.js").read_text(encoding="utf-8").rstrip()
    html = html.replace("<!-- INLINE STYLES -->", f"<style>\n{css}\n</style>")
    html = html.replace("<!-- INLINE SCRIPT -->", f"<script>\n{javascript}\n</script>")
    html = html.replace("        <!-- MOVIES -->", "".join(cards).lstrip("\n"))
    html = html.replace("<!-- SNAPSHOT -->", snapshot_note)

    calendar_dir = output / "calendar"
    calendar_dir.mkdir(parents=True, exist_ok=True)
    for filename, content in calendar_files.items():
        (calendar_dir / filename).write_bytes(content)
    for filename in ("movie-chase.css", "credits.html", "tmdb-logo.svg"):
        shutil.copyfile(SOURCE / filename, output / filename)
    (output / "trailers.json").write_bytes(raw_feed)
    (output / ".nojekyll").touch()
    (output / "index.html").write_text(html, encoding="utf-8")
    print(f"Built {len(movies)} movies from the {as_of} snapshot in {output}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--feed", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--url", required=True)
    args = parser.parse_args()
    try:
        build(args.feed, args.output, homepage_url(args.url))
    except (KeyError, OSError, TypeError, ValueError) as error:
        parser.exit(1, f"Movie Chase build failed: {error}\n")


if __name__ == "__main__":
    main()
