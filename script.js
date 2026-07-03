document.addEventListener("DOMContentLoaded", function () {

  var navToggle = document.getElementById("nav-toggle");
  var mainNav = document.getElementById("main-nav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mainNav.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav-link");

  function setActiveLink() {
    var scrollPos = window.scrollY + 120;
    var currentId = "";

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      var isCurrent = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("active", isCurrent);
    });
  }

  window.addEventListener("scroll", setActiveLink);
  setActiveLink();

  var form = document.getElementById("contact-form");
  var errorBox = document.getElementById("form-error");

  if (form) {
    var submitBtn = form.querySelector("button[type='submit']");
    var submitDefaultLabel = submitBtn ? submitBtn.textContent : "";

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var nameField = document.getElementById("name");
      var emailField = document.getElementById("email");
      var messageField = document.getElementById("message");

      var name = nameField.value.trim();
      var email = emailField.value.trim();
      var message = messageField.value.trim();

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      [nameField, emailField, messageField].forEach(function (field) {
        field.classList.remove("invalid");
      });
      errorBox.textContent = "";
      errorBox.classList.remove("form-success");

      if (!name || !email || !message) {
        errorBox.textContent = "Please fill in every field.";
        if (!name) nameField.classList.add("invalid");
        if (!email) emailField.classList.add("invalid");
        if (!message) messageField.classList.add("invalid");
        return;
      }

      if (!emailPattern.test(email)) {
        errorBox.textContent = "Please enter a valid email address.";
        emailField.classList.add("invalid");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      })
        .then(function (response) {
          if (response.ok) {
            errorBox.textContent =
              "Thanks, " + name.split(" ")[0] + "! Your message is on its way \u2014 I'll reply soon.";
            errorBox.classList.add("form-success");
            form.reset();
          } else {
            return response.json().then(function (data) {
              var detail =
                data && data.errors
                  ? data.errors.map(function (err) { return err.message; }).join(", ")
                  : "Something went wrong.";
              throw new Error(detail);
            });
          }
        })
        .catch(function () {
          errorBox.textContent =
            "Couldn't send that right now. Please email me directly at ralphwendelf@gmail.com instead.";
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitDefaultLabel;
          }
        });
    });
  }


  var playerCards = document.querySelectorAll(".player-card");
  var currentlyPlaying = null;

  var PLAY_ICON = '<polygon points="6,4 20,12 6,20"></polygon>';
  var PAUSE_ICON = '<rect x="5" y="4" width="4" height="16"></rect><rect x="15" y="4" width="4" height="16"></rect>';

  function setCardIcon(card, playing) {
    var svg = card.querySelector(".play-overlay svg");
    if (svg) svg.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    card.classList.toggle("is-playing", playing);
  }

  playerCards.forEach(function (card) {
    var audio = card.querySelector(".track-audio");
    if (!audio) return;

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.style.cursor = "pointer";

    function togglePlay() {
      if (currentlyPlaying === audio && !audio.paused) {
        audio.pause();
        return;
      }

      if (currentlyPlaying && currentlyPlaying !== audio) {
        currentlyPlaying.pause();
        currentlyPlaying.currentTime = 0;
      }

      audio.play().catch(function () {
        alert(
          "Couldn't play this track. Add an audio file named \"" +
          audio.getAttribute("src") +
          "\" to the audio folder."
        );
      });
    }

    card.addEventListener("click", togglePlay);
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
    });

    audio.addEventListener("play", function () {
      if (currentlyPlaying && currentlyPlaying !== audio) {
        var prevCard = currentlyPlaying.closest(".player-card");
        if (prevCard) setCardIcon(prevCard, false);
      }
      currentlyPlaying = audio;
      setCardIcon(card, true);
    });

    audio.addEventListener("pause", function () {
      setCardIcon(card, false);
    });

    audio.addEventListener("ended", function () {
      setCardIcon(card, false);
      currentlyPlaying = null;
    });
  });

});