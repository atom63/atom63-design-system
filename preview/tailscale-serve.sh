#!/bin/sh
# Expose every preview port to your tailnet, and only to it, with `tailscale serve` (HTTPS, a certificate for
# <machine>.<tailnet>.ts.net). Run once on the preview machine; the config survives restarts.
#   sh tailscale-serve.sh        add the ports
#   sh tailscale-serve.sh off    remove them
# Uses PREVIEW_PORTS like serve.mjs (default 9100-9120). Never `tailscale funnel`: that puts previews on the internet.
set -eu
ports=${PREVIEW_PORTS:-9100-9120}
first=${ports%-*}
last=${ports#*-}
p=$first
while [ "$p" -le "$last" ]; do
  if [ "${1:-}" = off ]; then
    tailscale serve --https="$p" off || true
  else
    tailscale serve --bg --https="$p" "http://127.0.0.1:$p"
  fi
  p=$((p + 1))
done
tailscale serve status
