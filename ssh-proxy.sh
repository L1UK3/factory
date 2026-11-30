#!/bin/sh
# Usage: ssh-proxy.sh factory-<issue number>   (runs on the PC)
set -eu
case "$1" in factory-*[!0-9]*) exit 1 ;; factory-[0-9]*) ;; *) exit 1 ;; esac
name="$(cat "$(dirname "$0")/state/$1")"
exec docker exec -i "$name" /usr/local/bin/sshd-stdio
