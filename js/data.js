/* Shared demo data plus secure public-intake writes through the Vercel API. */
(function () {
  const KEYS = {
    enquiries: "trippleFleetEnquiries",
    payments: "trippleFleetPayments",
    bookings: "trippleFleetBookings",
    vehicles: "trippleFleetVehicles",
    maintenance: "trippleFleetMaintenance",
    seedVersion: "trippleFleetSeedVersion",
  };

  const SEED_VERSION = "2026-08-31";
  const dateOffset = (days) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  };

  const seedVehicles = [
    {
      id: "V001",
      plate: "KDA 482F",
      make: "Toyota",
      model: "Axio",
      year: 2018,
      fuel: "Petrol",
      transmission: "Automatic",
      category: "Sedan",
      status: "available",
      driver: null,
      dailyRate: 1500,
      platform: "Uber · Bolt",
      serviceDue: dateOffset(9),
      image: "assets/tripple-aaa-fleet-hero.png",
    },
    {
      id: "V002",
      plate: "KDB 217A",
      make: "Toyota",
      model: "Fielder",
      year: 2019,
      fuel: "Hybrid",
      transmission: "Automatic",
      category: "Wagon",
      status: "active",
      driver: "James Mwangi",
      dailyRate: 1500,
      platform: "Uber · Bolt · Little",
      serviceDue: dateOffset(14),
      image: "assets/tripple-aaa-fleet-hero.png",
    },
    {
      id: "V003",
      plate: "KDC 905M",
      make: "Nissan",
      model: "Note",
      year: 2020,
      fuel: "Petrol",
      transmission: "Automatic",
      category: "Hatchback",
      status: "available",
      driver: null,
      dailyRate: 1500,
      platform: "Uber · Bolt",
      serviceDue: dateOffset(33),
      image: "assets/tripple-aaa-fleet-hero.png",
    },
    {
      id: "V004",
      plate: "KDD 318Q",
      make: "Toyota",
      model: "Sienta",
      year: 2018,
      fuel: "Hybrid",
      transmission: "Automatic",
      category: "7-seater",
      status: "service",
      driver: null,
      dailyRate: 1500,
      platform: "UberXL · Bolt XL",
      serviceDue: dateOffset(-1),
      image: "assets/tripple-aaa-fleet-hero.png",
    },
    {
      id: "V005",
      plate: "KDE 774T",
      make: "Mazda",
      model: "Demio",
      year: 2019,
      fuel: "Petrol",
      transmission: "Automatic",
      category: "Hatchback",
      status: "active",
      driver: "Amina Noor",
      dailyRate: 1500,
      platform: "Uber · Bolt",
      serviceDue: dateOffset(21),
      image: "assets/tripple-aaa-fleet-hero.png",
    },
    {
      id: "V006",
      plate: "KDF 109K",
      make: "Toyota",
      model: "Passo",
      year: 2020,
      fuel: "Petrol",
      transmission: "Automatic",
      category: "Hatchback",
      status: "available",
      driver: null,
      dailyRate: 1500,
      platform: "Uber · Bolt · Little",
      serviceDue: dateOffset(43),
      image: "assets/tripple-aaa-fleet-hero.png",
    },
  ];

  const seedPayments = [
    {
      id: "PAY-1048",
      driver: "James Mwangi",
      vehicle: "KDB 217A",
      amount: 1500,
      method: "M-Pesa",
      date: dateOffset(0),
      status: "paid",
    },
    {
      id: "PAY-1047",
      driver: "Amina Noor",
      vehicle: "KDE 774T",
      amount: 1500,
      method: "M-Pesa",
      date: dateOffset(0),
      status: "paid",
    },
    {
      id: "PAY-1046",
      driver: "David Ouma",
      vehicle: "KDG 662P",
      amount: 1500,
      method: "Cash",
      date: dateOffset(-1),
      status: "overdue",
    },
    {
      id: "PAY-1045",
      driver: "Peter Kariuki",
      vehicle: "KDH 450R",
      amount: 1500,
      method: "M-Pesa",
      date: dateOffset(-1),
      status: "paid",
    },
  ];

  const seedBookings = [
    {
      id: "SRV-2081",
      customer: "James Mwangi",
      phone: "+254 712 000 111",
      vehicle: "KDB 217A",
      service: "Routine servicing",
      date: dateOffset(2),
      status: "confirmed",
    },
    {
      id: "SRV-2080",
      customer: "Lucy Wanjiku",
      phone: "+254 722 000 222",
      vehicle: "KDX 319A",
      service: "Diagnostics",
      date: dateOffset(3),
      status: "pending",
    },
  ];

  const seedMaintenance = [
    {
      id: "MNT-301",
      vehicle: "KDD 318Q",
      type: "Brake replacement",
      due: dateOffset(1),
      status: "in-progress",
      cost: 8500,
    },
    {
      id: "MNT-302",
      vehicle: "KDA 482F",
      type: "Routine service",
      due: dateOffset(9),
      status: "scheduled",
      cost: 6500,
    },
    {
      id: "MNT-303",
      vehicle: "KDB 217A",
      type: "Oil and filters",
      due: dateOffset(14),
      status: "scheduled",
      cost: 4200,
    },
  ];

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function ensureSeed(key, data) {
    const existing = read(key, null);
    if (!existing) write(key, data);
  }

  function detailsFrom(record, excludedKeys) {
    return Object.fromEntries(
      Object.entries(record).flatMap(([key, value]) => {
        if (
          excludedKeys.includes(key) ||
          value === undefined ||
          value === null ||
          value === ""
        )
          return [];
        if (typeof File !== "undefined" && value instanceof File) {
          return value.name
            ? [[key, { name: value.name, size: value.size, type: value.type }]]
            : [];
        }
        return [[key, value]];
      }),
    );
  }

  async function insert(table, payload) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ table, payload }),
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        const failure = new Error(`Submission failed (${response.status})`);
        failure.code = error.code || `HTTP_${response.status}`;
        throw failure;
      }
      return true;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function syncEnquiry(enquiry) {
    const excluded = [
      "reference",
      "type",
      "name",
      "phone",
      "email",
      "status",
      "submittedAt",
    ];
    return insert("enquiries", {
      reference: enquiry.reference,
      type: enquiry.type,
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email || null,
      status: "new",
      details: detailsFrom(enquiry, excluded),
      submitted_at: enquiry.submittedAt || new Date().toISOString(),
    });
  }

  function syncBooking(booking) {
    const excluded = [
      "id",
      "reference",
      "customer",
      "phone",
      "vehicle",
      "service",
      "date",
      "status",
      "details",
    ];
    return insert("bookings", {
      reference: booking.reference || booking.id,
      customer: booking.customer,
      phone: booking.phone,
      vehicle_registration: booking.vehicle,
      service: booking.service,
      booking_date: booking.date,
      status: "pending",
      details: booking.details || detailsFrom(booking, excluded),
    });
  }

  if (read(KEYS.seedVersion, "") !== SEED_VERSION) {
    const userBookings = read(KEYS.bookings, []).filter(
      (row) => !["SRV-2080", "SRV-2081"].includes(row.id),
    );
    write(KEYS.vehicles, seedVehicles);
    write(KEYS.payments, seedPayments);
    write(KEYS.bookings, [...userBookings, ...seedBookings]);
    write(KEYS.maintenance, seedMaintenance);
    write(KEYS.seedVersion, SEED_VERSION);
  } else {
    ensureSeed(KEYS.vehicles, seedVehicles);
    ensureSeed(KEYS.payments, seedPayments);
    ensureSeed(KEYS.bookings, seedBookings);
    ensureSeed(KEYS.maintenance, seedMaintenance);
  }

  window.TAAAData = {
    keys: KEYS,
    vehicles: () => read(KEYS.vehicles, seedVehicles),
    payments: () => read(KEYS.payments, seedPayments),
    bookings: () => read(KEYS.bookings, seedBookings),
    maintenance: () => read(KEYS.maintenance, seedMaintenance),
    enquiries: () => read(KEYS.enquiries, []),
    saveVehicles: (rows) => write(KEYS.vehicles, rows),
    savePayments: (rows) => write(KEYS.payments, rows),
    saveBookings: (rows) => write(KEYS.bookings, rows),
    saveMaintenance: (rows) => write(KEYS.maintenance, rows),
    async addEnquiry(enquiry) {
      await syncEnquiry(enquiry);
      const rows = this.enquiries();
      rows.unshift(enquiry);
      write(KEYS.enquiries, rows);
      return true;
    },
    async addBooking(booking) {
      await syncBooking(booking);
      const rows = this.bookings();
      rows.unshift(booking);
      write(KEYS.bookings, rows);
      return true;
    },
    resetDemo() {
      write(KEYS.vehicles, seedVehicles);
      write(KEYS.payments, seedPayments);
      write(KEYS.bookings, seedBookings);
      write(KEYS.maintenance, seedMaintenance);
      write(KEYS.enquiries, []);
    },
  };
})();
