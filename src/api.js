const BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Սերվերի սխալ (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getEvents: () => request("/events"),
  getEvent: id => request(`/events/${id}`),
  createEvent: data => request("/events", { method: "POST", body: JSON.stringify(data) }),
  updateEvent: (id, data) => request(`/events/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteEvent: id => request(`/events/${id}`, { method: "DELETE" }),
  getRegistrations: () => request("/registrations"),
  createRegistration: data => request("/registrations", { method: "POST", body: JSON.stringify(data) }),
  updateRegistration: (id, data) => request(`/registrations/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteRegistration: id => request(`/registrations/${id}`, { method: "DELETE" })
};
