/* Tripple A Fleet — premium, dependency-free UI interactions */

const trippleBusiness = {
  phone: "+254 700 000 000",
  email: "hello@trippleafleet.com",
  location: "London, United Kingdom",
  whatsapp: "https://wa.me/254700000000",
};

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

function hydrateBusinessContact() {
  const phoneMap = document.querySelectorAll("[data-business-phone]");
  const emailMap = document.querySelectorAll("[data-business-email]");
  const locationMap = document.querySelectorAll("[data-business-location]");
  const whatsappMap = document.querySelectorAll("[data-business-whatsapp]");

  phoneMap.forEach((node) => {
    node.textContent = trippleBusiness.phone;
    node.setAttribute(
      "href",
      `tel:${trippleBusiness.phone.replace(/\s+/g, "")}`,
    );
  });
  emailMap.forEach((node) => {
    node.textContent = trippleBusiness.email;
    node.setAttribute("href", `mailto:${trippleBusiness.email}`);
  });
  locationMap.forEach((node) => {
    node.textContent = trippleBusiness.location;
  });
  whatsappMap.forEach((node) => {
    node.setAttribute("href", trippleBusiness.whatsapp);
  });
}

function setSubmitState(button, labelNode, labelText, iconText, disabled) {
  if (button) {
    button.disabled = disabled;
    const buttonIcon = button.querySelector("span");
    if (buttonIcon) buttonIcon.textContent = iconText;
  }
  if (labelNode) labelNode.textContent = labelText;
}

hydrateBusinessContact();
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

// Sticky glass navigation and mobile menu.
function setMenu(open) {
  if (!menuButton || !navLinks) return;
  menuButton.classList.toggle("active", open);
  navLinks.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () =>
    setMenu(!navLinks.classList.contains("open")),
  );
  navLinks
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", () => setMenu(false)));
}
if (header) {
  window.addEventListener(
    "scroll",
    () => header.classList.toggle("scrolled", window.scrollY > 24),
    { passive: true },
  );
}

// Calm, once-only entrance animation.
const revealObserver =
  typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -35px" },
      )
    : null;

if (revealObserver) {
  document.querySelectorAll(".reveal").forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
    revealObserver.observe(item);
  });
}

// Animated product counters begin when first visible.
function animateCounter(element) {
  const target = Number(element.dataset.target);
  const duration = reducedMotion ? 0 : 1200;
  const start = performance.now();

  function update(now) {
    const progress = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toLocaleString("en-KE");
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver =
  typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.65 },
      )
    : null;

if (counterObserver) {
  document
    .querySelectorAll(".counter")
    .forEach((counter) => counterObserver.observe(counter));
}

// FAQ accordion: one clear answer at a time.
document.querySelectorAll(".faq button").forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.closest(".faq");
    if (!selected) return;
    const wasOpen = selected.classList.contains("open");

    document.querySelectorAll(".faq").forEach((item) => {
      item.classList.remove("open");
      const faqButton = item.querySelector("button");
      if (faqButton) {
        faqButton.setAttribute("aria-expanded", "false");
        const icon = faqButton.querySelector("i");
        if (icon) icon.textContent = "+";
      }
    });

    if (!wasOpen) {
      selected.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      const icon = button.querySelector("i");
      if (icon) icon.textContent = "−";
    }
  });
});

// Testimonial slider.
const stories = [...document.querySelectorAll(".story")];
const storyDots = [...document.querySelectorAll(".story-dots button")];
let activeStory = 0;

function showStory(index) {
  if (!stories.length) return;
  activeStory = (index + stories.length) % stories.length;
  stories.forEach((story, storyIndex) =>
    story.classList.toggle("active", storyIndex === activeStory),
  );
  storyDots.forEach((dot, dotIndex) =>
    dot.classList.toggle("active", dotIndex === activeStory),
  );
}

const storyPrev = document.getElementById("story-prev");
const storyNext = document.getElementById("story-next");
if (storyPrev)
  storyPrev.addEventListener("click", () => showStory(activeStory - 1));
if (storyNext)
  storyNext.addEventListener("click", () => showStory(activeStory + 1));
storyDots.forEach((dot, index) =>
  dot.addEventListener("click", () => showStory(index)),
);

// Form intent follows the CTA that brought the visitor here.
const applyForm = document.getElementById("apply-form");
const intentInput = document.getElementById("intent");
const intentTabs = [...document.querySelectorAll(".intent-tabs button")];
const intentFields = [...document.querySelectorAll(".intent-fields")];
const formTitle = document.getElementById("form-title");
const submitLabel = document.getElementById("submit-label");
const intentCopy = {
  "Driver application": {
    title: "Apply to drive.",
    submit: "Submit driver application",
  },
  "Vehicle partnership": {
    title: "List your vehicle.",
    submit: "Submit vehicle details",
  },
  "Garage service": {
    title: "Book a service.",
    submit: "Request service booking",
  },
};

function createReference(prefix) {
  const values = crypto.getRandomValues(new Uint32Array(2));
  const digits = `${values[0].toString().padStart(10, "0")}${values[1].toString().padStart(10, "0")}`;
  return `${prefix}-${digits}`;
}

