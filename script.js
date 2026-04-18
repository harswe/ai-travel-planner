let isLoading = false;

async function generatePlan() {
  if (isLoading) return;

  const destination = document.getElementById("destination").value;
  const days = document.getElementById("days").value;
  const budget = document.getElementById("budget").value;
  const tripType = document.getElementById("tripType").value;

  const output = document.getElementById("output");
  const button = document.getElementById("generateBtn");
  const summary = document.getElementById("summary");
  const map = document.getElementById("map");

  if (!destination || !days || !budget) {
    output.innerText = "Please fill all fields.";
    return;
  }

  isLoading = true;
  button.disabled = true;
  button.innerText = "Generating...";

  // Summary
  summary.innerHTML = `
    <div class="card">
      <h3>📍 ${destination}</h3>
      <p>${days} days • ₹${budget} • ${tripType}</p>
    </div>
  `;

  // Map
  map.innerHTML = `
    <div class="card">
      <iframe width="100%" height="250"
        style="border-radius:12px;border:none;"
        src="https://www.google.com/maps?q=${encodeURIComponent(destination)}&output=embed">
      </iframe>
      <a target="_blank"
        href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}">
        📍 Open in Maps
      </a>
    </div>
  `;

  output.innerHTML = `<div class="card">Loading itinerary...</div>`;

  // Prompt
  const prompt = `
Return JSON:
{"days":[{"day":"","morning":"","afternoon":"","evening":"","food":"","tips":""}]}

Keep responses short.

${days} day itinerary for ${destination}, budget ₹${budget}, ${tripType}.
`;

  try {
    // ✅ CALL NETLIFY FUNCTION (NO API KEY HERE)
    const response = await fetch("/.netlify/functions/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) throw new Error();

    const parsed = JSON.parse(
      text.replace(/```json|```/g, "").trim()
    );

    renderItinerary(parsed);
    button.innerText = "🔄 Regenerate Plan";

  } catch (e) {
    console.error(e);

    output.innerHTML = `
      <div class="card">
        ⚠️ Unable to generate plan right now.<br>
        Please try again in a few seconds.
      </div>
    `;
  }

  isLoading = false;
  button.disabled = false;
}


// 🔽 Section builder
function createSection(title, text) {
  const shortText = text.length > 100 ? text.slice(0, 100) + "..." : text;

  return `
    <div class="section">
      <div class="section-header" onclick="toggleSection(this)">
        <span class="chevron">▶</span>
        <span>${title}</span>
      </div>
      <p class="section-text"
         data-full="${text}"
         data-short="${shortText}">
         ${shortText}
      </p>
    </div>
  `;
}


// 🔽 Toggle expand/collapse
function toggleSection(header) {
  const textEl = header.nextElementSibling;
  const chevron = header.querySelector(".chevron");

  const full = textEl.dataset.full;
  const short = textEl.dataset.short;

  if (textEl.innerText === short) {
    textEl.innerText = full;
    chevron.innerText = "▼";
  } else {
    textEl.innerText = short;
    chevron.innerText = "▶";
  }
}


// 🔽 Render itinerary
function renderItinerary(data) {
  const output = document.getElementById("output");
  output.innerHTML = "";

  data.days.forEach(day => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <h3>${day.day}</h3>
      ${createSection("🌅 Morning", day.morning)}
      ${createSection("☀️ Afternoon", day.afternoon)}
      ${createSection("🌙 Evening", day.evening)}
      ${createSection("🍽 Food", day.food)}
      ${createSection("💡 Tips", day.tips)}
    `;

    output.appendChild(card);
  });
}


// Copy
function copyPlan() {
  const text = document.getElementById("output").innerText;
  navigator.clipboard.writeText(text);
  alert("Copied!");
}


// Save
function savePlan() {
  const summaryText = document.getElementById("summary").innerText;
  const planText = document.getElementById("output").innerText;

  localStorage.setItem("travelPlan", summaryText + "\n\n" + planText);
  alert("Saved!");
}


// Load (optional)
function loadSavedPlan() {
  const saved = localStorage.getItem("travelPlan");

  if (!saved) {
    alert("No saved plan found.");
    return;
  }

  document.getElementById("output").innerText = saved;
}