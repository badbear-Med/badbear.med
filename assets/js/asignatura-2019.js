(() => {
  "use strict";
  const root = document.getElementById("asignatura");
  const curriculum = globalThis.BADBEAR_CURRICULUM_2019;
  const links = globalThis.BADBEAR_CURRICULUM_LINKS || {};
  const subareas = globalThis.BADBEAR_CURRICULUM_SUBAREAS || {};
  const codigo = new URLSearchParams(location.search).get("codigo") || "";
  const match = curriculum?.bloques?.flatMap(b => b.cursos.map(c => ({...c, anio:b.anio, semestre:b.semestre}))).find(c => c.codigo === codigo);
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  if (!match) {
    root.replaceChildren(el("h1", "", "Asignatura no encontrada"), el("p", "", "El código no corresponde a una asignatura registrada en el Plan de Estudios 2019."));
    return;
  }
  document.title = match.nombre + " | BADBEAR.MED";
  const hero = el("section", "hero");
  hero.append(el("p", "eyebrow", `PREGRADO · ${match.anio}.º AÑO · SEMESTRE ${match.semestre}`));
  hero.append(el("h1", "", match.nombre));
  hero.append(el("p", "metadata", `Código UNFV: ${match.codigo} · ${match.creditos} créditos · Plan 2019`));
  const info = el("section", "info");
  info.append(el("h2", "", "Espacio académico de la asignatura"));
  info.append(el("p", "", "Esta ficha está preparada para incorporar progresivamente los contenidos de la asignatura. Los apartados sin contenido publicado se identifican como pendientes; no se muestran archivos ficticios."));
  const available = links[match.codigo];
  const areas = subareas[match.codigo] || (match.subareas || []).map(nombre => ({nombre}));
  if (areas.length || available) {
    const linked = el("section", "linked");
    linked.append(el("h2", "", "Subáreas y portales de apoyo"));
    linked.append(el("p", "", "Las subáreas son una organización pedagógica interna de BADBEAR.MED. Los enlaces llevan a portales generales de especialidad; no representan asignaturas universitarias adicionales."));
    const list = el("div", "linked-grid");
    if (available) {
      const a = el("a", "linked-card", available.etiqueta || "Abrir portal del curso");
      a.href = available.href;
      list.append(a);
    }
    for (const area of areas) {
      const item = el("article", "linked-card linked-card--area");
      item.append(el("h3", "", area.nombre));
      if (area.enfoque) item.append(el("p", "area-focus", area.enfoque));
      if (area.href) {
        const a = el("a", "area-portal-link", "Abrir portal de apoyo");
        a.href = area.href;
        item.append(a);
      } else {
        item.append(el("p", "pending", "Portal especializado pendiente"));
      }
      list.append(item);
    }
    linked.append(list);
    root.replaceChildren(hero, info, linked);
  } else root.replaceChildren(hero, info);
  const section = el("section", "resources");
  section.append(el("h2", "", "Materiales de aprendizaje"));
  const grid = el("div", "resource-grid");
  for (const item of ["Teoría y unidades","Banco de preguntas","Exámenes y evaluaciones","Casos clínicos","Presentaciones PowerPoint","Documentos PDF","Audio y video"]) {
    const card = el("article", "resource-card");
    card.append(el("h3", "", item), el("p", "pending", "Estructura preparada · material pendiente"));
    grid.append(card);
  }
  section.append(grid);
  root.append(section);
})();