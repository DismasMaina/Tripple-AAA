/* Shared customer-journey behavior */
(function () {
  const nav = document.querySelector(".portal-nav");
  const menu = document.querySelector(".mobile-menu");
  if (menu) menu.addEventListener("click", () => nav.classList.toggle("open"));

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
  document.querySelectorAll('input[type="date"]').forEach((field) => {
    field.min = new Date().toISOString().split("T")[0];
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  }

  function reference(prefix) {
    const values = crypto.getRandomValues(new Uint32Array(2));
    const digits = `${values[0].toString().padStart(10, "0")}${values[1].toString().padStart(10, "0")}`;
    return `${prefix}-${digits}`;
  }

  document.querySelectorAll("[data-enquiry-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const type = form.dataset.enquiryForm;
      const ref = reference(type === "garage" ? "SRV" : type === "owner" ? "OWN" : "DRV");
      const row = Object.fromEntries(new FormData(form).entries());
      row.reference = ref;
      row.type = type;
      row.status = "new";
      row.submittedAt = new Date().toISOString();

      const message = form.querySelector(".form-message");
      const submit = form.querySelector('[type="submit"]');
      const originalLabel = submit.textContent;
      submit.disabled = true;
      submit.textContent = "Submitting securely…";
      message.textContent = "";
      message.classList.remove("show");

      try {
        if (type === "garage") {
          await TAAAData.addBooking({
            id: ref,
            customer: row.name,
            phone: row.phone,
            vehicle: row.registration,
            service: row.service,
            date: row.date,
            status: "pending",
            details: row
          });
        } else {
          await TAAAData.addEnquiry(row);
        }
      } catch {
        message.textContent = "We could not securely submit your request. Check your connection and try again.";
        message.classList.add("show");
        submit.disabled = false;
        submit.textContent = originalLabel;
        return;
      }

      message.textContent = `Request received. Your reference is ${ref}. It was submitted securely.`;
      message.classList.add("show");
      submit.textContent = "Request submitted ✓";
    });
  });

  const vehicleGrid = document.getElementById("vehicle-grid");
  if (vehicleGrid) {
    let selectedStatus = "all";

    function renderVehicles() {
      const category = document.getElementById("vehicle-category").value;
      const rows = TAAAData.vehicles().filter((vehicle) => {
        const statusMatch = selectedStatus === "all" || vehicle.status === selectedStatus;
        const categoryMatch = category === "all" || vehicle.category === category;
        return statusMatch && categoryMatch;
      });
      vehicleGrid.innerHTML = rows.length ? rows.map((vehicle) => `
        <article class="vehicle-card">
          <div class="vehicle-image">
            <img src="${vehicle.image}" width="1774" height="887" alt="${vehicle.make} ${vehicle.model}" loading="lazy" decoding="async">
            <span class="status ${vehicle.status}">${vehicle.status}</span>
          </div>
          <div class="vehicle-body">
            <h3>${vehicle.make} ${vehicle.model}</h3>
            <p>${vehicle.year} · ${vehicle.plate}</p>
            <div class="vehicle-meta">
              <span>Transmission<b>${vehicle.transmission}</b></span>
              <span>Fuel<b>${vehicle.fuel}</b></span>
              <span>Category<b>${vehicle.category}</b></span>
              <span>Platforms<b>${vehicle.platform}</b></span>
            </div>
            <div class="vehicle-footer"><strong>KES ${vehicle.dailyRate.toLocaleString()} <small>/ day</small></strong><a href="drivers.html#apply">Apply →</a></div>
          </div>
        </article>`).join("") : '<div class="empty-state">No vehicles match these filters.</div>';
    }

    document.querySelectorAll("[data-status-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        selectedStatus = button.dataset.statusFilter;
        document.querySelectorAll("[data-status-filter]").forEach((item) => item.classList.toggle("active", item === button));
        renderVehicles();
      });
    });
    document.getElementById("vehicle-category").addEventListener("change", renderVehicles);
    renderVehicles();
  }
})();
