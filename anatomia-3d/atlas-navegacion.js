const library = document.getElementById("atlas-library");
const viewer = document.getElementById("atlas-viewer");
const params = new URLSearchParams(location.search);
const regionLabels = {
  todo: "Todos", cabeza: "Cabeza y cuello", tronco: "Tronco",
  superior: "Miembro superior", inferior: "Miembro inferior",
};
const head = new Set(["craneo", "cerebro", "lobulos", "ganglios-basales", "diencefalo", "tronco", "cerebelo", "ventriculos", "pares-craneales"]);
const trunk = new Set(["columna", "torax", "pelvis", "medula", "corazon", "camaras", "coronarias", "grandes-vasos"]);
const torsoSystems = new Set(["respiratorio", "digestivo", "urinario"]);

function getRegion(system, organ) {
  if (head.has(organ.id)) return "cabeza";
  if (organ.id.startsWith("mano-") || organ.id === "miembro-superior") return "superior";
  if (organ.id === "miembro-inferior") return "inferior";
  if (trunk.has(organ.id) || torsoSystems.has(system.id)) return "tronco";
  return "todo";
}

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const selectedRegion = params.get("region");
let region = Object.hasOwn(regionLabels, selectedRegion) ? selectedRegion : "todo";

if (params.has("sistema") || params.has("organo")) {
  viewer.hidden = false;
  const back = new URL(location.href);
  back.searchParams.delete("sistema");
  back.searchParams.delete("organo");
  document.getElementById("atlas-back").href = back.href;
  document.getElementById("atlas-center").addEventListener("click", () => document.getElementById("resetView").click());
  const focus = document.getElementById("atlas-focus");
  document.getElementById("atlas-tools").href = "#atlas-cut";
  document.getElementById("atlas-tools").addEventListener("click", () => {
    if (viewer.classList.contains("atlas-focus")) focus.click();
  });
  focus.addEventListener("click", () => {
    const active = viewer.classList.toggle("atlas-focus");
    focus.setAttribute("aria-pressed", String(active));
    focus.textContent = active ? "Mostrar paneles" : "Ampliar visor";
  });
  import("./anatomia.js?v=20261205-capascardiacas").catch(() => {
    document.getElementById("loadingText").textContent = "El visor no pudo iniciarse. Vuelve al catálogo e inténtalo de nuevo.";
  });
} else {
  library.hidden = false;
  const regions = document.getElementById("atlas-regions");
  const results = document.getElementById("atlas-models");
  const search = document.getElementById("atlas-search");

  function render() {
    results.replaceChildren();
    const query = normalize(search.value.trim());
    for (const system of window.BADBEAR_ANATOMY_CATALOG) {
      const models = (system.organos || []).filter(organ =>
        organ.estado === "disponible"
        && (region === "todo" || getRegion(system, organ) === region)
        && normalize(organ.nombre + " " + system.nombre).includes(query)
      );
      if (!models.length) continue;
      const section = document.createElement("section");
      section.className = "atlas-collection";
      const title = document.createElement("h2");
      title.textContent = system.nombre;
      const grid = document.createElement("div");
      grid.className = "atlas-model-grid";
      for (const organ of models) {
        const href = new URL(location.href);
        href.searchParams.set("sistema", system.id);
        href.searchParams.set("organo", organ.id);
        href.searchParams.set("region", region);
        const card = document.createElement("a");
        card.className = "atlas-model-card";
        card.href = href.href;
        const name = document.createElement("strong");
        name.textContent = organ.nombre;
        const action = document.createElement("span");
        action.textContent = "Explorar en 3D →";
        card.append(name, action);
        grid.append(card);
      }
      section.append(title, grid);
      results.append(section);
    }
    document.getElementById("atlas-empty").hidden = results.childElementCount > 0;
    for (const button of regions.children) {
      button.setAttribute("aria-pressed", String(button.value === region));
    }
  }

  for (const [value, label] of Object.entries(regionLabels)) {
    const button = document.createElement("button");
    button.type = "button";
    button.value = value;
    button.textContent = label;
    button.addEventListener("click", () => {
      region = value;
      render();
    });
    regions.append(button);
  }
  search.addEventListener("input", render);
  render();
}
