#!/usr/bin/env python3
"""
LandingStudio E2E Real-Browser Test Suite (Playwright + Chrome)
Verifies:
  1. Drag Starter Section ('Khối' tab) onto Canvas
  2. Drag 'Section' block ('Block' tab) onto Canvas
  3. Drag regular block ('Tiêu đề') onto Canvas
  4. Drag & reorder directly inside 'Layer' tab
  5. Undo (Meta+z), Redo (Meta+Shift+z), Duplicate (Meta+d)
  6. Zero uncaught page errors
Usage:
  python3 scripts/e2e-editor.py                           # starts local vite preview
  python3 scripts/e2e-editor.py https://landing.takiuni.com  # tests live deployment
"""
import os
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def drag_between(page, sx, sy, tx, ty, steps=16):
    page.mouse.move(sx, sy)
    page.mouse.down()
    for step in range(1, steps + 1):
        page.mouse.move(sx + (tx - sx) * step / steps, sy + (ty - sy) * step / steps)
        time.sleep(0.02)
    time.sleep(0.1)
    page.mouse.up()
    time.sleep(0.35)


def run_suite(base_url: str):
    launch_kwargs = {"headless": True}
    if os.path.exists(CHROME_PATH):
        launch_kwargs["executable_path"] = CHROME_PATH

    with sync_playwright() as p:
        browser = p.chromium.launch(**launch_kwargs)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        errors = []
        page.on("pageerror", lambda e: errors.append(f"[PAGEERROR] {e}"))

        page.goto(f"{base_url}/dashboard", wait_until="networkidle", timeout=25000)
        time.sleep(0.8)

        # Dismiss onboarding modal if visible
        skip_btn = page.locator("button:has-text('Bỏ qua'), button:has-text('Đóng')")
        if skip_btn.count() > 0:
            try:
                skip_btn.first.click(timeout=1000)
            except Exception:
                pass

        # Open first project in Visual Editor
        page.locator("a[href*='/editor/'], button:has-text('Chỉnh sửa'), button:has-text('Thiết kế')").first.click()
        time.sleep(1.3)
        print(f"Editor URL: {page.url}")

        def get_state():
            return page.evaluate("""() => {
                const canvas = document.querySelector('[data-ls-canvas="true"]');
                if (!canvas) return { total: -1, root: -1, rootIds: [] };
                const rootDrop = canvas.firstElementChild;
                const rootChildren = rootDrop ? Array.from(rootDrop.children) : [];
                return {
                    total: canvas.querySelectorAll('[data-ls-node-id]').length,
                    root: rootChildren.length,
                    rootIds: rootChildren.map(el => el.getAttribute('data-ls-node-id')).filter(Boolean),
                };
            }""")

        s0 = get_state()
        print("0. Initial:", s0["total"], "nodes |", s0["root"], "sections")
        assert s0["root"] > 0, "Expected non-empty template"

        canvas_box = page.locator('[data-ls-canvas="true"]').bounding_box()
        tx, ty = canvas_box["x"] + canvas_box["width"] / 2, 320

        # 1. Drag Starter Section from 'Khối' tab
        card = page.locator("aside .cursor-grab").first
        box = card.bounding_box()
        drag_between(page, box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, tx, ty)
        s1 = get_state()
        assert s1["root"] == s0["root"] + 1, f"Test 1 failed: {s1}"
        print("  ✓ Test 1: Drag Starter Section ->", s1["root"], "sections")

        # 2. Drag 'Section' from 'Block' tab
        page.locator("aside button:has-text('Block')").click()
        time.sleep(0.25)
        b_sec = page.locator("aside .cursor-grab:has-text('Section')").first
        bbox = b_sec.bounding_box()
        drag_between(page, bbox["x"] + bbox["width"] / 2, bbox["y"] + bbox["height"] / 2, tx, ty)
        s2 = get_state()
        assert s2["root"] == s1["root"] + 1, f"Test 2 failed: {s2}"
        print("  ✓ Test 2: Drag Block 'Section' ->", s2["root"], "sections")

        # 3. Drag regular Block ('Tiêu đề')
        b_hd = page.locator("aside .cursor-grab:has-text('Tiêu đề')").first
        hbox = b_hd.bounding_box()
        drag_between(page, hbox["x"] + hbox["width"] / 2, hbox["y"] + hbox["height"] / 2, tx, ty)
        s3 = get_state()
        assert s3["total"] == s2["total"] + 1, f"Test 3 failed: {s3}"
        print("  ✓ Test 3: Drag Block 'Tiêu đề' ->", s3["total"], "nodes")

        # 4. Drag & Reorder directly inside 'Layer' tab
        page.locator("aside button:has-text('Layer')").click()
        time.sleep(0.3)
        first_root_id = s3["rootIds"][0]
        second_root_id = s3["rootIds"][1]
        h1 = page.locator(f'[data-layer-node-id="{first_root_id}"] button[title="Kéo thả để đổi thứ tự Layer"]').first
        r2 = page.locator(f'[data-layer-node-id="{second_root_id}"]').first
        h1_box = h1.bounding_box()
        r2_box = r2.bounding_box()
        assert h1_box and r2_box, "Layer drag handles not visible"
        drag_between(
            page,
            h1_box["x"] + h1_box["width"] / 2,
            h1_box["y"] + h1_box["height"] / 2,
            r2_box["x"] + 60,
            r2_box["y"] + 12,
        )
        s4 = get_state()
        assert s4["rootIds"][0] != first_root_id or s4["rootIds"][1] == first_root_id, (
            f"Test 4 Layer drag reorder failed: before={s3['rootIds'][:3]} after={s4['rootIds'][:3]}"
        )
        print("  ✓ Test 4: Layer Tab Drag Reorder -> order updated cleanly")

        # 5. Undo / Redo / Duplicate
        page.keyboard.press("Meta+z")
        time.sleep(0.2)
        s5_undo = get_state()
        assert s5_undo["rootIds"][0] == first_root_id, "Test 5a Undo failed"

        page.keyboard.press("Meta+Shift+z")
        time.sleep(0.2)
        s5_redo = get_state()
        assert s5_redo["rootIds"][0] != first_root_id, "Test 5b Redo failed"

        # Click first layer row header (not nested child) to select root section then Duplicate
        page.locator(f'[data-layer-node-id="{s5_redo["rootIds"][0]}"] > div').first.click()
        time.sleep(0.15)
        page.keyboard.press("Meta+d")
        time.sleep(0.25)
        s5_dup = get_state()
        assert s5_dup["root"] == s5_redo["root"] + 1, f"Test 5c Duplicate failed: {s5_dup}"
        print("  ✓ Test 5: Undo, Redo & Duplicate verified")

        assert len(errors) == 0, f"Uncaught browser page errors: {errors}"
        print(f"✅ ALL E2E BROWSER TESTS PASSED ON {base_url} (0 errors)!")
        browser.close()


def main():
    if len(sys.argv) > 1:
        run_suite(sys.argv[1].rstrip("/"))
        return

    proc = subprocess.Popen(
        ["pnpm", "--dir", os.path.join(ROOT_DIR, "apps/web"), "preview", "--port", "4185", "--host", "127.0.0.1"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    time.sleep(2.0)
    try:
        run_suite("http://127.0.0.1:4185")
    finally:
        proc.terminate()


if __name__ == "__main__":
    main()
