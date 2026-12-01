#!/usr/bin/env python3
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "boot-guide" / "images"
OUT.mkdir(parents=True, exist_ok=True)
ICON = (ROOT / "branding" / "faliz-app-icon.png").as_uri()

steps = [
    ("Download the release", "Get the FALIZ OS BUILD 04.2 ISO and its SHA-256 checksum from the GitHub release page.", "faliz-os-build-04-live-amd64.iso", "github.com/gamesiteonline/faliz-os/releases"),
    ("Verify before writing", "Keep the ISO and checksum in the same folder. Verification protects you from an incomplete or changed download.", "sha256sum -c faliz-os-build-04-live-amd64.iso.sha256", "Expected: the result must say OK"),
    ("Prepare a USB drive", "Use a USB drive of at least 8 GB. All files on the selected USB will be erased. Back up anything important first.", "USB  •  8 GB or larger", "Never select your internal system disk"),
    ("Rufus: select the ISO", "On Windows, open Rufus, choose the correct USB under Device, then click SELECT and choose the FALIZ ISO.", "RUFUS  /  Device → Select", "Double-check the USB model and size"),
    ("Rufus: write the USB", "For most modern computers choose GPT and UEFI. Click START, confirm the erase warning, and wait for READY.", "Partition scheme: GPT  •  Target: UEFI", "Use the default ISO/DD recommendation"),
    ("Ventoy: copy the ISO", "Install Ventoy to the USB once, then copy the FALIZ ISO directly onto the Ventoy partition. Do not extract it.", "VENTOY  /  Copy ISO → USB", "Ventoy can hold multiple ISO files"),
    ("Open the boot menu", "Restart the target computer with the USB inserted. Tap the manufacturer boot key during startup.", "F12  •  F9  •  F10  •  Esc  •  Del", "The exact key depends on the computer"),
    ("Choose FALIZ OS", "Select the USB device, then choose the FALIZ live entry. FALIZ starts without changing the internal disk.", "FALIZ OS  /  Live desktop", "Remove the USB only after shutdown"),
    ("Test the live desktop", "Check display, keyboard, touchpad, network, audio, apps, workspaces, and the Update Center while running live.", "FALIZ BUILD 04.2  •  Wayland session", "Live mode does not install to the disk"),
    ("Install only when ready", "The guarded installer shows a plan and asks for explicit confirmation before any disk erase. Back up first; updates later do not require reinstalling the ISO.", "Installer → Review → Confirm", "Never select a disk containing data you need"),
]

html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@page {{ size: 1600px 1000px; margin: 0; }}
* {{ box-sizing: border-box; }}
body {{ margin:0; width:1600px; height:1000px; font-family: Inter, "DejaVu Sans", sans-serif; background:#080912; color:#f6f2ff; overflow:hidden; }}
main {{ width:1600px; height:1000px; padding:76px 100px; position:relative; background: radial-gradient(circle at 78% 15%, #2d1e60 0, #111225 34%, #080912 75%); }}
main:after {{ content:""; position:absolute; inset:0; background:linear-gradient(135deg, transparent 0 55%, rgba(67,211,255,.06) 75%, transparent 90%); pointer-events:none; }}
header {{ display:flex; align-items:center; gap:22px; position:relative; z-index:2; }}
.logo {{ width:70px; height:70px; border-radius:19px; box-shadow:0 0 35px rgba(169,104,255,.42); }}
.brand {{ letter-spacing:8px; font-size:25px; font-weight:800; color:#ceb4ff; }}
.meta {{ margin-left:auto; color:#8f82b2; font-size:18px; letter-spacing:1px; }}
.hero {{ position:relative; z-index:2; margin-top:118px; max-width:1120px; }}
.kicker {{ color:#69dfff; font-weight:700; letter-spacing:4px; font-size:20px; text-transform:uppercase; }}
h1 {{ font-size:69px; line-height:1.03; margin:20px 0 26px; letter-spacing:-2px; max-width:1100px; }}
.copy {{ color:#bcb6d1; font-size:27px; line-height:1.45; max-width:1060px; }}
.card {{ position:absolute; z-index:2; left:100px; right:100px; bottom:92px; display:flex; align-items:center; gap:30px; padding:28px 34px; border:1px solid rgba(196,174,255,.24); border-radius:24px; background:rgba(25,23,46,.76); box-shadow:0 22px 70px rgba(0,0,0,.36); backdrop-filter:blur(18px); }}
.number {{ width:68px; height:68px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex:none; background:linear-gradient(145deg,#a96cff,#4c90ff); font-size:27px; font-weight:800; }}
.label {{ color:#efe7ff; font-size:24px; font-weight:700; }}
.detail {{ color:#9c95b8; font-size:20px; margin-top:8px; }}
.glow {{ position:absolute; width:480px; height:480px; border-radius:50%; right:80px; top:200px; background:radial-gradient(circle,rgba(176,91,255,.23),transparent 68%); filter:blur(5px); }}
</style></head><body><main><div class="glow"></div><header><img class="logo" src="{ICON}"><span class="brand">FALIZ</span><span class="meta">BUILD 04.2  /  BOOT GUIDE</span></header><section class="hero"><div class="kicker">STEP {{STEP}}</div><h1>{{TITLE}}</h1><p class="copy">{{COPY}}</p></section><section class="card"><div class="number">{{NUM}}</div><div><div class="label">{{LABEL}}</div><div class="detail">{{DETAIL}}</div></div></section></main></body></html>'''

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/chromium", args=["--allow-file-access-from-files", "--no-sandbox"])
    page = browser.new_page(viewport={"width":1600, "height":1000}, device_scale_factor=1)
    for i, (title, copy, label, detail) in enumerate(steps, 1):
        rendered = html.replace("{STEP}", f"{i:02d} / 10").replace("{TITLE}", title).replace("{COPY}", copy).replace("{NUM}", str(i)).replace("{LABEL}", label).replace("{DETAIL}", detail)
        source = OUT / f"step-{i:02d}.html"
        source.write_text(rendered, encoding="utf-8")
        page.goto(source.as_uri())
        page.screenshot(path=str(OUT / f"step-{i:02d}.png"))
    browser.close()
print(f"Created {len(steps)} guide images in {OUT}")
