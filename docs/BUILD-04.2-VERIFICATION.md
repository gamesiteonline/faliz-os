# FALIZ OS BUILD 04.2 / v0.4.2 verification

## Build artifact

- ISO: `dist/faliz-os-build-04-live-amd64.iso`
- Architecture: amd64 / x86_64
- Base: Debian Bookworm live-build
- SHA-256: `c4b9868d52bbde6cb93f83bb0b0bfaf75b8402d22271a6b17fd9731ded39618e`
- Size: 1,587,544,064 bytes

## Checks performed

- `scripts/validate.sh`: passed.
- ISO identified as bootable ISO 9660 with DOS/MBR boot sector.
- ISO payload contains `/isolinux/ldlinux.c32`, `/live/vmlinuz`, `/live/initrd.img`, and `/live/filesystem.squashfs`.
- QEMU 8.2.2 software emulation: bootloader reached the Debian live boot menu after repairing the missing `ldlinux.c32` payload.
- QEMU normal live entry: reached the automatic `user` console without writing a real disk.
- No installer was launched and no physical, host, or persistent virtual disk was modified.

## Important boundary

This build is verified as a bootable live ISO and its live Linux console path was tested. The graphical Sway/greetd session was packaged and enabled in the image, but its automatic graphical startup was not confirmed in the headless QEMU capture; therefore this record does not claim that the graphical desktop or application suite is fully smoke-tested. The real-disk installer remains intentionally untested and guarded.

## Boot guide

The ten numbered boot-guide images are in `boot-guide/images/`. The downloadable archive is `dist/faliz-os-build-04.2-boot-guide.zip`.