function selectIntent(value) {
  if (!applyForm || !intentInput || !formTitle || !submitLabel) return;
  intentInput.value = value;
  intentTabs.forEach((tab) =>
    tab.classList.toggle("active", tab.dataset.value === value),
  );
  intentFields.forEach((group) => {
    const active = group.dataset.fields === value;
    group.hidden = !active;
    group.classList.toggle("active", active);
    group.querySelectorAll("input, select").forEach((field) => {
      field.disabled = !active;
      const label = field.closest("label");
      if (label && !active) label.classList.remove("invalid");
    });
  });
  formTitle.textContent = intentCopy[value].title;
  submitLabel.textContent = intentCopy[value].submit;
  const successMessage = applyForm.querySelector(".success-message");
  if (successMessage) {
    successMessage.classList.remove("show");
    successMessage.classList.remove("error");
  }
  const submitButton = applyForm.querySelector(".submit");
  if (submitButton) {
    submitButton.disabled = false;
    const submitSpan = submitButton.querySelector("span");
    if (submitSpan) submitSpan.textContent = "↗";
  }
}

if (applyForm && intentInput) {
  intentTabs.forEach((tab) =>
    tab.addEventListener("click", () => selectIntent(tab.dataset.value)),
  );
  document.querySelectorAll("[data-intent]").forEach((link) => {
    link.addEventListener("click", () => selectIntent(link.dataset.intent));
  });

  applyForm
    .querySelectorAll(".fields input, .fields select")
    .forEach((field) => {
      field.addEventListener("input", () => {
        const label = field.closest("label");
        if (label) label.classList.remove("invalid");
      });
      field.addEventListener("change", () => {
        const label = field.closest("label");
        if (label) label.classList.remove("invalid");
      });
    });

  applyForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    let valid = true;

    applyForm
      .querySelectorAll(".fields input, .fields select")
      .forEach((field) => {
        const fieldInvalid = !field.checkValidity();
        const label = field.closest("label");
        if (label) label.classList.toggle("invalid", fieldInvalid);
        if (fieldInvalid) valid = false;
      });

    const consent = applyForm.querySelector(".consent input");
    if (!consent || !consent.checked) {
      if (consent) consent.focus();
      valid = false;
    }

    if (!valid) return;

    const reference = createReference("TAAA");
    const submission = Object.fromEntries(new FormData(applyForm).entries());
    submission.reference = reference;
    submission.type =
      intentInput.value === "Garage service"
        ? "garage"
        : intentInput.value === "Vehicle partnership"
          ? "owner"
          : "driver";
    submission.status = "new";
    submission.submittedAt = new Date().toISOString();

    const submit = applyForm.querySelector(".submit");
    const successMessage = applyForm.querySelector(".success-message");
    setSubmitState(submit, submitLabel, "Submitting securely…", "…", true);
    if (successMessage) successMessage.classList.remove("error");

    try {
      if (submission.type === "garage") {
        await TAAAData.addBooking({
          id: reference.replace("TAAA", "SRV"),
          customer: submission.name,
          phone: submission.phone,
          vehicle: submission.service_registration,
          service: submission.service_type,
          date: submission.service_date,
          status: "pending",
          details: submission,
        });
      } else {
        await TAAAData.addEnquiry(submission);
      }
    } catch (error) {
      console.error("Application submission failed", error);
      setSubmitState(submit, submitLabel, "Try submission again", "↗", false);
      const successTitle = document.getElementById("success-title");
      const successDetail = document.getElementById("success-detail");
      if (successTitle) successTitle.textContent = "Submission failed.";
      const errorCode =
        error && error.name === "AbortError"
          ? "TIMEOUT"
          : (error && error.code) || "NETWORK";
      if (successDetail)
        successDetail.textContent = `We could not securely send your request. Try again or contact us with code ${errorCode}.`;
      if (successMessage) successMessage.classList.add("show", "error");
      return;
    }

    setSubmitState(
      submit,
      submitLabel,
      intentInput.value === "Garage service"
        ? "Booking request received"
        : "Application received",
      "✓",
      false,
    );
    const successTitle = document.getElementById("success-title");
    const successDetail = document.getElementById("success-detail");
    if (successTitle)
      successTitle.textContent =
        intentInput.value === "Garage service"
          ? "Service booking requested."
          : intentInput.value === "Vehicle partnership"
            ? "Vehicle details received."
            : "Driver application received.";
    if (successDetail)
      successDetail.textContent = `Reference ${reference}. Your request was submitted securely.`;
    if (successMessage) successMessage.classList.add("show");
  });

  const serviceDate = applyForm.querySelector('input[name="service_date"]');
  if (serviceDate) serviceDate.min = new Date().toISOString().split("T")[0];
}

// Very subtle pointer depth on the hero product, disabled for touch/reduced motion.
const heroProduct = document.querySelector(".hero-product");
if (
  heroProduct &&
  !reducedMotion &&
  window.matchMedia("(pointer: fine)").matches
) {
  heroProduct.addEventListener("pointermove", (event) => {
    const bounds = heroProduct.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroProduct.style.transform = `translate3d(${x * 5}px, ${y * 4}px, 0)`;
  });
  heroProduct.addEventListener("pointerleave", () => {
    heroProduct.style.transform = "translate3d(0,0,0)";
  });
}

const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("/service-worker.js").catch(() => {});
}
