# FALIZ OS BUILD 07 KDE / v0.7.0 verification

## Build artifact

- ISO: `dist/faliz-os-build-07-live-amd64.iso`
- SHA-256: `8e3f5324bf988170e536df0e7f4b79069926220326fe6c5494137715060db389`
- Size: `2,353,004,544` bytes (approximately 2.19 GiB)
- Foundation: Ubuntu 24.04 Noble with KDE Plasma Wayland and SDDM
- Architecture: amd64 / x86_64

## BUILD 07 migration

BUILD 07 moves the FALIZ desktop foundation from Debian Bookworm + Sway/Waybar to Ubuntu 24.04 LTS + KDE Plasma. KDE provides the native compositor, workspaces, launcher, notifications, system tray, networking, Bluetooth, audio, display management, and window management rather than reproducing those controls in the FALIZ shell.

The FALIZ native shell, Settings, installer UI/backend, updater, application entries, branding, and FALIZTUBE remain included. The live image installs Python 3, GTK/PyGObject support, BlueZ/Blueman, NetworkManager integration, PipeWire/WirePlumber, and KDE Plasma components.

FALIZTUBE remains limited to authorized direct HTTP/HTTPS media downloads. It does not claim DRM bypass, paywall bypass, authentication bypass, or restricted-platform extraction.

## Direct live-filesystem checks

The embedded SquashFS was inspected directly and contains:

- `/usr/bin/plasmashell`
- `/usr/bin/kwin_wayland`
- `/usr/bin/sddm` (Ubuntu Noble's installed SDDM path)
- `/usr/local/bin/faliztube`
- `/usr/local/bin/faliz-shell`
- `/usr/local/bin/faliz-settings`
- `/usr/local/bin/faliz-installer-ui`
- `/usr/bin/python3`
- `/usr/bin/bluetoothctl`
- `usr/share/applications/com.faliz.OS.Shell.desktop`
- `etc/faliz/build-id` containing `0.7.0`

## Checks performed

- `./scripts/validate.sh` passed.
- The ISO checksum was generated and verified with `sha256sum -c`.
- `file` identified the image as an ISO 9660 filesystem with a DOS/MBR boot sector and bootable metadata.
- `xorriso -report_el_torito` reported an El Torito BIOS entry using `/isolinux/isolinux.bin` and an isohybrid-suitable boot-info table.
- QEMU was launched against the ISO for a bounded 25-second BIOS smoke test. QEMU remained running until the timeout, which confirms the process could boot the image far enough for this headless check.

## Not claimed as complete

- No full graphical Plasma session was verified in this headless sandbox.
- Physical hardware, VirtualBox, Wi-Fi hardware, Bluetooth hardware, suspend/resume, and real-disk installation were not tested here.
- EFI graphical boot and installer execution against a disposable virtual disk require a separate acceptance test.
- Existing BUILD 02–BUILD 06 artifacts remain preserved; BUILD 07 is the migration-branch artifact and was not published to the public website in this verification step.
