import base64
import json
import os
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(tempfile.gettempdir(), "hd5_v7_e2e_shots")
PROFILE_DIR = os.path.join(tempfile.gettempdir(), "hd5_v7_cdp_profile")
CDP_PORT = 9349


class MiniCDP:
    def __init__(self, ws_url: str):
        rest = ws_url.split("ws://", 1)[1]
        host_port, path = rest.split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=15)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {host_port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode("ascii"))
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        self.leftover = buf.split(b"\r\n\r\n", 1)[1]
        self.msg_id = 0
        self.events = []

    def _recv_exact(self, n: int) -> bytes:
        while len(self.leftover) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise EOFError("WebSocket closed")
            self.leftover += chunk
        out = self.leftover[:n]
        self.leftover = self.leftover[n:]
        return out

    def _read_frame(self) -> str:
        hdr = self._recv_exact(2)
        opcode = hdr[0] & 0x0F
        length = hdr[1] & 0x7F
        if length == 126:
            length = struct.unpack(">H", self._recv_exact(2))[0]
        elif length == 127:
            length = struct.unpack(">Q", self._recv_exact(8))[0]
        payload = self._recv_exact(length)
        if opcode == 0x9:
            self._send_raw(payload, opcode=0xA)
            return self._read_frame()
        return payload.decode("utf-8", errors="replace")

    def _send_raw(self, payload: bytes, opcode: int = 0x1):
        mask = os.urandom(4)
        n = len(payload)
        header = bytearray([0x80 | opcode])
        if n < 126:
            header.append(0x80 | n)
        elif n < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack(">H", n))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack(">Q", n))
        header.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def call(self, method: str, params=None):
        self.msg_id += 1
        cid = self.msg_id
        msg = json.dumps({"id": cid, "method": method, "params": params or {}}).encode("utf-8")
        self._send_raw(msg)
        while True:
            raw = self._read_frame()
            obj = json.loads(raw)
            if obj.get("id") == cid:
                if "error" in obj:
                    raise RuntimeError(f"CDP {method} error: {obj['error']}")
                return obj.get("result", {})
            if "method" in obj:
                self.events.append(obj)

    def drain(self, wait_sec: float):
        end = time.time() + wait_sec
        self.sock.settimeout(0.25)
        while time.time() < end:
            try:
                raw = self._read_frame()
                obj = json.loads(raw)
                if "method" in obj:
                    self.events.append(obj)
            except socket.timeout:
                pass
        self.sock.settimeout(15)

    def eval_js(self, expr: str):
        res = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS eval exception: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    def screenshot(self, filename: str) -> str:
        res = self.call("Page.captureScreenshot", {"format": "png"})
        out_path = os.path.join(OUT_DIR, filename)
        with open(out_path, "wb") as f:
            f.write(base64.b64decode(res["data"]))
        return out_path

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    shutil.rmtree(OUT_DIR, ignore_errors=True)
    shutil.rmtree(PROFILE_DIR, ignore_errors=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    proc = subprocess.Popen(
        [
            CHROME,
            "--headless=new",
            f"--user-data-dir={PROFILE_DIR}",
            f"--remote-debugging-port={CDP_PORT}",
            "--remote-allow-origins=*",
            "--no-first-run",
            "--no-default-browser-check",
            "--window-size=1440,900",
            "--enable-webgl",
            "--ignore-gpu-blocklist",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    cdp = None
    try:
        ws_url = None
        for _ in range(30):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{CDP_PORT}/json", timeout=2) as r:
                    targets = json.loads(r.read().decode("utf-8"))
                    pages = [t for t in targets if t.get("type") == "page"]
                    if pages:
                        ws_url = pages[0]["webSocketDebuggerUrl"]
                        break
            except Exception:
                time.sleep(0.2)
        if not ws_url:
            raise RuntimeError("Could not attach to headless Chrome CDP port")

        cdp = MiniCDP(ws_url)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Log.enable")
        cdp.call(
            "Emulation.setDeviceMetricsOverride",
            {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False},
        )

        # 1. Boot into V7 Cinematic Spatial Journey (Station 01 + 3D Rigged Character + 3D Maquette Prop)
        cdp.call("Page.navigate", {"url": "http://localhost:5188/"})
        cdp.drain(3.8)

        boot_state = cdp.eval_js(
            """(() => {
              const bd = document.querySelector('.journey-backdrop-canvas');
              const gl = document.querySelector('.journey-webgl-overlay canvas');
              const loader = document.getElementById('hd5-boot-loader');
              return {
                hasBackdropCanvas: Boolean(bd && bd.width > 0 && bd.height > 0),
                hasWebglCanvas: Boolean(gl && gl.width > 0 && gl.height > 0),
                loaderGone: !loader || getComputedStyle(loader).opacity === '0',
                journeyTitle: document.querySelector('.journey-title')?.textContent || '',
                navBar: Boolean(document.querySelector('.nav-bar')),
                modeSwitchBtn: Boolean(document.querySelector('.stage-mode-switch')),
                povSwitchBtn: Boolean(document.querySelector('.pov-mode-switch')),
                hotspots: document.querySelectorAll('.hotspot').length,
                openCards: document.querySelectorAll('.spatial-card').length,
                segButtons: document.querySelectorAll('.journey-segmented .seg-btn').length,
                emojiFree: !/[\\u2600-\\u27BF\\u{1F300}-\\u{1FAFF}]/u.test(
                  (document.querySelector('.nav-bar')?.textContent || '') +
                  (document.querySelector('.fx-dock')?.textContent || '')
                ),
              };
            })()"""
        )
        s1 = cdp.screenshot("shot_01_v7_journey_sc01.png")

        # 2. Simulate continuous mouse-wheel scroll into Transition t-01-02 (active walk stride + PortalWarpFX)
        for ratio in (0.04, 0.08, 0.11, 0.135):
            cdp.eval_js(
                f"""(() => {{
                  const sp = document.querySelector('.scroll-spatial-spacer');
                  const span = Math.max(1, (sp ? sp.offsetHeight : 3600) - innerHeight);
                  window.scrollTo({{ top: span * {ratio}, behavior: 'instant' }});
                }})()"""
            )
            cdp.drain(0.18)
        s2 = cdp.screenshot("shot_02_v7_scrub_transition.png")

        # 3. Arrive at Station 03 (Sunset Colonnade) & click 3D MapSKP Prop Hotspot
        cdp.eval_js(
            """(() => {
              const sp = document.querySelector('.scroll-spatial-spacer');
              const span = Math.max(1, (sp ? sp.offsetHeight : 3600) - innerHeight);
              window.scrollTo({ top: span * 0.505, behavior: 'instant' });
            })()"""
        )
        cdp.drain(1.3)
        cdp.eval_js("document.querySelector('.hotspot')?.click()")
        cdp.drain(0.6)
        sc03_state = cdp.eval_js(
            """(() => ({
              journeyTitle: document.querySelector('.journey-title')?.textContent || '',
              openCards: document.querySelectorAll('.spatial-card').length,
              cardTitle: document.querySelector('.spatial-card-title')?.textContent || '',
            }))()"""
        )
        s3 = cdp.screenshot("shot_03_v7_station_sc03_sunset.png")

        # 4. Dismiss card & arrive at Station 04 (Multi-Level Atrium Skybridge)
        cdp.eval_js("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))")
        cdp.eval_js(
            """(() => {
              const sp = document.querySelector('.scroll-spatial-spacer');
              const span = Math.max(1, (sp ? sp.offsetHeight : 3600) - innerHeight);
              window.scrollTo({ top: span * 0.755, behavior: 'instant' });
            })()"""
        )
        cdp.drain(1.2)
        s4 = cdp.screenshot("shot_04_v7_station_sc04_atrium.png")

        # 5. Toggle to 5-Layer Architectural Maquette mode & trigger 5-Layer Explode
        cdp.eval_js("window.scrollTo({ top: 0, behavior: 'instant' })")
        cdp.drain(0.4)
        cdp.eval_js("document.querySelector('.stage-mode-switch')?.click()")
        cdp.drain(1.2)
        cdp.eval_js("document.querySelectorAll('.segmented .seg-btn')[2]?.click()")
        cdp.drain(1.3)
        maquette_state = cdp.eval_js(
            """(() => ({
              hasHeroHeadline: Boolean(document.querySelector('.hero-headline')),
              hotspots: document.querySelectorAll('.hotspot').length,
            }))()"""
        )
        s5 = cdp.screenshot("shot_05_v7_maquette_toggle.png")

        # Switch back to V7 Journey mode, then scroll down to #plugins
        cdp.eval_js("document.querySelector('.stage-mode-switch')?.click()")
        cdp.drain(0.8)

        # 6. Scroll to #plugins (Apple Bento Showcase) & verify 0%-GPU sleep + PDPL opt-in
        cdp.eval_js(
            """(() => {
              const sp = document.querySelector('.scroll-spatial-spacer');
              window.scrollTo({ top: (sp ? sp.offsetHeight : 3600) + 28, behavior: 'instant' });
            })()"""
        )
        cdp.drain(1.1)
        plugins_state = cdp.eval_js(
            """(() => {
              const cb = document.querySelector('.beta-consent-checkbox');
              return {
                canvasSleeping: Boolean(document.querySelector('.webgl-stage-fixed.is-sleeping')),
                dockHidden: Boolean(document.querySelector('.fx-dock.is-hidden')),
                pluginTitles: Array.from(document.querySelectorAll('.plugin-title')).map((el) => el.textContent.trim()),
                hasOsmBadge: (document.querySelector('#plugins')?.textContent || '').includes('OpenStreetMap'),
                betaCheckboxExists: Boolean(cb),
                betaCheckboxUnchecked: Boolean(cb && cb.checked === false),
                renderScenePills: document.querySelectorAll('.bento-scene-pill:not(.is-layer)').length,
                mapGisLayerPills: document.querySelectorAll('.bento-scene-pill.is-layer').length,
                galleryCards: document.querySelectorAll('.gallery-card').length,
                emptyPlaceholders: document.querySelectorAll('.gallery-placeholder').length,
              };
            })()"""
        )
        s6 = cdp.screenshot("shot_06_v7_plugins.png")

        # 6b. Scroll to #gallery Bento Grid
        cdp.eval_js("document.getElementById('gallery')?.scrollIntoView({ behavior: 'instant', block: 'start' })")
        cdp.drain(0.9)
        s6b = cdp.screenshot("shot_06b_v7_gallery.png")

        # 7. Footer Colophon
        cdp.eval_js("window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })")
        cdp.drain(0.9)
        footer_state = cdp.eval_js(
            """(() => ({
              dockHidden: Boolean(document.querySelector('.fx-dock.is-hidden')),
              authorName: document.querySelector('.footer-name')?.textContent || '',
              linksCount: document.querySelectorAll('.footer-link').length,
              sourcesCount: document.querySelectorAll('.footer-source').length,
            }))()"""
        )
        s7 = cdp.screenshot("shot_07_v7_footer.png")

        # 8. Mobile 390x844 V7 Cinematic Journey (1-Pass Lite GPU, 0 floating HTML hotspots, clean layout)
        cdp.call(
            "Emulation.setDeviceMetricsOverride",
            {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True},
        )
        cdp.eval_js("window.scrollTo({ top: 0, behavior: 'instant' })")
        cdp.call("Page.reload")
        cdp.drain(3.8)
        mobile_state = cdp.eval_js(
            """(() => ({
              journeyTitle: document.querySelector('.journey-title')?.textContent || '',
              hotspotsOnMobile: document.querySelectorAll('.hotspot').length,
              segButtons: document.querySelectorAll('.journey-segmented .seg-btn').length,
              mobileHubBtnVisible: Boolean(
                document.querySelector('.nav-mobile-hub-btn') &&
                getComputedStyle(document.querySelector('.nav-mobile-hub-btn')).display !== 'none'
              ),
              overflowX: document.documentElement.scrollWidth > innerWidth,
            }))()"""
        )
        s8 = cdp.screenshot("shot_08_v7_mobile_journey.png")

        # 9. Mobile 390x844 scrolled into #plugins Bento Showcase (0%-GPU sleep)
        cdp.eval_js(
            """(() => {
              const sp = document.querySelector('.scroll-spatial-spacer');
              window.scrollTo({ top: (sp ? sp.offsetHeight : 2400) + 24, behavior: 'instant' });
            })()"""
        )
        cdp.drain(1.0)
        mobile_plugins_state = cdp.eval_js(
            """(() => ({
              canvasSleeping: Boolean(document.querySelector('.webgl-stage-fixed.is-sleeping')),
              overflowX: document.documentElement.scrollWidth > innerWidth,
              pluginCards: document.querySelectorAll('.plugin-bento-card').length,
            }))()"""
        )
        s9 = cdp.screenshot("shot_09_v7_mobile_plugins.png")

        errors = []
        for ev in cdp.events:
            m = ev.get("method")
            p = ev.get("params", {})
            if m == "Runtime.exceptionThrown":
                errors.append({"type": "exception", "detail": p.get("exceptionDetails", {}).get("text", str(p))})
            elif m == "Runtime.consoleAPICalled" and p.get("type") == "error":
                args_txt = " ".join(str(a.get("value") or a.get("description") or "") for a in p.get("args", []))
                errors.append({"type": "console.error", "detail": args_txt})
            elif m == "Log.entryAdded" and p.get("entry", {}).get("level") == "error":
                ent = p.get("entry", {})
                if "favicon.ico" not in (ent.get("url") or ""):
                    errors.append({"type": "log.error", "detail": f"{ent.get('text')} ({ent.get('url')})"})

        summary = {
            "errors_count": len(errors),
            "errors": errors,
            "boot_v7_journey": boot_state,
            "station_03_click": sc03_state,
            "maquette_toggle": maquette_state,
            "plugins_bento": plugins_state,
            "footer": footer_state,
            "mobile_journey": mobile_state,
            "mobile_plugins": mobile_plugins_state,
            "screenshots": [s1, s2, s3, s4, s5, s6, s6b, s7, s8, s9],
        }
        print(json.dumps(summary, indent=2, ensure_ascii=False))
        if (
            errors
            or not boot_state.get("hasBackdropCanvas")
            or not boot_state.get("hasWebglCanvas")
            or boot_state.get("openCards") != 0
            or boot_state.get("hotspots") != 1
            or boot_state.get("segButtons") != 5
            or sc03_state.get("openCards") != 1
            or not maquette_state.get("hasHeroHeadline")
            or not plugins_state.get("canvasSleeping")
            or len(plugins_state.get("pluginTitles", [])) != 2
            or not plugins_state.get("hasOsmBadge")
            or not plugins_state.get("betaCheckboxUnchecked")
            or plugins_state.get("renderScenePills") != 3
            or plugins_state.get("mapGisLayerPills") != 4
            or plugins_state.get("galleryCards") != 6
            or plugins_state.get("emptyPlaceholders") != 0
            or footer_state.get("linksCount") != 6
            or mobile_state.get("hotspotsOnMobile") != 0
            or not mobile_state.get("mobileHubBtnVisible")
            or mobile_state.get("overflowX")
            or not mobile_plugins_state.get("canvasSleeping")
            or mobile_plugins_state.get("overflowX")
        ):
            sys.exit(1)
    finally:
        if cdp:
            cdp.close()
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        shutil.rmtree(PROFILE_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()
