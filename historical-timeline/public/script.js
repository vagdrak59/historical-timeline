async function fetchEvents() {
  const res = await fetch("/api/events");
  const events = await res.json();
  const container = document.getElementById("events");
  container.innerHTML = "";
  events.forEach(ev => {
    const div = document.createElement("div");
    div.className = "event";
    div.innerHTML = `
      <h3>${ev.date} - ${ev.title}</h3>
      <p><b>Τόπος:</b> ${ev.place}</p>
      <p>${ev.description}</p>
      ${ev.file ? `<a href="${ev.file}" target="_blank">Δείτε συνημμένο</a>` : ""}
    `;
    container.appendChild(div);
  });
}

document.getElementById("eventForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const res = await fetch("/api/events", {
    method: "POST",
    body: formData
  });
  const result = await res.json();
  if (result.success) {
    alert("Το γεγονός προστέθηκε!");
    e.target.reset();
    fetchEvents();
  } else {
    alert("Σφάλμα: " + result.error);
  }
});

fetchEvents();
