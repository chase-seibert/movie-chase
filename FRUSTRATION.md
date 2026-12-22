# Frustration log

- When checking the generated Pages branch, use `git -c core.whitespace=cr-at-eol diff --cached --check`. The iCalendar files require CRLF line endings, which Git’s default whitespace check reports as trailing whitespace.
- GitHub rejected Pages for the private source repository on this account’s plan (HTTP 422). Publish the built files to the public deployment repository listed in [SITE.md](SITE.md).
