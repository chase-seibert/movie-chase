CODEX_SKILLS_DIR ?= $(or $(CODEX_HOME),$(HOME)/.codex)/skills
TRAILER_VALIDATOR := $(CODEX_SKILLS_DIR)/movie-chase-trailers/scripts/feed.py
TRAILER_FEED := generated/trailers.json
COUNT ?= 20
PORT ?= 8000
BIND ?= 127.0.0.1
SITE_OUT ?= build/site
SITE_URL ?= http://localhost:$(PORT)/

.PHONY: storyboard trailers-check trailers-write site-build site-serve

storyboard:
	open storyboard/index.html

site-build:
	python3 scripts/build_site.py --feed "$(TRAILER_FEED)" --output "$(SITE_OUT)" --url "$(SITE_URL)"

site-serve: site-build
	python3 -m http.server --bind "$(BIND)" --directory "$(SITE_OUT)" "$(PORT)"

trailers-check:
	git check-ignore -q -- "$(TRAILER_FEED)"
	python3 "$(TRAILER_VALIDATOR)" "$(TRAILER_FEED)"

trailers-write:
	git check-ignore -q -- "$(TRAILER_FEED)"
	python3 "$(TRAILER_VALIDATOR)" "$(CANDIDATE)" --count "$(COUNT)" --write-to "$(TRAILER_FEED)"
