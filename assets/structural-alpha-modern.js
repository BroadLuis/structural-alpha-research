/* Structural Alpha Research — shared modern layer.
   Adds sticky navigation, mobile bottom nav, X share button, freshness badge,
   featured-card breadth sparklines, chart watermarks, breadth-panel
   reading states and library clear/shortcut helpers.
   It never alters study content, data, rankings or charts. */
(function () {
  "use strict";
  var path = location.pathname;
  var depth = path.split("/").filter(Boolean).length;
  var isFile = /\.html?$/.test(path);
  var up = "";
  var levels = isFile ? depth - 1 : depth;
  for (var i = 0; i < levels; i++) up += "../";
  if (!up) up = "./";
  var home = up + "index.html";

  /* ---------- sticky top bar + mobile bottom nav ---------- */
  var bar = document.createElement("div");
  bar.className = "sa-topbar";
  bar.innerHTML =
    '<a class="sa-brand" href="' + home + '">' +
    '<img src="' + up + 'assets/images/structural-alpha-research-avatar.svg" alt="" width="34" height="34">' +
    '<span class="sa-brand-name">Structural Alpha</span></a>' +
    '<nav aria-label="Primary">' +
    '<a href="' + home + '#market-hubs">Universes</a>' +
    '<a class="sa-hide-mobile" href="' + home + '#market-perspectives">Perspectives</a>' +
    '<a href="' + home + '#research">Research library</a>' +
    '<a class="sa-hide-mobile" href="' + up + 'methodology.html">Methodology</a>' +
    '<a class="sa-nav-terminal sa-nav-terminal-desktop" href="https://github.com/BroadLuis/structural-alpha-research/releases/download/terminal-latest/StructuralAlphaTerminal-APP-EN-ES.html" aria-label="Download terminal">Download<span class="sa-terminal-word"> terminal</span></a>' +
    '<a class="sa-nav-terminal sa-nav-terminal-mobile" href="https://structural-alpha-terminal-pwa.pages.dev/" aria-label="Open mobile app">Open mobile app</a>' +
    '<a class="sa-nav-manual" href="https://structuralalpharesearch.net/manual/" aria-label="Terminal manual">Manual</a>' +
    '<a href="https://x.com/BroadLuis" target="_blank" rel="noopener noreferrer">@BroadLuis</a>' +
    '<button type="button" class="sa-theme-btn" id="sa-theme-btn" aria-label="Toggle color theme">Theme</button>' +
    "</nav>";
  document.body.insertBefore(bar, document.body.firstChild);

  var bottom = document.createElement("nav");
  bottom.className = "sa-bottomnav";
  bottom.setAttribute("aria-label", "Mobile");
  bottom.innerHTML =
    '<a href="' + home + '">Home</a>' +
    '<a href="' + home + '#market-hubs">Universes</a>' +
    '<a href="' + home + '#research">Library</a>' +
    '<a class="sa-nav-terminal sa-nav-terminal-mobile" href="https://structural-alpha-terminal-pwa.pages.dev/" aria-label="Open mobile app">Open mobile app</a>' +
    '<a class="sa-nav-manual" href="https://structuralalpharesearch.net/manual/" aria-label="Terminal manual">Manual</a>' +
    '<a href="https://x.com/BroadLuis" target="_blank" rel="noopener noreferrer">X</a>';
  document.body.appendChild(bottom);

  /* Theme: delegate to the page's own toggle when it exists (keeps its
     persistence), otherwise toggle data-theme ourselves. */
  document.getElementById("sa-theme-btn").addEventListener("click", function () {
    var legacy = document.getElementById("theme-toggle");
    if (legacy) { legacy.click(); return; }
    var root = document.documentElement;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("sa-theme", next); } catch (e) {}
  });
  if (!document.getElementById("theme-toggle")) {
    try {
      var saved = localStorage.getItem("sa-theme");
      if (saved) document.documentElement.setAttribute("data-theme", saved);
    } catch (e) {}
  }

  /* ---------- freshness badge + share on X ---------- */
  var h1 = document.querySelector("h1");
  var isStudy = /\/(studies|perspectives)\//.test(path);
  function fmtDate(iso) {
    var d = new Date(iso + "T00:00:00Z");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  }
  if (h1 && isStudy) {
    var m = path.match(/(\d{4}-\d{2}-\d{2})/);
    var row = document.createElement("div");
    row.className = "sa-meta-row";
    if (m) {
      var fresh = document.createElement("span");
      fresh.className = "sa-fresh";
      fresh.textContent = "Published " + fmtDate(m[1]);
      row.appendChild(fresh);
    }
    var canonical = document.querySelector('link[rel="canonical"]');
    var url = canonical ? canonical.href : location.href.split("#")[0];
    var title = h1.textContent.trim().replace(/\s+/g, " ");
    var share = document.createElement("a");
    share.className = "sa-share-x";
    share.href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) +
      "&url=" + encodeURIComponent(url);
    share.target = "_blank";
    share.rel = "noopener noreferrer";
    share.setAttribute("aria-label", "Share this study on X");
    share.textContent = "Share on X";
    row.appendChild(share);
    h1.insertAdjacentElement("afterend", row);
  } else if (h1 && depth >= 1 && !isFile || h1 && /\/index\.html$/.test(path) && depth >= 2) {
    /* Universe hub: latest dated study linked from the page. */
    var dates = [];
    document.querySelectorAll('a[href*="studies/"],a[href*="perspectives/"]').forEach(function (a) {
      var mm = a.getAttribute("href").match(/(\d{4}-\d{2}-\d{2})/);
      if (mm) dates.push(mm[1]);
    });
    if (dates.length) {
      dates.sort();
      var badge = document.createElement("div");
      badge.className = "sa-meta-row";
      badge.innerHTML = '<span class="sa-fresh">Latest study · ' + fmtDate(dates[dates.length - 1]) + "</span>";
      h1.insertAdjacentElement("afterend", badge);
    }
  }


  /* ---------- chart watermark: signature on every chart ----------
     Overlay sits in a strip reserved below the chart content (CSS adds
     padding), so it never covers data, axes or labels. Future studies get
     it automatically as long as charts use figure/div chart containers and
     the page loads this layer. */
  var chartSel = "figure.chart,figure.data-chart,figure.research-figure,figure.comparison," +
    "figure.plot,figure.mini-chart,figure.technical,figure.graph,figure.breadth-figure," +
    "figure.chart-figure,div.chart,div.graph,div.barplot,div.mini-chart";
  document.querySelectorAll(chartSel).forEach(function (el) {
    if (el.closest(".sa-watermarked") || el.querySelector(".sa-watermark")) return;
    if (el.classList.contains("sa-spark")) return;
    el.classList.add("sa-watermarked");
    var wm = document.createElement("span");
    wm.className = "sa-watermark";
    wm.setAttribute("aria-hidden", "true");
    wm.textContent = "structuralalpharesearch.net";
    el.appendChild(wm);
  });

  /* ---------- featured-card breadth sparklines (homepage) ----------
     Series are the published MA200-breadth polylines from each study's own
     Figure 2, normalized at build time. No values are invented. */
  var SPARKS = {"studies/2026-12-21-copper/index.html": {"points": [0.881, 0.74, 0.628, 0.624, 0.751, 0.703, 0.676, 0.617, 0.454, 0.352, 0.322, 0.311, 0.211, 0.255, 0.333, 0.292, 0.455, 0.51, 0.494, 0.571, 0.359, 0.424, 0.444, 0.572, 0.499, 0.658, 0.661, 0.621, 0.632, 0.532, 0.577, 0.461, 0.677, 0.505, 0.548, 0.433, 0.38, 0.322, 0.269, 0.269, 0.226, 0.196, 0.193, 0.076, 0.086, 0.096, 0.137, 0.094, 0.074, 0.052, 0.0, 0.021, 0.031, 0.083, 0.354, 0.177, 0.208, 0.187, 0.221, 0.406, 0.485, 0.567, 0.536, 0.392, 0.299, 0.361, 0.495, 0.633, 0.835, 0.844, 0.927, 0.927], "label": "MA200 breadth history \u00b7 now 10.00% above MA200"}, "studies/2026-12-19-energy/index.html": {"points": [0.533, 0.371, 0.447, 0.491, 0.618, 0.479, 0.421, 0.231, 0.225, 0.255, 0.32, 0.33, 0.495, 0.358, 0.261, 0.305, 0.457, 0.466, 0.684, 0.612, 0.59, 0.678, 0.583, 0.476, 0.627, 0.571, 0.406, 0.615, 0.59, 0.785, 0.671, 1.0, 0.889, 0.87, 0.757, 0.732, 0.539, 0.614, 0.604, 0.641, 0.461, 0.461, 0.455, 0.554, 0.386, 0.326, 0.326, 0.221, 0.345, 0.252, 0.104, 0.055, 0.086, 0.043, 0.0, 0.068, 0.049, 0.043, 0.055, 0.117, 0.301, 0.22, 0.25, 0.177, 0.22, 0.281, 0.44, 0.373, 0.293, 0.832, 0.695, 0.829], "label": "MA200 breadth history \u00b7 now 23.83% above MA200"}, "perspectives/2026-12-19-msci-acwi/index.html": {"points": [0.394, 0.216, 0.287, 0.237, 0.22, 0.146, 0.0, 0.052, 0.068, 0.009, 0.177, 0.436, 0.552, 0.628, 0.867, 0.78, 0.697, 0.889, 0.818, 0.699, 0.476, 1.0, 0.668, 0.547, 0.825, 0.832], "label": "MA200 breadth history \u00b7 now 46.52% above MA200"}};
  function sparkSvg(points, label) {
    var w = 260, h = 44, pad = 3;
    var pts = points.map(function (p, idx) {
      var x = pad + (w - 2 * pad) * idx / (points.length - 1);
      var y = pad + (h - 2 * pad) * p;
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    return '<figure class="sa-spark"><svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' +
      label + '" preserveAspectRatio="none">' +
      '<polyline points="' + pts + '" fill="none" stroke="#a58147" stroke-width="2" stroke-linejoin="round"/></svg>' +
      "<figcaption>" + label + "</figcaption></figure>";
  }
  function decorateFeatured() {
    document.querySelectorAll("#featured-studies .featured-card").forEach(function (card) {
      if (card.querySelector(".sa-spark")) return;
      var link = card.querySelector("h3 a");
      if (!link) return;
      var href = link.getAttribute("href");
      var data = SPARKS[href];
      if (!data) return;
      var holder = document.createElement("div");
      holder.innerHTML = sparkSvg(data.points, data.label);
      var desc = card.querySelector("p");
      if (desc) desc.insertAdjacentElement("beforebegin", holder.firstChild);
      else card.appendChild(holder.firstChild);
    });
  }
  var featured = document.getElementById("featured-studies");
  if (featured) {
    decorateFeatured();
    new MutationObserver(decorateFeatured).observe(featured, { childList: true });
  }

  /* ---------- library helpers: clear button + "/" shortcut ---------- */
  var search = document.getElementById("search");
  var universe = document.getElementById("universe");
  if (search && universe) {
    var clear = document.createElement("button");
    clear.type = "button";
    clear.className = "sa-clear";
    clear.textContent = "Clear";
    clear.setAttribute("aria-label", "Clear search and filters");
    clear.addEventListener("click", function () {
      search.value = "";
      universe.value = "";
      search.dispatchEvent(new Event("input", { bubbles: true }));
      universe.dispatchEvent(new Event("change", { bubbles: true }));
      search.focus();
    });
    universe.insertAdjacentElement("afterend", clear);
    document.addEventListener("keydown", function (e) {
      var tag = (document.activeElement || {}).tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        search.focus();
      }
    });
  }

  /* ---------- breadth panel: figures from assets/breadth-panel.json ----------
     Weekly update = edit that JSON only (values from the global scanner
     analysis). Static cards in index.html are the no-JS/fetch fallback. */
  /* Reading state rules (also published in methodology.html#reading-states):
     Confirmed uptrend: breadth >= 50% and signed volume >= 55%.
     Early repair: breadth < 35% and signed volume >= 55%.
     Deterioration: signed volume < 45%, or breadth >= 50% with volume < 50%.
     Repair in progress (only within former No clear signal): breadth >= 35% and < 50%, signed volume >= 50%, breadth up versus two weeks earlier and signed volume up at least 5pp versus two weeks earlier. Otherwise: No clear signal. Descriptive, not a recommendation. */
  function readingState(ma, vol, maChange2w, volChange2w) {
    if (ma >= 50 && vol >= 55) return ["confirmed", "Confirmed uptrend"];
    if (ma < 35 && vol >= 55) return ["repair", "Early repair"];
    if (vol < 45 || (ma >= 50 && vol < 50)) return ["deterioration", "Deterioration"];
    if (ma >= 35 && ma < 50 && vol >= 50 && maChange2w > 0 && volChange2w >= 5) return ["repair-progress", "Repair in progress"];
    return ["neutral", "No clear signal"];
  }
  var panelGrid = document.getElementById("breadth-panel-grid");
  if (panelGrid && window.fetch) {
    var esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    };
    fetch(up + "assets/breadth-panel.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        if (!data || !Array.isArray(data.universes) || !data.universes.length) return;
        panelGrid.innerHTML = data.universes.map(function (u) {
          var ma = Number(u.above_ma200_pct), vol = Number(u.positive_signed_volume_pct);
          if (!isFinite(ma) || !isFinite(vol)) return "";
          ma = Math.max(0, Math.min(100, ma)); vol = Math.max(0, Math.min(100, vol));
          return '<article class="sa-uni"><h3><a href="' + esc(u.hub || "#") + '">' + esc(u.name) + "</a></h3>" +
            '<span class="sa-uni-date">Data through ' + esc(data.data_through || "") + "</span><br>" +
            '<span class="sa-state sa-state-' + readingState(ma, vol, u.breadth_change_2w_pp, u.signed_volume_change_2w_pp)[0] + '">' + readingState(ma, vol, u.breadth_change_2w_pp, u.signed_volume_change_2w_pp)[1] + "</span>" +
            '<div class="sa-metric"><div class="sa-metric-head"><span>Above MA200</span><strong>' + ma.toFixed(2) + "%</strong></div>" +
            '<div class="sa-bar"><i style="width:' + ma.toFixed(2) + '%"></i></div></div>' +
            '<div class="sa-metric"><div class="sa-metric-head"><span>Positive signed volume</span><strong>' + vol.toFixed(2) + "%</strong></div>" +
            '<div class="sa-bar sa-bar-vol"><i style="width:' + vol.toFixed(2) + '%"></i></div></div>' +
            '<p style="margin:10px 0 0;font-size:.85rem"><a href="' + esc(u.source || "#") + '">' +
            esc(u.source_label || "Latest study →") + "</a></p></article>";
        }).join("");
      })
      .catch(function () { /* keep static fallback cards */ });
  }
})();
