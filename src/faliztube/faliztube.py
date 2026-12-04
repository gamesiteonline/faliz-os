#!/usr/bin/python3
"""FALIZTUBE DOWNLOADER: authorized direct HTTP/HTTPS media downloads."""

import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import gi

gi.require_version("Gtk", "4.0")
from gi.repository import Gio, GLib, Gtk

APP_ID = "com.gamesiteonline.FalizTube"
APP_VERSION = "0.1.0"
DOWNLOAD_DIR = Path.home() / "Downloads" / "FALIZTUBE"


def safe_filename(value: str) -> str:
    value = re.sub(r"[\\/:*?\"<>|\x00-\x1f]", "_", value).strip(" .")
    return (value or "download")[:180]


def filename_from_response(response, url: str) -> str:
    disposition = response.headers.get("Content-Disposition", "")
    match = re.search(r"filename\*?=(?:UTF-8''|\")?([^;\"]+)", disposition, re.I)
    if match:
        return safe_filename(urllib.parse.unquote(match.group(1)))
    name = Path(urllib.parse.urlparse(url).path).name
    return safe_filename(urllib.parse.unquote(name)) if name else "media-download"


class FalizTube(Gtk.Application):
    def __init__(self):
        super().__init__(application_id=APP_ID)
        self.cancel_event = threading.Event()
        self.worker = None
        self.status = None
        self.progress = None
        self.url_entry = None
        self.download_button = None
        self.cancel_button = None
        self.open_button = None
        self.last_path = None

    def do_activate(self):
        window = self.props.active_window
        if window is None:
            window = Gtk.ApplicationWindow(application=self)
            window.set_title("FALIZTUBE DOWNLOADER")
            window.set_default_size(760, 520)
            window.set_size_request(420, 420)
            window.set_child(self.build_page())
        window.present()

    def build_page(self):
        page = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=18)
        page.set_margin_top(28)
        page.set_margin_bottom(28)
        page.set_margin_start(28)
        page.set_margin_end(28)

        heading = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=6)
        title = Gtk.Label(label="FALIZTUBE DOWNLOADER")
        title.add_css_class("title-1")
        title.set_halign(Gtk.Align.START)
        subtitle = Gtk.Label(label="Download media you own or are authorized to save.")
        subtitle.add_css_class("dim-label")
        subtitle.set_halign(Gtk.Align.START)
        subtitle.set_wrap(True)
        heading.append(title)
        heading.append(subtitle)
        page.append(heading)

        card = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=12)
        card.add_css_class("card")
        card.set_margin_top(8)
        prompt = Gtk.Label(label="Direct media URL")
        prompt.set_halign(Gtk.Align.START)
        prompt.add_css_class("heading")
        card.append(prompt)

        self.url_entry = Gtk.Entry()
        self.url_entry.set_placeholder_text("https://example.org/media/file.mp4")
        self.url_entry.set_hexpand(True)
        self.url_entry.connect("activate", lambda *_: self.start_download())
        card.append(self.url_entry)

        actions = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=10)
        self.download_button = Gtk.Button(label="Download")
        self.download_button.add_css_class("suggested-action")
        self.download_button.connect("clicked", lambda *_: self.start_download())
        self.cancel_button = Gtk.Button(label="Cancel")
        self.cancel_button.set_sensitive(False)
        self.cancel_button.connect("clicked", lambda *_: self.cancel_download())
        self.open_button = Gtk.Button(label="Open folder")
        self.open_button.connect("clicked", lambda *_: self.open_download_folder())
        actions.append(self.download_button)
        actions.append(self.cancel_button)
        actions.append(self.open_button)
        card.append(actions)
        page.append(card)

        self.progress = Gtk.ProgressBar()
        self.progress.set_show_text(True)
        self.progress.set_text("Ready")
        page.append(self.progress)

        self.status = Gtk.Label(label="Enter a direct HTTP or HTTPS media URL to begin.")
        self.status.set_halign(Gtk.Align.START)
        self.status.set_wrap(True)
        self.status.add_css_class("dim-label")
        page.append(self.status)

        info = Gtk.Label(
            label="FALIZTUBE does not bypass DRM, paywalls, authentication, or platform restrictions."
        )
        info.set_halign(Gtk.Align.START)
        info.set_wrap(True)
        info.add_css_class("dim-label")
        page.append(info)

        about = Gtk.Button(label=f"About FALIZTUBE · Version {APP_VERSION}")
        about.set_halign(Gtk.Align.START)
        about.connect("clicked", lambda *_: self.show_about())
        page.append(about)
        return page

    def set_status(self, message: str):
        if self.status:
            self.status.set_text(message)

    def start_download(self):
        if self.worker and self.worker.is_alive():
            return
        raw_url = self.url_entry.get_text().strip()
        parsed = urllib.parse.urlparse(raw_url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            self.set_status("Enter a valid direct HTTP or HTTPS media URL.")
            return
        self.cancel_event.clear()
        self.download_button.set_sensitive(False)
        self.cancel_button.set_sensitive(True)
        self.progress.set_fraction(0)
        self.progress.set_text("Connecting…")
        self.set_status("Checking the source and preparing a safe local file…")
        self.worker = threading.Thread(target=self.download, args=(raw_url,), daemon=True)
        self.worker.start()

    def cancel_download(self):
        self.cancel_event.set()
        self.set_status("Cancelling download…")

    def download(self, url: str):
        temporary = None
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "FALIZTUBE/0.1 authorized downloader"})
            with urllib.request.urlopen(request, timeout=30) as response:
                total = int(response.headers.get("Content-Length") or 0)
                DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)
                name = filename_from_response(response, url)
                destination = DOWNLOAD_DIR / name
                counter = 1
                while destination.exists():
                    destination = DOWNLOAD_DIR / f"{Path(name).stem} ({counter}){Path(name).suffix}"
                    counter += 1
                temporary = destination.with_suffix(destination.suffix + ".part")
                received = 0
                with temporary.open("wb") as output:
                    while True:
                        if self.cancel_event.is_set():
                            raise InterruptedError
                        chunk = response.read(1024 * 256)
                        if not chunk:
                            break
                        output.write(chunk)
                        received += len(chunk)
                        fraction = received / total if total else 0
                        GLib.idle_add(self.update_progress, fraction, received, total)
                temporary.replace(destination)
                self.last_path = destination
                GLib.idle_add(self.download_finished, destination)
        except InterruptedError:
            if temporary:
                temporary.unlink(missing_ok=True)
            GLib.idle_add(self.download_cancelled)
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, OSError) as error:
            if temporary:
                temporary.unlink(missing_ok=True)
            GLib.idle_add(self.download_failed, str(error))

    def update_progress(self, fraction, received, total):
        if total:
            self.progress.set_fraction(min(1, fraction))
            self.progress.set_text(f"{received / 1048576:.1f} / {total / 1048576:.1f} MiB")
        else:
            self.progress.pulse()
            self.progress.set_text(f"{received / 1048576:.1f} MiB downloaded")
        return GLib.SOURCE_REMOVE

    def reset_controls(self):
        self.download_button.set_sensitive(True)
        self.cancel_button.set_sensitive(False)

    def download_finished(self, path):
        self.reset_controls()
        self.progress.set_fraction(1)
        self.progress.set_text("Complete")
        self.set_status(f"Saved successfully: {path}")
        return GLib.SOURCE_REMOVE

    def download_cancelled(self):
        self.reset_controls()
        self.progress.set_fraction(0)
        self.progress.set_text("Cancelled")
        self.set_status("Download cancelled; no partial file was kept.")
        return GLib.SOURCE_REMOVE

    def download_failed(self, message):
        self.reset_controls()
        self.progress.set_fraction(0)
        self.progress.set_text("Failed")
        self.set_status(f"Download failed: {message}")
        return GLib.SOURCE_REMOVE

    def open_download_folder(self):
        DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)
        Gio.AppInfo.launch_default_for_uri(DOWNLOAD_DIR.as_uri(), None)

    def show_about(self):
        dialog = Gtk.AboutDialog(transient_for=self.props.active_window, modal=True)
        dialog.set_application_name("FALIZTUBE DOWNLOADER")
        dialog.set_version(APP_VERSION)
        dialog.set_comments("Authorized media downloader for FALIZ OS")
        dialog.set_copyright("Developed by Fahad Mohamed · GameSiteOnline · Tanzania")
        dialog.set_license_type(Gtk.License.MIT_X11)
        dialog.present()


app = FalizTube()
app.run()
