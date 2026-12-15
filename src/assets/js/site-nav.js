window.mmLogoErr=function(i){if(!i.dataset.b&&i.dataset.backup){i.dataset.b=1;i.src=i.dataset.backup;return}var n=i.nextElementSibling;if(n&&n.classList.contains("mm-fb")){i.style.display="none";n.style.display="inline"}else{i.replaceWith(document.createTextNode(" × MoMAG"))}};
/*
  EIC × MoMAG — shared top navigation.
  Included as the very first tag in <body> on every page:
    <script src="../assets/js/site-nav.js"></script>
  Nav: Home | Calculators (menu) | Support (menu), plus the dark/light toggle.

  Menus use the simple disclosure pattern: a button with aria-expanded that
  shows a list of links. Pointer users can also hover to open a menu.
    Enter / Space / Click   open or close
    Arrow Down              open and move to the first link; then Up / Down / Home / End
    Escape                  close and return focus to the button
    Tab out                 close

  Also adds a favicon (generated SVG, no file needed), highlights the
  current page, and adds the copyright + version footer at the very bottom
  of every page (see "footer" near the end of this file; to release a new
  version, change only the VERSION line). Pair with the inline theme-init snippet in <head> (sets
  data-theme before first paint, so there is no flash of the wrong theme).
*/
(function () {
  // Home (index.html) lives at the project root; every other page lives
  // in src/pages/, one directory deeper — so each entry carries both paths.
  var HOME = {
    file: "index.html",
    label: "Home",
    fromPages: "../../index.html",
    fromRoot: "index.html",
  };

  // Calculators in menu order.
  var CALCULATORS = [
    { file: "momoinsure.html", label: "MoMo Insure", fromPages: "momoinsure.html", fromRoot: "src/pages/momoinsure.html" },
    { file: "motor.html", label: "Motor", fromPages: "motor.html", fromRoot: "src/pages/motor.html" },
    { file: "commission.html", label: "Commission", fromPages: "commission.html", fromRoot: "src/pages/commission.html" },
  ];

  var SUPPORT_WHATSAPP =
    "https://wa.me/233552375066?text=" +
    encodeURIComponent("Hello, I need help with the EIC × MoMAG (" + (document.title || "EIC × MoMAG") + ").");
  var SUPPORT_EMAIL = "eicinformalmarket@gmail.com";

  var inPages = location.pathname.indexOf("/src/pages/") !== -1;
  var current = location.pathname.split("/").pop() || "index.html";
  function href(p) { return inPages ? p.fromPages : p.fromRoot; }

  // ---- favicon: a blue rounded square with a white "E", drawn as paths ----
  if (!document.querySelector('link[rel~="icon"]')) {
    var fav = document.createElement("link");
    fav.rel = "icon";
    fav.type = "image/svg+xml";
    fav.href =
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#1f6eb6"/>' +
          '<path d="M9 8h14v3.2H12.6v3.4H21v3.2h-8.4v3H23V24H9z" fill="#fff"/></svg>'
      );
    document.head.appendChild(fav);
  }

  var calcActive = false;
  var menuHtml = CALCULATORS.map(function (p) {
    var on = p.file === current;
    if (on) calcActive = true;
    return '<a href="' + href(p) + '" class="' + (on ? "active" : "") + '"' + (on ? ' aria-current="page"' : "") + ">" + p.label + "</a>";
  }).join("");

  var homeHref = href(HOME);
  var homeActive = HOME.file === current ? " active" : "";

  var chevron =
    '<svg class="insme-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"></path></svg>';

  var html =
    '<header class="insme-nav">' +
    '<div class="insme-nav-inner">' +
    '<a class="insme-nav-brand" href="' + homeHref + '">' +
    '<img src="https://myenterprisegroup.io/gh-insurance/wp-content/uploads/sites/2/2025/07/Enterprise-Insurance-logo_Blue.png" alt="Enterprise Insurance">' +
    '<span class="mm-x">×</span><img class="mm-logo" alt="MoMAG" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPkhbVh8CAJvXh5BuywXgrv3Cf_rmiGGIFpDxnOtayaQ&s=10" data-backup="' + (inPages ? "../../" : "") + 'public/images/momag-logo.png" onerror="mmLogoErr(this)">' +
    '<span class="mm-fb" style="display:none">MoMAG</span>' +
    "</a>" +
    '<nav class="insme-nav-links" aria-label="Main">' +
    '<a href="' + homeHref + '" class="tab' + homeActive + '"' + (homeActive ? ' aria-current="page"' : "") + ">Home</a>" +
    '<div class="insme-dd' + (calcActive ? " active" : "") + '">' +
    '<button type="button" class="tab insme-dd-btn" aria-expanded="false" aria-controls="insme-menu-calc">Calculators' + chevron + "</button>" +
    '<div class="insme-dd-menu" id="insme-menu-calc">' + menuHtml + "</div>" +
    "</div>" +
    '<div class="insme-dd insme-dd-right">' +
    '<button type="button" class="tab insme-dd-btn" aria-expanded="false" aria-controls="insme-menu-support">Support' + chevron + "</button>" +
    '<div class="insme-dd-menu" id="insme-menu-support">' +
    '<a href="' + SUPPORT_WHATSAPP + '" target="_blank" rel="noopener"><strong>WhatsApp</strong><small>Chat with us now</small></a>' +
    '<a href="mailto:' + SUPPORT_EMAIL + '"><strong>Email</strong><small>' + SUPPORT_EMAIL + "</small></a>" +
    "</div>" +
    "</div>" +
    "</nav>" +
    '<button type="button" class="insme-theme-toggle" id="insme-theme-toggle" aria-label="Dark mode" aria-pressed="false">' +
    '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>' +
    '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"></path></svg>' +
    "</button>" +
    "</div>" +
    "</header>";

  var thisScript = document.currentScript;
  thisScript.insertAdjacentHTML("afterend", html);

  var nav = document.querySelector(".insme-nav");

  function applyOffset() {
    document.body.style.paddingTop = nav.offsetHeight + "px";
  }
  applyOffset();
  window.addEventListener("resize", applyOffset);
  window.addEventListener("load", applyOffset);

  // ---- menus (disclosure pattern) ----
  var dds = Array.prototype.slice.call(nav.querySelectorAll(".insme-dd"));
  function btnOf(dd) { return dd.querySelector(".insme-dd-btn"); }
  function linksOf(dd) { return Array.prototype.slice.call(dd.querySelectorAll(".insme-dd-menu a")); }
  function setOpen(dd, open) {
    dd.classList.toggle("open", open);
    btnOf(dd).setAttribute("aria-expanded", open ? "true" : "false");
  }
  function closeAll(except) {
    dds.forEach(function (dd) { if (dd !== except) setOpen(dd, false); });
  }

  dds.forEach(function (dd) {
    var btn = btnOf(dd);
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !dd.classList.contains("open");
      closeAll(dd);
      setOpen(dd, willOpen);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        closeAll(dd);
        setOpen(dd, true);
        var links = linksOf(dd);
        if (links.length) (e.key === "ArrowUp" ? links[links.length - 1] : links[0]).focus();
      }
    });
    dd.querySelector(".insme-dd-menu").addEventListener("keydown", function (e) {
      var links = linksOf(dd);
      var i = links.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); links[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); links[links.length - 1].focus(); }
    });
    dd.addEventListener("focusout", function (e) {
      if (dd.classList.contains("open") && !dd.contains(e.relatedTarget)) setOpen(dd, false);
    });
  });
  document.addEventListener("click", function (e) {
    dds.forEach(function (dd) { if (!dd.contains(e.target)) setOpen(dd, false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openDd = dds.filter(function (dd) { return dd.classList.contains("open"); })[0];
    if (!openDd) return;
    var hadFocus = openDd.contains(document.activeElement);
    setOpen(openDd, false);
    if (hadFocus) btnOf(openDd).focus();
  });

  // ---- theme toggle ----
  var toggle = document.getElementById("insme-theme-toggle");
  function syncToggle() {
    toggle.setAttribute("aria-pressed", document.documentElement.getAttribute("data-theme") === "dark" ? "true" : "false");
  }
  syncToggle();
  toggle.addEventListener("click", function () {
    var root = document.documentElement;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("insme-theme", next);
    } catch (e) {}
    syncToggle();
  });

  // ---- footer: copyright + version, at the very bottom of every page ----
  // NEW RELEASE: change only this next line. Format: version / release date (ddmmyy).
  var VERSION = "1.00.001/151226";
  var COPYRIGHT_YEAR = "2026";
  var COMPANY = "Nii Carlisle Consulting";

  function addFooter() {
    var f = document.createElement("footer");
    f.className = "insme-footer";
    f.innerHTML =
      "<p>Copyright &copy; " + COPYRIGHT_YEAR + "</p>" +
      "<p>" + COMPANY + " &middot; All Rights Reserved.</p>" +
      "<p>Version " + VERSION + "</p>";
    document.body.appendChild(f);

    // Each page gives <body> its own padding. Cancel it so the footer runs
    // edge to edge and sits flush at the very bottom of the page.
    // On a short page, also push it down to the bottom of the screen: it
    // measures where the footer would naturally sit and adds only the gap.
    function pin() {
      var bs = getComputedStyle(document.body);
      f.style.marginLeft = -(parseFloat(bs.paddingLeft) || 0) + "px";
      f.style.marginRight = -(parseFloat(bs.paddingRight) || 0) + "px";
      f.style.marginBottom = -(parseFloat(bs.paddingBottom) || 0) + "px";
      // Some pages (motor.html) make <body> a flex row or a grid to centre their
      // content. Make the footer take a full row of its own instead of sitting
      // beside the content.
      var d = bs.display;
      if (d.indexOf("flex") !== -1 && bs.flexDirection.indexOf("column") === -1) {
        document.body.style.flexWrap = "wrap";
        document.body.style.alignContent = "flex-start";
        f.style.flex = "0 0 calc(100% + " + ((parseFloat(bs.paddingLeft) || 0) + (parseFloat(bs.paddingRight) || 0)) + "px)";
      } else if (d.indexOf("flex") !== -1) {
        f.style.alignSelf = "stretch";
      } else if (d.indexOf("grid") !== -1) {
        f.style.gridColumn = "1 / -1";
      }
      var cur = parseFloat(f.style.marginTop) || 0;
      var natural = f.getBoundingClientRect().bottom + window.pageYOffset - cur;
      var gap = Math.max(0, Math.floor(window.innerHeight - natural));
      if (gap !== cur) f.style.marginTop = gap + "px";
    }
    pin();
    window.addEventListener("resize", pin);
    window.addEventListener("load", pin);
    if (window.ResizeObserver) new ResizeObserver(pin).observe(document.body);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addFooter);
  else addFooter();
})();
