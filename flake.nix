{
  description = "LambdaClass Blog - A Zola static site";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            zola
            lightningcss
            nodePackages.terser
            libwebp
            python3
          ];

          shellHook = ''
            echo "LambdaClass Blog development environment"
            echo "Zola version: $(zola --version)"
            echo ""
            echo "Available commands:"
            echo "  make build  - Build the site"
            echo "  make dev    - Start development server"
            echo "  make clean  - Remove build artifacts"
          '';
        };

        packages.default = pkgs.stdenv.mkDerivation {
          pname = "lambdaclass-blog";
          version = "1.0.0";
          src = ./.;

          nativeBuildInputs = with pkgs; [ zola lightningcss nodePackages.terser findutils libwebp python3 ];

          buildPhase = ''
            zola build
            # Same post-build steps as the deploy workflow and `make build`
            python3 scripts/webp_images.py public
            python3 scripts/lazy_images.py public
            python3 scripts/llms_txt.py public
            python3 scripts/legacy_redirects.py public
            python3 scripts/markdown_copies.py public
            # Minify CSS
            find public -name "*.css" -print0 | xargs -0 -I{} lightningcss --minify {} -o {}
            # Minify JS (excluding already minified files)
            find public -name "*.js" ! -name "*.min.js" -print0 | xargs -0 -I{} terser {} -o {} -c -m
          '';

          installPhase = ''
            mkdir -p $out
            cp -r public/* $out/
          '';
        };
      }
    );
}
