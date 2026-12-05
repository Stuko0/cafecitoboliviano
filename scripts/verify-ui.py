#!/usr/bin/env python3
"""Verificación de interfaz de Cafecito Boliviano (sitio público y panel).

Uso:
    python3 scripts/verify-ui.py                      # contra el preview local
    python3 scripts/verify-ui.py https://dominio.com  # contra producción

Requiere Playwright con Chromium instalado. Devuelve código de salida 1 si
alguna comprobación falla.
"""

import json
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:4330"

results = []
console_errors = []
page_errors = []


def check(name, ok, detail=""):
    results.append({"name": name, "ok": bool(ok), "detail": str(detail)[:160]})


def login(page):
    page.goto(BASE + "/admin/", wait_until="networkidle")
    page.wait_for_timeout(600)
    if page.locator("input[type=email]").count():
        page.fill("input[type=email]", "editor@cafeboliviano.com")
    elif page.locator("input[type=text]").count():
        page.fill("input[type=text]", "editor@cafeboliviano.com")
    if page.locator("input[type=password]").count():
        page.fill("input[type=password]", "demostracion")
    buttons = page.locator("button")
    for i in range(buttons.count()):
        text = (buttons.nth(i).inner_text() or "").strip().lower()
        if any(key in text for key in ("entrar", "ingresar", "acceder")):
            buttons.nth(i).click()
            break
    page.wait_for_timeout(900)


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(m.text[:200]) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)[:200]))

        # ---------------- rutas
        for path, expected in [
            ("/", 200),
            ("/2026/12/resumen-noticias-cafe-5-diciembre-2026/", 200),
            ("/categoria/caficultura/", 200),
            ("/seccion/tostado/", 200),
            ("/author/valentina-ayala/", 200),
            ("/buscar/", 200),
            ("/empleos/", 200),
            ("/eventos/", 200),
            ("/contacto/", 200),
            ("/anunciate/", 200),
            ("/boletin/", 200),
            ("/nosotros/", 200),
            ("/privacidad/", 200),
            ("/admin/", 200),
            ("/no-existe/", 404),
        ]:
            status = page.request.get(BASE + path).status
            check(f"ruta {path}", status == expected, status)

        # ---------------- público
        page.goto(BASE + "/", wait_until="networkidle")
        check("inicio: secciones", page.locator("h2").count() >= 8, page.locator("h2").count())
        check("inicio: tarjetas", page.locator(".card").count() >= 9, page.locator(".card").count())
        check("inicio: tiles", page.locator(".tile").count() == 4, page.locator(".tile").count())

        # menú desplegable de tres niveles
        item = page.locator("nav .mainnav__list > li").nth(1)
        item.hover()
        page.wait_for_timeout(300)
        sub = item.locator(".dropdown > li").first
        sub.hover()
        page.wait_for_timeout(300)
        menu = page.evaluate("""() => {
            const li = document.querySelectorAll('nav .mainnav__list > li')[1];
            const d3 = li.querySelector('.dropdown > li > .dropdown');
            if (!d3) return null;
            const as = Array.from(d3.querySelectorAll('a'));
            return {
                total: as.length,
                vacios: as.filter(a => !a.textContent.trim()).length,
                hrefs: as.filter(a => !/^\/categoria\/[a-z0-9-]+\/$/.test(a.getAttribute('href') || '')).length,
                visible: getComputedStyle(d3).visibility === 'visible',
            };
        }""")
        check("menú: tercer nivel visible", bool(menu) and menu["visible"], menu)
        check("menú: tercer nivel con textos", bool(menu) and menu["vacios"] == 0, menu)
        check("menú: enlaces de categoría válidos", bool(menu) and menu["hrefs"] == 0, menu)

        # grid de secciones del inicio
        stacks = page.locator(".stack-list .compact-card").count()
        check("inicio: tarjetas compactas en las secciones", stacks >= 6, stacks)
        heights = page.evaluate("""() => Array.from(document.querySelectorAll('.section-group .card-grid > .section-group__col')).map(c => Math.round(c.getBoundingClientRect().height))""")
        check("inicio: columnas parejas", bool(heights) and (max(heights) - min(heights)) <= 160, heights)

        # alineación del inicio
        align = page.evaluate("""() => Array.from(document.querySelectorAll('.section-group')).map(g => {
            const heads = Array.from(g.querySelectorAll('.block-title')).map(h => Math.round(h.getBoundingClientRect().height));
            const tops = Array.from(g.querySelectorAll('.card__media')).slice(0, 3).map(m => Math.round(m.getBoundingClientRect().top));
            return { heads, tops };
        })""")
        check("inicio: encabezados de columna alineados", all(max(s["heads"]) - min(s["heads"]) <= 4 for s in align), [s["heads"] for s in align])
        check("inicio: portadas alineadas entre columnas", all(len(s["tops"]) < 2 or max(s["tops"]) - min(s["tops"]) <= 4 for s in align), [s["tops"] for s in align])

        # marca
        check("marca: título", "Café Posdata" in page.title(), page.title())
        check("marca: logotipo", page.evaluate("() => { const i = document.querySelector('.masthead__brand img'); return i ? i.naturalWidth > 0 : false; }"))
        check("marca: masthead oscuro", page.evaluate("() => getComputedStyle(document.querySelector('.masthead')).backgroundColor") == "rgb(16, 16, 32)")
        check("marca: tipografía de titulares", "Playfair" in page.evaluate("() => getComputedStyle(document.querySelector('.block-title h2')).fontFamily"))
        check("marca: tipografía de cuerpo", "Raleway" in page.evaluate("() => getComputedStyle(document.body).fontFamily"))

        # artículo
        page.goto(BASE + "/2026/12/resumen-noticias-cafe-5-diciembre-2026/", wait_until="networkidle")
        check("artículo: título", page.locator("article h1").count() == 1)
        check("artículo: puntos clave", page.locator(".takeaways").count() >= 1)
        check("artículo: caja de autor", page.locator(".author-box").count() == 1)
        check("artículo: relacionados", page.locator(".related-posts .card").count() >= 3)
        check("artículo: comentarios", page.locator("[data-comments]").count() == 1)
        check("artículo: columna sin estirar", page.evaluate("() => { const a = document.querySelector('.widget-area'); const c = document.querySelector('.content-area'); return a.getBoundingClientRect().height < c.getBoundingClientRect().height; }"))

        # ---------------- columna plegable y panel superpuesto
        page.evaluate("() => localStorage.removeItem('cb_sidebar_folded')")
        page.reload(wait_until="networkidle")
        check("columna: visible por defecto", page.evaluate("() => getComputedStyle(document.querySelector('.widget-area')).display") != "none")
        check("columna: disparador oculto", page.evaluate("() => getComputedStyle(document.querySelector('.sidebar-trigger-wrap')).display") == "none")

        page.click("[data-sidebar-fold]")
        page.wait_for_timeout(300)
        trigger = page.evaluate("() => { const t = document.querySelector('.sidebar-trigger'); return { pos: getComputedStyle(t).position, col: getComputedStyle(document.querySelector('.widget-area')).display }; }")
        tab = page.evaluate("""() => {
            const t = document.querySelector('.sidebar-trigger');
            const r = t.getBoundingClientRect();
            return { pos: getComputedStyle(t).position, writing: getComputedStyle(t).writingMode,
                     right: Math.round(window.innerWidth - r.right), centro: Math.round(r.top + r.height / 2),
                     vh: window.innerHeight, ancho: Math.round(r.width) };
        }""")
        check("columna: pestaña fija al borde derecho", tab["pos"] == "fixed" and tab["right"] == 0, tab)
        check("columna: pestaña vertical centrada", tab["writing"] == "vertical-rl" and abs(tab["centro"] - tab["vh"] / 2) <= 12, tab)
        check("columna: pestaña discreta", 30 <= tab["ancho"] <= 60, tab["ancho"])
        franja = page.evaluate("""() => {
            const w = document.querySelector('.sidebar-trigger-wrap');
            const b = document.querySelector('.sidebar-trigger');
            return { altoWrap: Math.round(w.getBoundingClientRect().height), posBoton: getComputedStyle(b).position };
        }""")
        check("columna: sin franja blanca", franja["altoWrap"] <= 1, franja)
        check("columna: plegada oculta", trigger["col"] == "none", trigger["col"])

        copy_trigger = page.evaluate("() => document.querySelector('[data-sidebar-open]').textContent.trim().toLowerCase()")
        check("columna: el disparador dice menú", "menú" in copy_trigger, copy_trigger)

        page.evaluate("() => window.scrollTo(0, 0)")
        page.click("[data-sidebar-open]")
        page.wait_for_timeout(400)
        drawer = page.evaluate("""() => {
            const a = document.querySelector('.widget-area');
            const s = document.querySelector('.sidebar-scrim');
            const r = a.getBoundingClientRect();
            const centro = document.elementFromPoint(300, 300);
            return {
                open: document.body.classList.contains('is-drawer-open'),
                pos: getComputedStyle(a).position,
                width: Math.round(r.width),
                right: Math.round(window.innerWidth - r.right),
                opacity: getComputedStyle(s).opacity,
                centro: centro ? centro.className.toString() : '',
                overflow: getComputedStyle(document.body).overflow,
            };
        }""")
        check("panel: superpuesto", drawer["open"] and drawer["pos"] == "fixed", drawer["pos"])
        check("panel: ancho y borde", 340 <= drawer["width"] <= 420 and drawer["right"] <= 2, drawer)
        check("panel: fondo oscurece el contenido", drawer["opacity"] == "1" and "sidebar-scrim" in drawer["centro"], drawer["opacity"])
        check("panel: sin scroll detrás", drawer["overflow"] == "hidden", drawer["overflow"])

        page.click(".sidebar-scrim", position={"x": 200, "y": 300})
        page.wait_for_timeout(350)
        check("panel: cierra con el fondo", page.evaluate("() => document.body.classList.contains('is-drawer-open')") is False)

        page.click("[data-sidebar-open]")
        page.wait_for_timeout(300)
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        check("panel: cierra con Escape", page.evaluate("() => document.body.classList.contains('is-drawer-open')") is False)

        page.click("[data-sidebar-open]")
        page.wait_for_timeout(300)
        page.click("[data-drawer-close]")
        page.wait_for_timeout(300)
        check("panel: cierra con el botón", page.evaluate("() => document.body.classList.contains('is-drawer-open')") is False)

        page.reload(wait_until="networkidle")
        check("panel: estado plegado persiste", page.evaluate("() => getComputedStyle(document.querySelector('.widget-area')).display") == "none")
        check("panel: disparador sigue visible", page.evaluate("() => getComputedStyle(document.querySelector('.sidebar-trigger-wrap')).display") != "none")

        # ---------------- búsqueda, empleos, eventos, contacto
        page.goto(BASE + "/buscar/?q=caranavi", wait_until="networkidle")
        page.wait_for_timeout(500)
        check("búsqueda: resultados", page.locator(".post-row").count() >= 1, page.locator(".post-row").count())

        page.goto(BASE + "/empleos/", wait_until="networkidle")
        before = page.locator(".job-row").count()
        page.select_option("#job-cat", "Barismo")
        page.wait_for_timeout(300)
        after = page.locator(".job-row").count()
        check("empleos: filtro por categoría", 0 < after < before, f"{before}->{after}")

        page.goto(BASE + "/anunciate/", wait_until="networkidle")
        sizes = page.evaluate("""() => Array.from(document.querySelectorAll('.btn-row a.btn')).map(a => { const r = a.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })""")
        check("anunciate: botones con tamaño de botón", bool(sizes) and all(w > 140 and h >= 34 for w, h in sizes), sizes)

        page.goto(BASE + "/eventos/", wait_until="networkidle")
        check("eventos: listado", page.locator(".event-row").count() >= 5, page.locator(".event-row").count())

        page.goto(BASE + "/contacto/", wait_until="networkidle")
        page.fill("#c-name", "Prueba")
        page.fill("#c-email", "prueba@correo.bo")
        page.fill("#c-message", "Mensaje de prueba")
        page.click("form[data-contact-form] button[type=submit]")
        page.wait_for_timeout(300)
        check("contacto: confirmación", page.locator("[data-contact-status]").first.is_visible())

        # ---------------- panel
        login(page)
        check("panel: acceso", page.locator(".adm-shell, .adm-sidebar").count() > 0)

        for route in ["#/inicio", "#/articulos", "#/paginas", "#/categorias", "#/etiquetas", "#/autores", "#/medios", "#/comentarios", "#/empleos", "#/eventos", "#/boletin", "#/publicidad", "#/mensajes", "#/ajustes"]:
            page.goto(BASE + "/admin/" + route, wait_until="domcontentloaded")
            page.wait_for_timeout(420)
            heading = page.locator(".adm-page-head h1").first
            title = heading.inner_text().strip() if heading.count() else ""
            size = len(page.locator(".adm-main").first.inner_text()) if page.locator(".adm-main").count() else 0
            check(f"panel {route}", bool(title) and size > 120, f"{title} / {size}")

        page.goto(BASE + "/admin/#/inicio", wait_until="domcontentloaded")
        page.wait_for_timeout(700)
        pct = page.evaluate("""() => {
            const card = Array.from(document.querySelectorAll('.adm-card')).find(c => (c.innerText || '').includes('Dispositivos'));
            return card ? (card.innerText.match(/\\d+%/g) || []).length : -1;
        }""")
        check("panel: donut sin duplicados", pct == 3, f"porcentajes={pct}")

        legends = page.evaluate("""() => {
            const card = Array.from(document.querySelectorAll('.adm-card')).find(c => (c.innerText || '').includes('Dispositivos'));
            return card ? card.querySelectorAll('.adm-donut-legend').length : -1;
        }""")
        check("panel: una sola leyenda", legends == 1, legends)

        grids = page.evaluate("""() => Array.from(document.querySelectorAll('.adm-grid-4, .adm-grid-main, .adm-grid-2')).map(el => { const s = getComputedStyle(el); return [s.gap, s.marginBottom, s.display]; })""")
        check("panel: rejillas uniformes", all(g == ["16px", "16px", "grid"] for g in grids), grids)

        spacing = page.evaluate("""() => {
            const wrap = document.querySelector('.adm-main > div');
            const kids = Array.from(wrap.children).filter(el => el.getBoundingClientRect().height > 0);
            return kids.slice(1).map((el, i) => Math.round(el.getBoundingClientRect().top - kids[i].getBoundingClientRect().bottom));
        }""")
        check("panel: bloques con separación pareja", bool(spacing) and all(14 <= s <= 18 for s in spacing), spacing)

        page.goto(BASE + "/admin/#/articulos/nuevo", wait_until="domcontentloaded")
        page.wait_for_timeout(600)
        if page.locator("#post-title").count():
            page.fill("#post-title", "Artículo de verificación")
            page.wait_for_timeout(200)
            slug = page.input_value("#post-slug")
            check("panel: enlace automático", "articulo-de-verificacion" in slug, slug)
            page.locator(".adm-sticky-actions button").filter(has_text="Guardar").first.click()
            page.wait_for_timeout(700)
            check("panel: guardado", page.locator(".adm-table tbody tr").count() >= 1)

        # ---------------- móvil
        mobile = browser.new_context(viewport={"width": 390, "height": 844}).new_page()
        mobile.goto(BASE + "/", wait_until="networkidle")
        check("móvil: menú colapsado", mobile.locator("[data-nav-toggle]").is_visible())
        mobile.click("[data-nav-toggle]")
        mobile.wait_for_timeout(300)
        check("móvil: menú abierto", mobile.locator(".mainnav__list.is-open").count() == 1)

        mobile.evaluate("() => localStorage.setItem('cb_sidebar_folded', '1')")
        mobile.reload(wait_until="networkidle")
        mobile.click("[data-sidebar-open]")
        mobile.wait_for_timeout(400)
        width = mobile.evaluate("() => Math.round(document.querySelector('.widget-area').getBoundingClientRect().width)")
        check("móvil: panel dentro de la pantalla", 0 < width <= 360, width)
        mobile.click(".sidebar-scrim", position={"x": 20, "y": 300})
        mobile.wait_for_timeout(350)
        check("móvil: cierra con el fondo", mobile.evaluate("() => document.body.classList.contains('is-drawer-open')") is False)

        browser.close()

    failed = [r for r in results if not r["ok"]]
    for item in results:
        print(("OK   " if item["ok"] else "FALLA") + "  " + item["name"] + ("  " + item["detail"] if item["detail"] else ""))
    print()
    print(json.dumps({
        "base": BASE,
        "checks": len(results),
        "failed": len(failed),
        "console_errors": console_errors[:5],
        "page_errors": page_errors[:5],
    }, ensure_ascii=False))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
