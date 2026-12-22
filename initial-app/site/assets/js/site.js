/* SHRON Ventures — site script.
   Settings your host needs to fill in are in SITE below. */

var SITE = {
  // Address shown on the site and used when no form service is connected.
  email: "hello@shronventures.com",
  // Paste a form endpoint here (Formspree, Basin, Netlify Forms URL, or your own).
  // Leave empty and the forms open the visitor's email app instead.
  formEndpoint: "",
  // Essay subscriptions. Paste the address your newsletter service gives for its sign-up form
  // (the "action" in its form code), and the name it uses for the email field.
  // Leave the address empty and subscription requests arrive like any other message.
  subscribeEndpoint: "",
  subscribeField: "email",
  // Full LinkedIn profile URL. Leave empty to hide the LinkedIn links.
  linkedin: "https://www.linkedin.com/in/mmronanki/",
  // Set by the preview build only. Leave false on the real site.
  preview: false
};

(function () {
  var doc = document;
  doc.documentElement.classList.add("js");

  // Mobile navigation
  var toggle = doc.querySelector(".nav__toggle");
  var links = doc.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Email and LinkedIn placeholders
  doc.querySelectorAll("[data-email]").forEach(function (el) {
    el.textContent = SITE.email;
    if (el.tagName === "A") el.setAttribute("href", "mailto:" + SITE.email);
  });
  doc.querySelectorAll("[data-linkedin]").forEach(function (el) {
    if (SITE.linkedin) el.setAttribute("href", SITE.linkedin);
    else el.hidden = true;
  });
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Reveal on scroll
  var items = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Pre-select the interest on the join form from ?interest=
  var interest = doc.getElementById("interest");
  if (interest) {
    try {
      var want = new URLSearchParams(window.location.search).get("interest");
      if (want) {
        Array.prototype.forEach.call(interest.options, function (o) { if (o.value === want) interest.value = want; });
      }
    } catch (e) { /* older browsers: leave the default */ }
  }

  // The manifesto film: a large play button over the poster, then the browser's own controls.
  var film = doc.querySelector(".film");
  if (film) {
    var video = film.querySelector("video");
    var play = film.querySelector(".film__play");
    if (video && play && video.canPlayType && video.canPlayType("video/mp4")) {
      var start = function () {
        play.hidden = true;
        video.controls = true;
        var attempt = video.play();
        if (attempt && attempt.catch) attempt.catch(function () { /* the visitor can press play in the controls */ });
        try { video.focus({ preventScroll: true }); } catch (e) { video.focus(); }
      };
      play.hidden = false;
      video.controls = false;
      play.addEventListener("click", start);
      video.addEventListener("play", function () { play.hidden = true; video.controls = true; });
      video.addEventListener("ended", function () { video.load(); video.controls = false; play.hidden = false; });
      doc.querySelectorAll("[data-play-film]").forEach(function (link) {
        link.addEventListener("click", function () { start(); });
      });
    }
  }

  // Essay subscription
  doc.querySelectorAll("form[data-subscribe]").forEach(function (form) {
    var status = form.querySelector(".form__status");
    var field = form.querySelector("input[type=email]");
    function say(msg) { if (status) status.textContent = msg; }
    form.addEventListener("submit", function (ev) {
      if (!form.reportValidity()) { ev.preventDefault(); return; }
      if (SITE.preview) {
        ev.preventDefault();
        say("Preview only: subscriptions are not connected yet. Nothing was sent.");
        return;
      }
      if (SITE.subscribeEndpoint) {
        // Hand the address to the newsletter service in a new tab. It asks the visitor to confirm.
        field.name = SITE.subscribeField || "email";
        form.action = SITE.subscribeEndpoint;
        form.method = "post";
        form.target = "_blank";
        say("Almost done. Check your inbox and confirm your subscription.");
        return;
      }
      ev.preventDefault();
      var address = field.value;
      if (SITE.formEndpoint) {
        var data = new FormData();
        data.append("email", address);
        data.append("request", "Subscribe to essays");
        say("Sending…");
        fetch(SITE.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) {
            if (!r.ok) throw new Error("bad status");
            form.reset();
            say("Thank you. You are on the list for new essays.");
          })
          .catch(function () { say("That did not go through. Please write to " + SITE.email + " instead."); });
        return;
      }
      window.location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("Please subscribe me to your essays") +
        "&body=" + encodeURIComponent("Please send new essays to: " + address);
      say("Your email app should open with the request ready to send. If it does not, write to " + SITE.email + ".");
    });
  });

  // Forms
  doc.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector(".form__status") || form.parentNode.querySelector(".form__status");
    function say(msg) { if (status) status.textContent = msg; }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      if (SITE.preview) {
        say("Preview only: this form is not connected yet. Nothing was sent.");
        return;
      }
      if (SITE.formEndpoint) {
        say("Sending…");
        fetch(SITE.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) {
            if (!r.ok) throw new Error("bad status");
            form.reset();
            say("Thank you. Your note has reached me, and I will reply personally.");
          })
          .catch(function () {
            say("That did not go through. Please write to " + SITE.email + " instead.");
          });
        return;
      }
      var lines = [];
      data.forEach(function (value, key) { if (value) lines.push(key + ": " + value); });
      var subject = form.getAttribute("data-subject") || "Hello from shronventures.com";
      window.location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      say("Your email app should open with the note ready to send. If it does not, write to " + SITE.email + ".");
    });
  });
})();
