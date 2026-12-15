const form = document.querySelector("#searchForm");
if (form) {
  const input = document.querySelector("#keyword");
  const panel = document.querySelector("#resultsPanel");
  const results = document.querySelector("#results");
  const status = document.querySelector("#status");
  let requestId = 0;
  async function search(event) {
    event.preventDefault();
    const id = ++requestId;
    const keyword = input.value.trim().toLowerCase();
    panel.hidden = false;
    results.replaceChildren();
    status.textContent = "Loading recommendations…";
    try {
      const response = await fetch("./travel_recommendation_api.json");
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      console.log("Travel API data:", data);
      if (id !== requestId) return;
      let matches = [];
      if (["beach", "beaches"].includes(keyword)) matches = data.beaches;
      else if (["temple", "temples"].includes(keyword)) matches = data.temples;
      else if (["country", "countries"].includes(keyword))
        matches = data.countries.flatMap((country) => country.cities);
      else if (keyword)
        matches = [
          ...data.beaches,
          ...data.temples,
          ...data.countries.flatMap((country) => country.cities),
        ].filter((place) => place.name.toLowerCase().includes(keyword));
      status.textContent = matches.length
        ? `${matches.length} destinations found`
        : "No results. Try beach, temple or country.";
      matches.forEach((place) => {
        const card = document.createElement("article");
        const img = document.createElement("img");
        img.src = place.imageUrl;
        img.alt = place.name;
        const title = document.createElement("h3");
        title.textContent = place.name;
        const desc = document.createElement("p");
        desc.textContent = place.description;
        const time = document.createElement("p");
        time.className = "time";
        if (place.timeZone)
          time.textContent =
            "Local time: " +
            new Date().toLocaleTimeString("en-US", {
              timeZone: place.timeZone,
              hour: "numeric",
              minute: "2-digit",
            });
        card.append(img, title, desc, time);
        results.append(card);
      });
    } catch (error) {
      if (id === requestId)
        status.textContent =
          "Unable to load data. Please use a local web server or GitHub Pages.";
      console.error(error);
    }
  }
  form.addEventListener("submit", search);
  document.querySelector("#clear").addEventListener("click", () => {
    requestId++;
    input.value = "";
    results.replaceChildren();
    status.textContent = "";
    panel.hidden = true;
  });
  document
    .querySelector("#book")
    .addEventListener("click", () => input.focus());
}
const contact = document.querySelector("#contactForm");
if (contact)
  contact.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#contactStatus").textContent =
      "Thank you! This demo does not send email.";
    contact.reset();
  });
