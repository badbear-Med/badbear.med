(() => {
  "use strict";

  const curriculum = window.BADBEAR_CURRICULUM_2019;
  const links = window.BADBEAR_CURRICULUM_LINKS || {};
  const subareas = window.BADBEAR_CURRICULUM_SUBAREAS || {};

  const contenedor = document.getElementById("lista-cursos");
  const buscador = document.getElementById("buscar-curso");
  const filtroAnio = document.getElementById("filtro-anio");
  const contador = document.getElementById("contador-cursos");

  if (!contenedor || !curriculum?.bloques) return;

  const normalizar = (texto) => String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const ordinalAnio = (n) => n === 7 ? "7.º año · Internado" : `${n}.º año`;

  function crearSubarea(item) {
    const el = item.href ? document.createElement("a") : document.createElement("span");
    el.className = "curriculum-subarea";
    el.textContent = item.nombre;
    if (item.href) { el.href = item.href; el.title = "Abrir portal general de apoyo: " + item.nombre; }
    else el.title = "Área académica interna; portal propio pendiente";
    return el;
  }

  function crearCurso(curso, bloque) {
    const card = document.createElement("article");
    card.className = "curriculum-course";
    card.dataset.search = normalizar(
      [curso.nombre, curso.codigo, ...(curso.subareas || []), ...(subareas[curso.codigo] || []).flatMap(x => [x.nombre, x.enfoque || ""])].join(" ")
    );

    const top = document.createElement("div");
    top.className = "curriculum-course__top";

    const codigo = document.createElement("span");
    codigo.className = "curriculum-code";
    codigo.textContent = curso.codigo;

    const creditos = document.createElement("span");
    creditos.className = "curriculum-credits";
    creditos.textContent = `${curso.creditos} cr.`;

    top.append(codigo, creditos);

    const title = document.createElement("h4");
    title.textContent = curso.nombre;

    const meta = document.createElement("p");
    meta.className = "curriculum-course__meta";
    meta.textContent = `${ordinalAnio(bloque.anio)} · Semestre ${bloque.semestre}`;

    card.append(top, title, meta);

    // Primero, mostrar los accesos a los cursos reales, sin modificar sus aplicaciones.
    // La ficha de asignatura es solo un índice curricular adicional.
    const areas = subareas[curso.codigo] || (curso.subareas || []).map(nombre => ({ nombre }));
    const portal = links[curso.codigo];
    if (portal) {
      const a = document.createElement("a");
      a.className = "curriculum-open curriculum-open--original";
      a.href = portal.href;
      a.textContent = portal.etiqueta || "Abrir curso existente";
      a.title = "Abrir el curso original con todos sus contenidos";
      card.appendChild(a);
    }

    if (areas.length) {
      const box = document.createElement("div");
      box.className = "curriculum-subareas";
      areas.forEach((item) => box.appendChild(crearSubarea(item)));
      card.appendChild(box);
      if (["102372", "102375", "102379", "102378", "102381"].includes(curso.codigo)) {
        const note = document.createElement("p");
        note.className = "curriculum-course__meta";
        note.textContent = "Accesos a los portales originales · contenido conservado";
        card.appendChild(note);
      }
    }

    // Las 64 asignaturas conservan su ficha de organización curricular.
    const ficha = document.createElement("a");
    ficha.className = "curriculum-open curriculum-open--ficha";
    ficha.href = "asignatura-2019.html?codigo=" + encodeURIComponent(curso.codigo);
    ficha.textContent = "Ver ficha académica";
    card.appendChild(ficha);

    // No anunciar como inexistente un curso que ya tiene un portal o subáreas enlazadas.
    if (!portal && !areas.some(area => area.href)) {
      const pending = document.createElement("span");
      pending.className = "curriculum-pending";
      pending.textContent = "Materiales por incorporar";
      card.appendChild(pending);
    }

    return card;
  }

  function render() {
    const q = normalizar(buscador?.value);
    const anio = filtroAnio?.value || "todos";
    contenedor.innerHTML = "";

    let total = 0;

    for (let year = 1; year <= 7; year++) {
      if (anio !== "todos" && Number(anio) !== year) continue;

      const bloques = curriculum.bloques.filter((b) => b.anio === year);
      const visibles = bloques.map((bloque) => ({
        ...bloque,
        cursos: bloque.cursos.filter((curso) => {
          const areas = subareas[curso.codigo] || [];
          return !q || normalizar(
            [curso.nombre, curso.codigo, ...(curso.subareas || []), ...areas.flatMap(a => [a.nombre, a.enfoque || ""])].join(" ")
          ).includes(q);
        })
      })).filter((b) => b.cursos.length);

      if (!visibles.length) continue;

      const yearSection = document.createElement("details");
      yearSection.className = "curriculum-year";
      yearSection.dataset.year = String(year);
      if (q) yearSection.open = true;

      const yearHead = document.createElement("summary");
      yearHead.className = "curriculum-year__head";
      const totalYear = visibles.reduce((n, b) => n + b.cursos.length, 0);
      const totalCredits = visibles.reduce((n, b) => n + b.creditos, 0);
      const semesterLabels = visibles.map(b => b.semestre).join(" y ");
      yearHead.innerHTML = `
        <div class="curriculum-year__title">
          <span class="curriculum-year__icon" aria-hidden="true"></span>
          <div class="curriculum-year__name">
            <span>FORMACIÓN MÉDICA</span>
            <h3>${ordinalAnio(year)}</h3>
          </div>
        </div>
        <div class="curriculum-year__facts">
          <span class="curriculum-year__fact"><small>SEMESTRES</small><strong>${semesterLabels}</strong></span>
          <span class="curriculum-year__fact"><small>CRÉDITOS</small><strong>${totalCredits}</strong></span>
        </div>
        <div class="curriculum-year__meta">
          <b>${totalYear} asignaturas</b>
          <span class="curriculum-chevron" aria-hidden="true">⌄</span>
        </div>
      `;

      const yearBody = document.createElement("div");
      yearBody.className = "curriculum-year__body";

      visibles.forEach((bloque) => {
        const semester = document.createElement("details");
        semester.className = "curriculum-semester";
        semester.dataset.semester = String(bloque.semestre);
        if (q) semester.open = true;

        const semHead = document.createElement("summary");
        semHead.className = "curriculum-semester__head";
        semHead.innerHTML = `
          <div>
            <strong>Semestre ${bloque.semestre}</strong>
            <span>${bloque.creditos} créditos</span>
          </div>
          <div class="curriculum-semester__right">
            <b>${bloque.cursos.length} asignaturas</b>
            <span class="curriculum-chevron" aria-hidden="true">⌄</span>
          </div>
        `;

        const cards = document.createElement("div");
        cards.className = "curriculum-courses";
        bloque.cursos.forEach((curso) => {
          cards.appendChild(crearCurso(curso, bloque));
          total += 1;
        });

        semester.append(semHead, cards);
        yearBody.appendChild(semester);
      });

      yearSection.append(yearHead, yearBody);
      contenedor.appendChild(yearSection);
    }

    if (!total) {
      const empty = document.createElement("div");
      empty.className = "sin-resultados";
      empty.textContent = "No encontramos asignaturas con ese criterio.";
      contenedor.appendChild(empty);
    }

    if (anio !== "todos" && !q) {
      const selectedYear = contenedor.querySelector('.curriculum-year[data-year="' + anio + '"]');
      if (selectedYear) selectedYear.open = true;
    }

    if (contador) contador.textContent = String(total);
  }

  buscador?.addEventListener("input", render);
  filtroAnio?.addEventListener("change", render);
  render();
})();
