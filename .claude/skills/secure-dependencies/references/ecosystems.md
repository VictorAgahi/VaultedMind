# Settings and commands per tool

Read in the official documentation, changelog or source of each tool on 2026-12-28. "Tried" = that day, on a harmless package, an absurdly long window made the tool refuse the version (npm 11.20.0, pnpm 10.33.0, Bun 1.3.11, uv 0.11.16, pip 26.2.2, Bundler 4.1.0). Check the installed version first: Cargo 1.98 ignores the setting with a warning, pnpm ignores an unknown key without a word.

## Cooldown of 3 days

| Tool | Setting | Without it | Exemption |
|---|---|---|---|
| npm 11.10+ | `.npmrc`: `min-release-age=3` (days; tried) | none | 11.17+: `min-release-age-exclude[]=NAME` |
| pnpm 10.16+ | `pnpm-workspace.yaml`: `minimumReleaseAge: 4320` (minutes; tried) | 1 day since 11.0, but it falls back to a too recent version when nothing else fits; strict once you set a value yourself | `minimumReleaseAgeExclude`: `NAME@1.2.3` |
| Yarn 4 | `.yarnrc.yml`: `npmMinimalAgeGate: "3d"` | 1 day (4.19) | `npmPreapprovedPackages` |
| Bun | `bunfig.toml`, `[install]`: `minimumReleaseAge = 259200` (seconds; tried) | none | `minimumReleaseAgeExcludes`: `NAME@1.2.3` |
| Deno | `deno.json`: `"minimumDependencyAge": "P3D"` | 1 day since 2.9 | object form: `age` and `exclude` |
| uv | `pyproject.toml`, `[tool.uv]`: `exclude-newer = "3 days"` (tried) | none | `exclude-newer-package` |
| pip 26.1+ | `PIP_UPLOADED_PRIOR_TO=P3D` or `--uploaded-prior-to P3D` (tried) | none | run that one command without it |
| Cargo 1.100+ | `.cargo/config.toml`, `[registry]`: `global-min-publish-age = "3 days"` | none | `registries.NAME.min-publish-age`, per registry |
| Bundler 4.0.13+ | `bundle config set cooldown 3` (days), or `source "...", cooldown: 3` (tried) | none | `--cooldown 0` for one run |

`pnpm audit --fix` (11.0+) adds the patched version to the exemptions by itself: read what it wrote.

## Install scripts of dependencies

| Tool | Default | To set |
|---|---|---|
| npm up to 11 | run (a warning at most) | `ignore-scripts=true` in `.npmrc` (also skips the project's own pre and post scripts) |
| npm 12 | blocked with a warning; `npm install-scripts approve` records an approval in `allowScripts` | `strict-allow-scripts=true` makes an unreviewed script an error |
| pnpm 10+ | blocked; an error since 11 | approve by name in `allowBuilds` (pnpm 10: `onlyBuiltDependencies`) |
| Yarn 4.19 | blocked | approve by name in `dependenciesMeta.NAME.built` |
| Bun | blocked, except a built-in list of popular packages | `trustedDependencies` in `package.json` replaces that list |
| uv, pip | a wheel runs nothing while it installs; a source distribution runs its build | uv: `no-build = true`; pip: `--only-binary :all:` |
| Cargo | `build.rs` and procedural macros run at every build | no switch: read them |
| gem, Bundler | `extconf.rb` runs at install | no switch: read `extensions` in the gemspec |

## Download without installing, then read

```bash
npm pack NAME@VERSION --pack-destination DIR && tar xf DIR/*.tgz -C DIR
python3 -m pip download --no-deps --only-binary :all: -d DIR NAME==VERSION && unzip -q DIR/*.whl -d DIR/src
gem fetch NAME -v VERSION && gem unpack NAME-VERSION.gem
```

A crate reads online at `https://docs.rs/crate/NAME/VERSION/source/`. No wheel: pip may run the build of a source distribution to read its metadata; take the archive from the project's page on PyPI instead.

Look first at: `scripts` and `bin` in `package.json`, `binding.gyp`; `entry_points.txt`, `RECORD`, any `*.pth` or `sitecustomize.py` in a wheel (they run at every Python start); `build.rs`; `extensions`, `executables` and `post_install_message` in a gemspec. To compare two versions, download both and run `diff -r`.

## Who published it, and when

```bash
npm view NAME time --json; npm view NAME maintainers repository.url
npm view NAME@VERSION dist.integrity dist.attestations --json   # no attestations: no provenance
npm audit signatures                                            # after an install
python3 -m pip index versions NAME
cargo info NAME; gem info NAME -r
```

PyPI answers `https://pypi.org/pypi/NAME/VERSION/json` with the upload time, the owners and the project links.

## Known vulnerabilities

`npm audit`, `pnpm audit`, `yarn npm audit`, `pip-audit`, `cargo audit`, `bundle audit check --update` (the last three are separate tools). Run the same one before and after the upgrade.
