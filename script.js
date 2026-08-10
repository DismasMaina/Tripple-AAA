/* Tripple AAA — premium, dependency-free UI interactions */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

// Sticky glass navigation and mobile menu.
function setMenu(open) {
  menuButton.classList.toggle("active", open);
  navLinks.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 24), { passive: true });

// Calm, once-only entrance animation.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -35px" });

document.querySelectorAll(".reveal").forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
  revealObserver.observe(item);
});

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

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    animateCounter(entry.target);
    counterObserver.unobserve(entry.target);
  });
}, { threshold: 0.65 });

document.querySelectorAll(".counter").forEach((counter) => counterObserver.observe(counter));

// FAQ accordion: one clear answer at a time.
document.querySelectorAll(".faq button").forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.closest(".faq");
    const wasOpen = selected.classList.contains("open");

    document.querySelectorAll(".faq").forEach((item) => {
      item.classList.remove("open");
      item.querySelector("button").setAttribute("aria-expanded", "false");
      item.querySelector("button i").textContent = "+";
    });

    if (!wasOpen) {
      selected.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.querySelector("i").textContent = "−";
    }
  });
});

// Testimonial slider.
const stories = [...document.querySelectorAll(".story")];
const storyDots = [...document.querySelectorAll(".story-dots button")];
let activeStory = 0;

function showStory(index) {
  activeStory = (index + stories.length) % stories.length;
  stories.forEach((story, storyIndex) => story.classList.toggle("active", storyIndex === activeStory));
  storyDots.forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === activeStory));
}

document.getElementById("story-prev").addEventListener("click", () => showStory(activeStory - 1));
document.getElementById("story-next").addEventListener("click", () => showStory(activeStory + 1));
storyDots.forEach((dot, index) => dot.addEventListener("click", () => showStory(index)));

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
    submit: "Submit driver application"
  },
  "Vehicle partnership": {
    title: "List your vehicle.",
    submit: "Submit vehicle details"
  },
  "Garage service": {
    title: "Book a service.",
    submit: "Request service booking"
  }
};

function createReference(prefix) {
  const values = crypto.getRandomValues(new Uint32Array(2));
  const digits = `${values[0].toString().padStart(10, "0")}${values[1].toString().padStart(10, "0")}`;
  return `${prefix}-${digits}`;
}

function selectIntent(value) {
  intentInput.value = value;
  intentTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.value === value));
  intentFields.forEach((group) => {
    const active = group.dataset.fields === value;
    group.hidden = !active;
    group.classList.toggle("active", active);
    group.querySelectorAll("input, select").forEach((field) => {
      field.disabled = !active;
      if (!active) field.closest("label").classList.remove("invalid");
    });
  });
  formTitle.textContent = intentCopy[value].title;
  submitLabel.textContent = intentCopy[value].submit;
  applyForm.querySelector(".success-message").classList.remove("show");
  applyForm.querySelector(".success-message").classList.remove("error");
  applyForm.querySelector(".submit").disabled = false;
  applyForm.querySelector(".submit span").textContent = "↗";
}

intentTabs.forEach((tab) => tab.addEventListener("click", () => selectIntent(tab.dataset.value)));
document.querySelectorAll("[data-intent]").forEach((link) => {
  link.addEventListener("click", () => selectIntent(link.dataset.intent));
});

applyForm.querySelectorAll(".fields input, .fields select").forEach((field) => {
  field.addEventListener("input", () => field.closest("label").classList.remove("invalid"));
  field.addEventListener("change", () => field.closest("label").classList.remove("invalid"));
});

applyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  let valid = true;

  applyForm.querySelectorAll(".fields input, .fields select").forEach((field) => {
    const fieldInvalid = !field.checkValidity();
    field.closest("label").classList.toggle("invalid", fieldInvalid);
    if (fieldInvalid) valid = false;
  });

  const consent = applyForm.querySelector(".consent input");
  if (!consent.checked) {
    consent.focus();
    valid = false;
  }

  if (!valid) return;

  const reference = createReference("TAAA");
  const submission = Object.fromEntries(new FormData(applyForm).entries());
  submission.reference = reference;
  submission.type =
    intentInput.value === "Garage service" ? "garage" :
    intentInput.value === "Vehicle partnership" ? "owner" : "driver";
  submission.status = "new";
  submission.submittedAt = new Date().toISOString();

  const submit = applyForm.querySelector(".submit");
  const successMessage = applyForm.querySelector(".success-message");
  submit.disabled = true;
  submitLabel.textContent = "Submitting securely…";
  submit.querySelector("span").textContent = "…";
  successMessage.classList.remove("error");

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
        details: submission
      });
    } else {
      await TAAAData.addEnquiry(submission);
    }
  } catch (error) {
    console.error("Application submission failed", error);
    submit.disabled = false;
    submitLabel.textContent = "Try submission again";
    submit.querySelector("span").textContent = "↗";
    document.getElementById("success-title").textContent = "Submission failed.";
    const errorCode = error && error.name === "AbortError" ? "TIMEOUT" : (error && error.code) || "NETWORK";
    document.getElementById("success-detail").textContent = `We could not securely send your request. Try again or contact us with code ${errorCode}.`;
    successMessage.classList.add("show", "error");
    return;
  }

  submitLabel.textContent = intentInput.value === "Garage service" ? "Booking request received" : "Application received";
  submit.querySelector("span").textContent = "✓";
  document.getElementById("success-title").textContent =
    intentInput.value === "Garage service" ? "Service booking requested." :
    intentInput.value === "Vehicle partnership" ? "Vehicle details received." :
    "Driver application received.";
  document.getElementById("success-detail").textContent = `Reference ${reference}. Your request was submitted securely.`;
  successMessage.classList.add("show");
});

const serviceDate = applyForm.querySelector('input[name="service_date"]');
serviceDate.min = new Date().toISOString().split("T")[0];

// Very subtle pointer depth on the hero product, disabled for touch/reduced motion.
const heroProduct = document.querySelector(".hero-product");
if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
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

document.getElementById("year").textContent = new Date().getFullYear();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("/service-worker.js").catch(() => {});
}
