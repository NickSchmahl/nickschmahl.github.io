#!/usr/bin/env bash
# Richtet eine Claude-Code-Cloud-Umgebung für den Handball-Tracker ein.
#
# Läuft automatisch als SessionStart-Hook (.claude/settings.json), aber nur,
# wenn CLAUDE_CODE_REMOTE=true gesetzt ist – lokal passiert nichts.
# Von Hand erzwingen:  FORCE_SETUP=1 scripts/cloud-setup.sh
#
# Idempotent: Ein zweiter Lauf (Resume, neue Session im selben Container)
# überspringt alles, was schon da ist.
#
# Was auf stdout landet, liest Claude als Kontext – deshalb geht das
# Rauschen von npm/apt nach stderr bzw. ins Log, und am Ende steht eine
# kurze Zusammenfassung.

set -euo pipefail

if [[ "${CLAUDE_CODE_REMOTE:-}" != "true" && "${FORCE_SETUP:-}" != "1" ]]; then
  exit 0
fi

ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$ROOT"
LOG="${TMPDIR:-/tmp}/handball-cloud-setup.log"
: >"$LOG"

NODE_MIN_MAJOR=22   # Vite 8 braucht >= 22.12
NODE_WANT=24        # wie in .github/workflows/pages.yml

notes=()
log() { echo "[setup] $*" >&2; }

# --- Node.js ---------------------------------------------------------------
node_major() { node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }

if (( $(node_major) < NODE_MIN_MAJOR )); then
  log "Node $(node -v 2>/dev/null || echo fehlt) zu alt – installiere Node $NODE_WANT"
  if [[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]]; then
    # shellcheck disable=SC1091
    source "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
    nvm install "$NODE_WANT" >>"$LOG" 2>&1
    nvm alias default "$NODE_WANT" >>"$LOG" 2>&1
    # Für die Shells, die Claude später öffnet
    if [[ -n "${CLAUDE_ENV_FILE:-}" ]]; then
      echo "export PATH=\"$(dirname "$(nvm which "$NODE_WANT")"):\$PATH\"" >>"$CLAUDE_ENV_FILE"
    fi
  elif command -v apt-get >/dev/null; then
    curl -fsSL "https://deb.nodesource.com/setup_${NODE_WANT}.x" | bash - >>"$LOG" 2>&1
    apt-get install -y nodejs >>"$LOG" 2>&1
  else
    notes+=("Node $NODE_WANT konnte nicht installiert werden – bitte prüfen")
  fi
fi

# --- npm-Abhängigkeiten ----------------------------------------------------
# Nur neu installieren, wenn package-lock.json sich seit dem letzten Lauf
# geändert hat (oder node_modules fehlt).
STAMP="node_modules/.lock-hash"
if command -v sha256sum >/dev/null; then
  LOCK_HASH="$(sha256sum package-lock.json | cut -d' ' -f1)"
else
  LOCK_HASH="$(shasum -a 256 package-lock.json | cut -d' ' -f1)"
fi
if [[ ! -f "$STAMP" || "$(cat "$STAMP")" != "$LOCK_HASH" ]]; then
  log "npm ci …"
  npm ci --no-audit --no-fund --loglevel=error >>"$LOG" 2>&1
  echo "$LOCK_HASH" >"$STAMP"
  deps="frisch installiert"
else
  deps="aktuell (übersprungen)"
fi

# --- PDF-Werkzeuge für die Spiel-Nachlese (ActaCompleta.pdf) ---------------
if ! command -v pdftotext >/dev/null && command -v apt-get >/dev/null; then
  log "poppler-utils …"
  SUDO=""; [[ $EUID -ne 0 ]] && command -v sudo >/dev/null && SUDO="sudo"
  if $SUDO apt-get install -y -qq poppler-utils >>"$LOG" 2>&1 \
     || { $SUDO apt-get update -qq >>"$LOG" 2>&1 && $SUDO apt-get install -y -qq poppler-utils >>"$LOG" 2>&1; }; then
    :
  else
    notes+=("pdftotext nicht installierbar (Netzwerk?) – PDFs ggf. mit dem Read-Tool lesen")
  fi
fi

# --- Ordner, die nicht im Repo liegen ---------------------------------------
# spiele/ und .superpowers/ sind gitignored – in der Cloud also leer.
mkdir -p spiele
if [[ -z "$(ls -A spiele 2>/dev/null)" ]]; then
  notes+=("spiele/ ist leer (gitignored): Spieldateien in der Cloud nicht vorhanden – zum Nachlesen die .jsonl in den Chat hochladen")
fi

# --- Schnellcheck: kompiliert das Projekt? ---------------------------------
if npx --no-install tsc --noEmit >>"$LOG" 2>&1; then
  tsc_status="ok"
else
  tsc_status="FEHLER (siehe $LOG)"
fi

# --- Zusammenfassung für Claude (stdout) -----------------------------------
cat <<EOF
Cloud-Umgebung Handball-Tracker bereit:
- Node $(node -v), npm $(npm -v); Abhängigkeiten $deps
- tsc --noEmit: $tsc_status
- Tests: npm test · Build: npm run build · Dev-Server: npm run dev -- --host 0.0.0.0 --port 5183
- Kein Browser-Pane in der Cloud: Oberfläche über Tests prüfen, Sichtprüfung später lokal.
EOF
for n in ${notes[@]+"${notes[@]}"}; do echo "- Hinweis: $n"; done
