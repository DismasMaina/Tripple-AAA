(function () {
  const answers = [
    {
      words: [
        "driver",
        "drive",
        "apply",
        "application",
        "requirements",
        "licence",
        "license",
        "psv",
      ],
      text: "Drivers can apply with a valid Kenyan driving licence, National ID, KRA PIN, PSV status, and certificate of good conduct.",
      link: {
        label: "Start a driver application",
        href: "/drivers.html#apply",
      },
    },
    {
      words: ["price", "cost", "rate", "lease", "payment", "pay"],
      text: "The advertised vehicle lease is KES 1,500 per day. Final deposit, payment schedule, and responsibilities are confirmed in the lease agreement.",
      link: { label: "See driver details", href: "/drivers.html" },
    },
    {
      words: ["vehicle", "car", "available", "automatic", "fleet"],
      text: "You can browse the vehicle catalogue and filter cars by availability and category.",
      link: { label: "Browse vehicles", href: "/vehicles.html" },
    },
    {
      words: ["owner", "partner", "list", "income", "earnings"],
      text: "Vehicle owners can submit their car details for inspection and partnership review. Returns depend on the final operating agreement.",
      link: { label: "Partner as a car owner", href: "/owners.html#list-car" },
    },
    {
      words: ["garage", "service", "repair", "maintenance", "booking", "book"],
      text: "Tripple A Fleet offers service booking for routine maintenance, diagnostics, tyres, brakes, and related garage work.",
      link: { label: "Book garage service", href: "/garage.html" },
    },
    {
      words: [
        "contact",
        "phone",
        "email",
        "whatsapp",
        "location",
        "human",
        "person",
      ],
      text: "Use the secure contact form to reach the Tripple A Fleet team about driving, vehicle partnerships, garage service, or fleet management.",
      link: { label: "Open contact page", href: "/contact.html" },
    },
    {
      words: ["hello", "hi", "hey", "morning", "afternoon"],
      text: "Hello! I can help with driver applications, the KES 1,500 daily lease, available vehicles, owner partnerships, or garage bookings.",
    },
  ];

  const root = document.createElement("aside");
  root.className = "taaa-chatbot";
  root.innerHTML = `
    <section class="taaa-chat-panel" id="taaa-chat-panel" aria-label="Tripple A Fleet support chat" hidden>
      <header class="taaa-chat-header">
        <span class="taaa-chat-mark" aria-hidden="true">///</span>
        <div class="taaa-chat-heading"><strong>Tripple A Fleet Assistant</strong><span>Quick answers · No chat data is sent</span></div>
        <button class="taaa-chat-close" type="button" aria-label="Close chat">×</button>
      </header>
      <div class="taaa-chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="taaa-chat-quick" aria-label="Suggested questions">
        <button type="button">Driver requirements</button>
        <button type="button">Daily lease</button>
        <button type="button">List my car</button>
        <button type="button">Garage booking</button>
      </div>
      <form class="taaa-chat-form">
        <label class="sr-only" for="taaa-chat-input">Ask a question</label>
        <input id="taaa-chat-input" name="message" autocomplete="off" maxlength="240" placeholder="Ask a question…" required>
        <button type="submit" aria-label="Send message">→</button>
      </form>
    </section>
    <button class="taaa-chat-launcher" type="button" aria-label="Open support chat" aria-controls="taaa-chat-panel" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 17.5 3.7 21l4.1-1.8c1.2.5 2.6.8 4.2.8 5 0 9-3.6 9-8s-4-8-9-8-9 3.6-9 8c0 2.1.7 4 2 5.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 12h.01M12 12h.01M16 12h.01" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>
    </button>`;
  document.body.appendChild(root);

  const panel = root.querySelector(".taaa-chat-panel");
  const launcher = root.querySelector(".taaa-chat-launcher");
  const closeButton = root.querySelector(".taaa-chat-close");
  const messages = root.querySelector(".taaa-chat-messages");
  const form = root.querySelector(".taaa-chat-form");
  const input = root.querySelector("input");

  function addMessage(text, sender, link) {
    const message = document.createElement("div");
    message.className = `taaa-chat-message ${sender}`;
    const copy = document.createElement("span");
    copy.textContent = text;
    message.appendChild(copy);
    if (link) {
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.textContent = `${link.label} →`;
      message.appendChild(document.createElement("br"));
      message.appendChild(anchor);
    }
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  }

  function reply(question) {
    const normalized = question.toLowerCase();
    const match = answers.find((answer) =>
      answer.words.some((word) => normalized.includes(word)),
    );
    const response = match || {
      text: "I’m not sure about that yet. Try asking about driver applications, lease pricing, vehicles, owner partnerships, garage service, or contact details.",
      link: { label: "Contact the team", href: "/contact.html" },
    };
    window.setTimeout(
      () => addMessage(response.text, "bot", response.link),
      180,
    );
  }

  function setOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute(
      "aria-label",
      open ? "Close support chat" : "Open support chat",
    );
    if (open) input.focus();
  }

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    addMessage(question, "user");
    input.value = "";
    reply(question);
  });
  root.querySelectorAll(".taaa-chat-quick button").forEach((button) => {
    button.addEventListener("click", () => {
      addMessage(button.textContent, "user");
      reply(button.textContent);
    });
  });

  addMessage("Hi! How can I help you move with Tripple A Fleet today?", "bot");
})();
