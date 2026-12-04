.PHONY: build dev clean minify help

build:
	nix develop --command zola build
	nix develop --command python3 scripts/webp_images.py public
	python3 scripts/lazy_images.py public
	python3 scripts/llms_txt.py public
	python3 scripts/legacy_redirects.py public
	python3 scripts/markdown_copies.py public
	$(MAKE) minify

dev:
	nix develop --command zola serve

minify:
	nix develop --command sh -c 'find public -name "*.css" -print0 | xargs -0 -I{} lightningcss --minify {} -o {}'
	nix develop --command sh -c 'find public -name "*.js" ! -name "*.min.js" -print0 | xargs -0 -I{} terser {} -o {} -c -m'

clean:
	rm -rf public/

help:
	@echo "Available targets:"
	@echo "  make build  - Build the site with minified assets"
	@echo "  make dev    - Start development server"
	@echo "  make minify - Minify CSS and JS in public/"
	@echo "  make clean  - Remove build artifacts"
	@echo "  make help   - Show this help message"
