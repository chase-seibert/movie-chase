CODEX_SKILLS_DIR ?= $(or $(CODEX_HOME),$(HOME)/.codex)/skills
TRAILER_VALIDATOR := $(CODEX_SKILLS_DIR)/movie-chase-trailers/scripts/feed.py
TRAILER_FEED := generated/trailers.json
COUNT ?= 20

.PHONY: storyboard trailers-check trailers-write

storyboard:
	open storyboard/index.html

trailers-check:
	git check-ignore -q -- "$(TRAILER_FEED)"
	python3 "$(TRAILER_VALIDATOR)" "$(TRAILER_FEED)"

trailers-write:
	git check-ignore -q -- "$(TRAILER_FEED)"
	python3 "$(TRAILER_VALIDATOR)" "$(CANDIDATE)" --count "$(COUNT)" --write-to "$(TRAILER_FEED)"
