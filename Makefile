# minimal-tab Makefile
# make dev   — start dev mode (auto-reload on save)
# make build — package for distribution

.PHONY: dev build clean

# ── DEV ────────────────────────────────────────────────────────
# 1. Swaps in the dev manifest (adds background SW + localhost permission)
# 2. Starts the file watcher server on localhost:9999
# Then in Chrome: chrome://extensions → reload "Minimal Tab [DEV]"
# From that point on — just save a file, extension reloads automatically.

dev:
	@cp manifest.dev.json manifest.json
	@echo "\033[36mDEV mode\033[0m  manifest.json ← manifest.dev.json"
	@echo "Open chrome://extensions → reload the extension once → then just edit & save."
	@python3 dev.py

# ── BUILD ──────────────────────────────────────────────────────
# Restores prod manifest, strips dev files, zips for distribution.

build:
	@cp manifest.prod.json manifest.json
	@echo "\033[32mBUILD\033[0m  manifest.json ← manifest.prod.json"
	@rm -f ../minimal-tab.zip
	@cd .. && zip -r minimal-tab.zip minimal-tab/ \
		--exclude "minimal-tab/.git/*" \
		--exclude "minimal-tab/sw-dev.js" \
		--exclude "minimal-tab/dev.py" \
		--exclude "minimal-tab/Makefile" \
		--exclude "minimal-tab/manifest.dev.json" \
		--exclude "minimal-tab/manifest.prod.json"
	@echo "\033[32m✓\033[0m  ../minimal-tab.zip"

# ── CLEAN ──────────────────────────────────────────────────────
clean:
	@rm -f ../minimal-tab.zip
	@echo "cleaned."
