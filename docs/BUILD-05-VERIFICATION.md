# FALIZ OS BUILD 05 / v0.5.0 verification

## Build artifact

- ISO: `dist/faliz-os-build-05-live-amd64.iso`
- SHA-256: `17961d4889005746c9a3701d24d102abd39f25daa70cfc2557da0daf7f15a448`
- Base: Debian Bookworm live-build
- Architecture: amd64 / x86_64
- Image size: approximately 1.5 GiB

## New bundled application

BUILD 05 includes **FALIZTUBE DOWNLOADER**, an installed Python/GTK application available from the FALIZ application menu. It supports authorized direct HTTP/HTTPS media URLs and provides:

- URL validation
- Server-provided filename handling
- Safe `Downloads/FALIZTUBE` destination
- Duplicate filename protection
- Streaming download to disk
- Download progress when the server provides a size
- Cancellation and cleanup of partial files
- Open-download-folder action
- About information for Fahad Mohamed, GameSiteOnline, and Tanzania

The application intentionally does not bypass DRM, paywalls, authentication restrictions, or platform download restrictions. It is not presented as a YouTube or restricted-stream extractor. Users are responsible for having permission to save a source.

## Python runtime

The live filesystem contains:

- `/usr/bin/python3` linked to Python 3.11
- `python3-gi`
- GTK 4 introspection data
- `/usr/local/bin/faliztube`
- `/usr/share/applications/com.gamesiteonline.FalizTube.desktop`

Python is included as an installed OS package, not only as a build-time dependency.

## Checks performed

- Repository validation passed with `./scripts/validate.sh`.
- FALIZTUBE Python source passed `py_compile`.
- `live-build` completed successfully with root privileges.
- ISO identified as ISO 9660 with a DOS/MBR boot sector and bootable metadata.
- The live squashfs was inspected directly and contains the FALIZTUBE executable, desktop entry, Python 3, `python3-gi`, and GTK 4 typelib.
- QEMU was started against the ISO for a bounded smoke test. The graphical live image did not emit serial boot markers before the timeout, so this report does not claim a complete graphical-session test.

## Known limitations

- This is the desktop FALIZ OS integration of the requested feature, not the separate Flutter Android application described in the uploaded prompt.
- The first version supports direct authorized HTTP/HTTPS files. It does not implement platform-specific extraction, DRM handling, or restricted streaming downloads.
- Pause/resume, persistent queues, SQLite history, MediaStore integration, and Android foreground services belong to the future Android application and are not claimed as implemented in this desktop build.
- Real-disk installation remains guarded and was not tested against a physical disk.
