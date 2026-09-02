(function () {
  "use strict";

  /* ===========================================================
     AGE GATE
     Verification is remembered for this browser tab session only
     (sessionStorage) — switching tabs on the site won't ask again,
     but a brand new browser session will.
     =========================================================== */
  const AGE_KEY = "ageVerified";
  const ageGate = document.getElementById("age-gate");
  const site = document.getElementById("site");
  const yesBtn = document.getElementById("age-gate-yes");
  const noBtn = document.getElementById("age-gate-no");

  function unlockSite() {
    ageGate.hidden = true;
    site.hidden = false;
  }

  function initAgeGate() {
    if (sessionStorage.getItem(AGE_KEY) === "true") {
      unlockSite();
      return;
    }
    ageGate.hidden = false;
    site.hidden = true;
  }

  yesBtn.addEventListener("click", function () {
    sessionStorage.setItem(AGE_KEY, "true");
    unlockSite();
  });

  noBtn.addEventListener("click", function () {
    // Send them away from the site entirely.
    window.location.href = "https://www.google.com";
  });

  initAgeGate();

  /* ===========================================================
     TAB NAVIGATION
     =========================================================== */
  const tabButtons = document.querySelectorAll("[data-tab]");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function activateTab(tabName) {
    tabButtons.forEach(function (btn) {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    tabPanels.forEach(function (panel) {
      panel.classList.toggle("is-active", panel.id === "tab-" + tabName);
    });

    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      activateTab(btn.dataset.tab);
    });
  });

  /* ===========================================================
     GALLERY — rendered from GALLERY_IMAGES (js/images-config.js)
     =========================================================== */
  const galleryEl = document.getElementById("gallery");
  const galleryEmptyEl = document.getElementById("gallery-empty");
  const images = typeof GALLERY_IMAGES !== "undefined" ? GALLERY_IMAGES : [];

  function renderGallery() {
    if (!images.length) {
      galleryEmptyEl.hidden = false;
      return;
    }

    const fragment = document.createDocumentFragment();

    images.forEach(function (image, index) {
      const item = document.createElement("button");
      item.className = "gallery__item";
      item.type = "button";
      item.setAttribute("aria-label", "Open larger view: " + (image.title || image.alt));
      item.dataset.index = String(index);

      const img = document.createElement("img");
      img.src = image.src;
      img.alt = image.alt || "";
      img.loading = "lazy";
      item.appendChild(img);

      if (image.title) {
        const label = document.createElement("span");
        label.className = "gallery__item-label";
        label.textContent = image.title;
        item.appendChild(label);
      }

      item.addEventListener("click", function () {
        openLightbox(index);
      });

      fragment.appendChild(item);
    });

    galleryEl.appendChild(fragment);
  }

  renderGallery();

  /* ===========================================================
     LIGHTBOX
     =========================================================== */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  let currentIndex = 0;
  let lastFocusedElement = null;
  let scrollYBeforeLock = 0;

  function showImage(index) {
    const image = images[index];
    if (!image) return;
    currentIndex = index;
    lightboxImg.src = image.src;
    lightboxImg.alt = image.alt || "";
    lightboxCaption.textContent = image.title || "";

    const multiple = images.length > 1;
    prevBtn.hidden = !multiple;
    nextBtn.hidden = !multiple;
  }

  function openLightbox(index) {
    lastFocusedElement = document.activeElement;
    showImage(index);
    lightbox.hidden = false;
    closeBtn.focus();

    // iOS Safari ignores `overflow: hidden` on <body> and still lets the
    // page rubber-band/scroll behind a fixed overlay. Locking via
    // position:fixed + top offset is the standard workaround.
    scrollYBeforeLock = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = "-" + scrollYBeforeLock + "px";
    document.body.style.left = "0";
    document.body.style.right = "0";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    window.scrollTo(0, scrollYBeforeLock);
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  function showNext() {
    showImage((currentIndex + 1) % images.length);
  }

  function showPrev() {
    showImage((currentIndex - 1 + images.length) % images.length);
  }

  closeBtn.addEventListener("click", closeLightbox);
  nextBtn.addEventListener("click", showNext);
  prevBtn.addEventListener("click", showPrev);

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") showNext();
    if (e.key === "ArrowLeft") showPrev();
  });

  /* ---------------------------------------------------------
     SWIPE NAVIGATION (touch devices)
     Swipe left/right on the image to move between pieces,
     matching the gesture people already expect from photo apps.
     --------------------------------------------------------- */
  const SWIPE_THRESHOLD_PX = 40;
  let touchStartX = 0;
  let touchStartY = 0;

  lightbox.addEventListener(
    "touchstart",
    function (e) {
      const touch = e.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    "touchend",
    function (e) {
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      // Ignore mostly-vertical swipes so they don't fight page scroll.
      if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      if (deltaX < 0) {
        showNext();
      } else {
        showPrev();
      }
    },
    { passive: true }
  );

  /* ===========================================================
     MISC
     =========================================================== */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
