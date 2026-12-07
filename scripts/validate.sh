#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
for tool in cc pkg-config; do command -v "$tool" >/dev/null || { echo "missing: $tool"; exit 1; }; done
(cd "$ROOT/src/faliz-shell" && make clean && make && ./faliz-shell --version && ./faliz-settings --version && ./faliz-installer --version && ./faliz-app --version)
test -f "$ROOT/branding/faliz-logo.svg"
test -f "$ROOT/packaging/systemd/faliz-shell.service"
test -f "$ROOT/packaging/kde/sddm.conf"
test -f "$ROOT/packaging/kde/kdeglobals"
test -f "$ROOT/packaging/kde/konsolerc"
test -f "$ROOT/packaging/live/com.faliz.OS.Settings.desktop"
test -f "$ROOT/packaging/live/com.faliz.OS.Installer.desktop"
test -f "$ROOT/packaging/live/com.gamesiteonline.FalizTube.desktop"
for desktop in Files Store Notes Calculator Screenshot Monitor Media Updater; do
  test -f "$ROOT/packaging/live/com.faliz.OS.${desktop}.desktop"
done
test -x "$ROOT/src/faliz-shell/faliz-app"
test -x "$ROOT/packaging/live/faliz-installer"
test -x "$ROOT/packaging/live/faliz-update"
test -x "$ROOT/src/faliztube/faliztube.py"
grep -qx 'python3' "$ROOT/packaging/live/faliz.list.chroot"
grep -qx 'python3-gi' "$ROOT/packaging/live/faliz.list.chroot"
grep -qx 'gir1.2-gtk-4.0' "$ROOT/packaging/live/faliz.list.chroot"
grep -qx 'bluez' "$ROOT/packaging/live/faliz.list.chroot"
grep -qx 'plasma-desktop' "$ROOT/packaging/live/faliz.list.chroot"
grep -qx 'sddm' "$ROOT/packaging/live/faliz.list.chroot"
grep -q 'plasmawayland.desktop' "$ROOT/packaging/kde/sddm.conf"
grep -q 'KDE manages panels, workspaces, and system controls' "$ROOT/src/faliz-shell/main.c"
if grep -qE 'workspace-button|dock-button|launch_network|launch_bluetooth' "$ROOT/src/faliz-shell/main.c"; then
  echo 'duplicate custom desktop controls remain in the FALIZ shell' >&2
  exit 1
fi
python3 -m py_compile "$ROOT/src/faliztube/faliztube.py"
sh -n "$ROOT/packaging/live/faliz-update"
bash -n "$ROOT/scripts/create-update-bundle.sh"
python3 -m json.tool "$ROOT/updates/stable/manifest.json" >/dev/null
"$ROOT/packaging/live/faliz-installer" --dry-run --target /dev/faliz-test-target | grep -q 'No partitions, filesystems, bootloaders, or disks will be changed.'
if "$ROOT/packaging/live/faliz-installer" --install --target /dev/faliz-test-target --confirm /dev/faliz-test-target; then
  echo 'guarded installer unexpectedly performed an install' >&2
  exit 1
fi
if git -C "$ROOT" grep -inE '(^|[^A-Za-z])manus(_|-|[A-Z])' -- ':!*.log' ':!.build/**' ':!dist/**'; then
  echo 'forbidden deployment variable/name detected' >&2
  exit 1
fi
echo 'FALIZ validation passed'
