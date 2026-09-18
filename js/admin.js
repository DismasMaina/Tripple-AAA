/* Tripple A Fleet operations demo */
(function () {
  const titles = {
    overview: "Fleet overview",
    applications: "Applications & enquiries",
    vehicles: "Vehicle operations",
    payments: "Daily lease payments",
    maintenance: "Maintenance schedule",
    bookings: "Garage bookings",
  };
  let activeView = "overview";

  const money = (value) => `KES ${Number(value).toLocaleString("en-KE")}`;
  const today = new Date().toISOString().slice(0, 10);
  const escapeHtml = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const status = (value) =>
    `<span class="status-pill ${escapeHtml(value)}">${escapeHtml(value)}</span>`;

  function switchView(view) {
    activeView = view;
    document
      .querySelectorAll(".admin-view")
      .forEach((section) =>
        section.classList.toggle("active", section.id === `${view}-view`),
      );
    document
      .querySelectorAll(".sidebar nav button")
      .forEach((button) =>
        button.classList.toggle("active", button.dataset.view === view),
      );
    document.getElementById("view-title").textContent = titles[view];
    document.querySelector(".sidebar").classList.remove("open");
    render();
  }

  document
    .querySelectorAll("[data-view]")
    .forEach((button) =>
      button.addEventListener("click", () => switchView(button.dataset.view)),
    );
  document
    .querySelectorAll("[data-jump]")
    .forEach((button) =>
      button.addEventListener("click", () => switchView(button.dataset.jump)),
    );
  document
    .querySelector(".sidebar-toggle")
    .addEventListener("click", () =>
      document.querySelector(".sidebar").classList.toggle("open"),
    );
  document
    .getElementById("dismiss-banner")
    .addEventListener("click", () =>
      document.querySelector(".demo-banner").remove(),
    );
  document.getElementById("admin-current-date").textContent =
    new Intl.DateTimeFormat("en-KE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  document.querySelectorAll("[data-period]").forEach((button) => {
    button.addEventListener("click", () => {
      document
        .querySelectorAll("[data-period]")
        .forEach((item) => item.classList.toggle("active", item === button));
      document.querySelector(".earnings-chart .panel-head p").textContent =
        `Lease payments · ${button.dataset.period.toLowerCase()}`;
    });
  });
  document.getElementById("global-search").addEventListener("click", () => {
    switchView("applications");
    document.getElementById("application-search").focus();
  });
  document.getElementById("show-alerts").addEventListener("click", () => {
    switchView("overview");
    document
      .querySelector(".attention")
      .scrollIntoView({ behavior: "smooth", block: "center" });
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      document.getElementById("global-search").click();
    }
  });

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function renderOverview() {
    const vehicles = TAAAData.vehicles();
    const payments = TAAAData.payments();
    const maintenance = TAAAData.maintenance();
    const paid = payments.filter((row) => row.status === "paid");
    const todayPaid = paid.filter((row) => row.date === today);
    document.getElementById("kpi-active").textContent = vehicles.filter(
      (row) => row.status === "active",
    ).length;
    document.getElementById("kpi-collections").textContent = money(
      todayPaid.reduce((sum, row) => sum + Number(row.amount), 0),
    );
    document.getElementById("kpi-rate").textContent =
      `${Math.round((paid.length / Math.max(payments.length, 1)) * 100)}%`;
    document.getElementById("kpi-service").textContent = maintenance.filter(
      (row) => row.status !== "completed",
    ).length;
    document.getElementById("health-total").textContent = vehicles.length;
    const counts = ["active", "available", "service"].map((state) => ({
      state,
      count: vehicles.filter((row) => row.status === state).length,
    }));
    document.getElementById("health-legend").innerHTML = counts
      .map(
        (row, index) =>
          `<li><i style="background:${["#42d17a", "#f7cc15", "#666"][index]}"></i>${row.state}<b>${row.count}</b></li>`,
      )
      .join("");
    document.getElementById("recent-payments").innerHTML = payments
      .slice(0, 4)
      .map(
        (row) =>
          `<div class="compact-row"><b>${escapeHtml(row.driver)}</b><span>${escapeHtml(row.vehicle)}</span><span>${money(row.amount)}</span>${status(row.status)}</div>`,
      )
      .join("");
    const attention = [
      ...payments
        .filter((row) => row.status === "overdue")
        .map((row) => ({
          icon: "!",
          title: `${row.driver} payment overdue`,
          detail: `${row.vehicle} · ${money(row.amount)}`,
        })),
      ...maintenance
        .filter((row) => row.status === "in-progress")
        .map((row) => ({
          icon: "⌁",
          title: `${row.vehicle} in service`,
          detail: row.type,
        })),
    ];
    document.getElementById("attention-count").textContent = attention.length;
    document.getElementById("attention-list").innerHTML = attention.length
      ? attention
          .map(
            (item) =>
              `<div class="attention-item"><i>${item.icon}</i><div><b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.detail)}</span></div></div>`,
          )
          .join("")
      : '<div class="table-empty">No urgent exceptions.</div>';
  }

  function renderApplications() {
    const query = document
      .getElementById("application-search")
      .value.toLowerCase();
    const filter = document.getElementById("application-filter").value;
    const rows = TAAAData.enquiries().filter((row) => {
      const matches = JSON.stringify(row).toLowerCase().includes(query);
      return matches && (filter === "all" || row.type === filter);
    });
    document.getElementById("application-badge").textContent =
      TAAAData.enquiries().length;
    document.getElementById("applications-table").innerHTML =
      `<div class="table-row table-header" style="--cols:6"><span>Reference</span><span>Name</span><span>Type</span><span>Phone</span><span>Submitted</span><span>Status</span></div>` +
      (rows.length
        ? rows
            .map(
              (row) =>
                `<div class="table-row" style="--cols:6"><strong>${escapeHtml(row.reference)}</strong><span>${escapeHtml(row.name)}</span><span>${escapeHtml(row.type)}</span><span>${escapeHtml(row.phone)}</span><span>${new Date(row.submittedAt).toLocaleDateString("en-KE")}</span>${status(row.status || "new")}</div>`,
            )
            .join("")
        : '<div class="table-empty">No applications yet. Submit a customer form to see it here.</div>');
  }

  function renderVehicles() {
    const query = document.getElementById("vehicle-search").value.toLowerCase();
    const filter = document.getElementById("vehicle-filter").value;
    const rows = TAAAData.vehicles().filter(
      (row) =>
        JSON.stringify(row).toLowerCase().includes(query) &&
        (filter === "all" || row.status === filter),
    );
    document.getElementById("vehicles-table").innerHTML =
      `<div class="table-row table-header" style="--cols:7"><span>Vehicle</span><span>Registration</span><span>Driver</span><span>Daily rate</span><span>Service due</span><span>Status</span><span>Action</span></div>` +
      rows
        .map(
          (row) =>
            `<div class="table-row" style="--cols:7"><strong>${escapeHtml(`${row.make} ${row.model}`)}</strong><span>${escapeHtml(row.plate)}</span><span>${escapeHtml(row.driver || "Unassigned")}</span><span>${money(row.dailyRate)}</span><span>${escapeHtml(row.serviceDue)}</span>${status(row.status)}<select data-vehicle-status="${row.id}"><option ${row.status === "available" ? "selected" : ""}>available</option><option ${row.status === "active" ? "selected" : ""}>active</option><option ${row.status === "service" ? "selected" : ""}>service</option></select></div>`,
        )
        .join("");
    document.querySelectorAll("[data-vehicle-status]").forEach((select) =>
      select.addEventListener("change", () => {
        const all = TAAAData.vehicles();
        const vehicle = all.find(
          (row) => row.id === select.dataset.vehicleStatus,
        );
        vehicle.status = select.value;
        TAAAData.saveVehicles(all);
        showToast(`${vehicle.plate} updated`);
        render();
      }),
    );
  }

  function renderPayments() {
    const query = document.getElementById("payment-search").value.toLowerCase();
    const all = TAAAData.payments();
    const rows = all.filter((row) =>
      JSON.stringify(row).toLowerCase().includes(query),
    );
    document.getElementById("payments-collected").textContent = money(
      all
        .filter((row) => row.date === today && row.status === "paid")
        .reduce((sum, row) => sum + Number(row.amount), 0),
    );
    document.getElementById("payments-overdue").textContent = all.filter(
      (row) => row.status === "overdue",
    ).length;
    document.getElementById("payments-table").innerHTML =
      `<div class="table-row table-header" style="--cols:7"><span>Reference</span><span>Driver</span><span>Vehicle</span><span>Amount</span><span>Method</span><span>Date</span><span>Status</span></div>` +
      rows
        .map(
          (row) =>
            `<div class="table-row" style="--cols:7"><strong>${escapeHtml(row.id)}</strong><span>${escapeHtml(row.driver)}</span><span>${escapeHtml(row.vehicle)}</span><span>${money(row.amount)}</span><span>${escapeHtml(row.method)}</span><span>${escapeHtml(row.date)}</span>${status(row.status)}</div>`,
        )
        .join("");
  }

  function renderMaintenance() {
    const rows = TAAAData.maintenance();
    const states = [
      { key: "scheduled", label: "Scheduled" },
      { key: "in-progress", label: "In progress" },
      { key: "completed", label: "Completed" },
    ];
    document.getElementById("maintenance-board").innerHTML = states
      .map((state) => {
        const items = rows.filter((row) => row.status === state.key);
        return `<section class="maintenance-column"><header><span>${state.label}</span><b>${items.length}</b></header>${items.map((row) => `<article class="maintenance-card"><span>${escapeHtml(row.id)} · ${escapeHtml(row.vehicle)}</span><h3>${escapeHtml(row.type)}</h3><p>Due ${escapeHtml(row.due)}</p><footer><b>${money(row.cost)}</b>${state.key !== "completed" ? `<button data-complete-maintenance="${row.id}">Mark complete</button>` : "<span>Closed</span>"}</footer></article>`).join("")}</section>`;
      })
      .join("");
    document.querySelectorAll("[data-complete-maintenance]").forEach((button) =>
      button.addEventListener("click", () => {
        const all = TAAAData.maintenance();
        all.find(
          (row) => row.id === button.dataset.completeMaintenance,
        ).status = "completed";
        TAAAData.saveMaintenance(all);
        showToast("Maintenance marked complete");
        render();
      }),
    );
  }

  function renderBookings() {
    const query = document.getElementById("booking-search").value.toLowerCase();
    const filter = document.getElementById("booking-filter").value;
    const rows = TAAAData.bookings().filter(
      (row) =>
        JSON.stringify(row).toLowerCase().includes(query) &&
        (filter === "all" || row.status === filter),
    );
    document.getElementById("bookings-table").innerHTML =
      `<div class="table-row table-header" style="--cols:7"><span>Reference</span><span>Customer</span><span>Vehicle</span><span>Service</span><span>Date</span><span>Status</span><span>Action</span></div>` +
      rows
        .map(
          (row) =>
            `<div class="table-row" style="--cols:7"><strong>${escapeHtml(row.id)}</strong><span>${escapeHtml(row.customer)}</span><span>${escapeHtml(row.vehicle)}</span><span>${escapeHtml(row.service)}</span><span>${escapeHtml(row.date)}</span>${status(row.status)}<select data-booking-status="${row.id}"><option ${row.status === "pending" ? "selected" : ""}>pending</option><option ${row.status === "confirmed" ? "selected" : ""}>confirmed</option><option ${row.status === "completed" ? "selected" : ""}>completed</option></select></div>`,
        )
        .join("");
    document.querySelectorAll("[data-booking-status]").forEach((select) =>
      select.addEventListener("change", () => {
        const all = TAAAData.bookings();
        all.find((row) => row.id === select.dataset.bookingStatus).status =
          select.value;
        TAAAData.saveBookings(all);
        showToast("Booking status updated");
        render();
      }),
    );
  }

  function render() {
    renderOverview();
    renderApplications();
    if (activeView === "vehicles") renderVehicles();
    if (activeView === "payments") renderPayments();
    if (activeView === "maintenance") renderMaintenance();
    if (activeView === "bookings") renderBookings();
  }

  [
    "application-search",
    "application-filter",
    "vehicle-search",
    "vehicle-filter",
    "payment-search",
    "booking-search",
    "booking-filter",
  ].forEach((id) => {
    const element = document.getElementById(id);
    element.addEventListener(
      element.tagName === "INPUT" ? "input" : "change",
      render,
    );
  });

  document
    .getElementById("open-payment-modal")
    .addEventListener("click", () =>
      document.getElementById("payment-modal").showModal(),
    );
  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () =>
      document.getElementById(button.dataset.closeDialog).close(),
    );
  });
  document
    .getElementById("payment-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(
        new FormData(event.currentTarget).entries(),
      );
      const rows = TAAAData.payments();
      rows.unshift({
        id: `PAY-${Date.now().toString().slice(-4)}`,
        ...data,
        amount: Number(data.amount),
        date: today,
        status: "paid",
      });
      TAAAData.savePayments(rows);
      document.getElementById("payment-modal").close();
      event.currentTarget.reset();
      showToast("Daily payment recorded");
      render();
    });

  document
    .getElementById("open-maintenance-modal")
    .addEventListener("click", () =>
      document.getElementById("maintenance-modal").showModal(),
    );
  document
    .getElementById("maintenance-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(
        new FormData(event.currentTarget).entries(),
      );
      const rows = TAAAData.maintenance();
      rows.unshift({
        id: `MNT-${Date.now().toString().slice(-4)}`,
        ...data,
        cost: Number(data.cost),
        status: "scheduled",
      });
      TAAAData.saveMaintenance(rows);
      document.getElementById("maintenance-modal").close();
      event.currentTarget.reset();
      showToast("Service scheduled");
      render();
    });

  function exportCsv(type) {
    const rows =
      type === "payments" ? TAAAData.payments() : TAAAData.enquiries();
    if (!rows.length) return showToast("No records to export");
    const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.map(cell).join(","),
      ...rows.map((row) => headers.map((key) => cell(row[key])).join(",")),
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `tripple-aaa-${type}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
  document
    .querySelectorAll("[data-export]")
    .forEach((button) =>
      button.addEventListener("click", () => exportCsv(button.dataset.export)),
    );

  document.getElementById("reset-demo").addEventListener("click", () => {
    if (!confirm("Reset all local demo records and restore the sample data?"))
      return;
    TAAAData.resetDemo();
    showToast("Demo data reset");
    render();
  });

  render();
})();
