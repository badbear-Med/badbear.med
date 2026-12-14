globalThis.BADBEAR_CURRICULUM_2019 = {
  nombre: "Formación médica de pregrado",
  semestres: 14,
  asignaturas: 64,
  creditos: 338,
  bloques: [
    { anio:1, semestre:1, creditos:20, cursos:[
      ["100375","Inglés I",1],["100635","Taller de Expresión Oral y Escrita",2],["100634","Estrategias de Aprendizaje Universitario",2],["100641","Biología",3],["100632","Pensamiento Filosófico",2],["100552","Actividades Culturales y Deportivas",1],["102356","Embriología y Genética",5],["102402","Primeros Auxilios y Soporte Vital Básico (CP1)",4]
    ]},
    { anio:1, semestre:2, creditos:23, cursos:[
      ["100382","Inglés II",1],["100642","Globalización y Realidad Nacional",3],["100377","Metodología de la Investigación Científica",3],["100633","Desarrollo Personal",3],["100643","Razonamiento Matemático",3],["102358","Histología",6],["102403","Soporte Vital de Trauma Pre Hospitalario (CP2)",4]
    ]},
    { anio:2, semestre:3, creditos:28, cursos:[
      ["100387","Inglés III",1],["100648","Taller de Liderazgo y Responsabilidad Social",2],["100650","Medio Ambiente y Salud",3],["100649","Innovación y Emprendimiento",3],["100651","Bioética en el Ejercicio Profesional",3],["102360","Anatomía Humana",10],["102361","Fisiología I",6]
    ]},
    { anio:2, semestre:4, creditos:24, cursos:[
      ["102362","Fisiología II",6],["102363","Bioquímica Aplicada a la Medicina",5],["102364","Nutrición Médica",2],["104869","Epidemiología",4],["102365","Metodología de la Investigación I",3],["102404","Soporte Vital Avanzado (CP3)",4]
    ]},
    { anio:3, semestre:5, creditos:25, cursos:[
      ["102367","Microbiología y Parasitología",10],["102368","Fisiopatología Clínica",5],["102369","Medicina Alternativa y Complementaria",4],["102370","Patología General y Especial",6]
    ]},
    { anio:3, semestre:6, creditos:28, cursos:[
      ["102371","Farmacología",7],["102372","Semiología",12],["102373","Diagnóstico por Imágenes",6],["102374","Metodología de la Investigación II",3]
    ]},
    { anio:4, semestre:7, creditos:25, cursos:[
      ["102375","Medicina I",12,["Cardiología","Neumología","Gastroenterología","Endocrinología","Nefrología"]],["102376","Patología Clínica",6],["104870","Psicopatología",3],["102405","Apoyo Vital Avanzado en Trauma (CP4)",4]
    ]},
    { anio:4, semestre:8, creditos:25, cursos:[
      ["102378","Cirugía I",12],["102379","Medicina II",10,["Infectología","Dermatología","Neurología","Psiquiatría"]],["102380","Plan de Tesis I",3]
    ]},
    { anio:5, semestre:9, creditos:25, cursos:[
      ["102381","Cirugía II",12],["102382","Gestión en Salud",4],["102383","Medicina Física y Rehabilitación",5],["102384","Salud Pública y Medicina Comunitaria",4]
    ]},
    { anio:5, semestre:10, creditos:28, cursos:[
      ["102385","Medicina III",10],["102386","Medicina Legal y Forense",3],["102387","Obstetricia y Ginecología",12],["102388","Plan de Tesis II",3]
    ]},
    { anio:6, semestre:11, creditos:23, cursos:[
      ["102389","Pediatría",12],["102390","Geriatría",4],["102391","Emergencias y Desastres",4],["102392","Bioestadística y Demografía",3]
    ]},
    { anio:6, semestre:12, creditos:24, cursos:[
      ["102393","Externado Medicina",5],["102394","Externado Cirugía",5],["102395","Externado Obstetricia-Ginecología",5],["102396","Externado Pediatría",5],["102397","Ejecución de Tesis",4]
    ]},
    { anio:7, semestre:13, creditos:20, cursos:[
      ["102398","Internado Medicina",10],["102399","Internado Cirugía",10]
    ]},
    { anio:7, semestre:14, creditos:20, cursos:[
      ["102400","Internado Obstetricia-Ginecología",10],["102401","Internado Pediatría",10]
    ]}
  ].map((bloque) => ({
    ...bloque,
    cursos: bloque.cursos.map(([codigo,nombre,creditos,subareas]) => ({
      codigo,nombre,creditos,...(subareas ? { subareas } : {})
    }))
  }))
};

globalThis.BADBEAR_CURRICULUM_LINKS = {
  "102360": { href:"anatomia-3d/index.html", etiqueta:"Abrir Anatomía 3D" },
  "102361": { href:"fisiologia/index.html", etiqueta:"Abrir Fisiología" },
  "102362": { href:"fisiologia/index.html", etiqueta:"Abrir Fisiología" },
  "102367": { href:"parasitologia/index.html", etiqueta:"Abrir Parasitología" },
  "102376": { href:"patologia-clinica/index.html", etiqueta:"Abrir Patología Clínica" },
  "102378": { href:"cirugia-general/index.html", etiqueta:"Abrir Cirugía General" },
  "102381": { href:"cirugia-general/index.html", etiqueta:"Abrir Cirugía General" },
  "102380": { href:"tesis-1/index.html", etiqueta:"Abrir Tesis I" },
  "102385": { href:"medicina-interna/index.html", etiqueta:"Abrir Medicina Interna" }
};

globalThis.BADBEAR_CURRICULUM_SUBAREAS = {
  "102372": [
    { nombre:"Cardiovascular", href:"cardiologia/index.html" },
    { nombre:"Respiratoria", href:"neumologia/index.html" },
    { nombre:"Gastrointestinal", href:"gastroenterologia/index.html" },
    { nombre:"Renal", href:"nefrologia/index.html" },
    { nombre:"Neurológica", href:"neurologia/index.html" }
  ],
  "102375": [
    { nombre:"Cardiología", href:"cardiologia/index.html" },
    { nombre:"Neumología", href:"neumologia/index.html" },
    { nombre:"Gastroenterología", href:"gastroenterologia/index.html" },
    { nombre:"Endocrinología" },
    { nombre:"Nefrología", href:"nefrologia/index.html" }
  ],
  "102379": [
    { nombre:"Infectología", href:"infectologia/index.html" },
    { nombre:"Dermatología", href:"dermatologia/estudio.html?page=index.html" },
    { nombre:"Neurología", href:"neurologia/index.html" },
    { nombre:"Psiquiatría", href:"psiquiatria/index.html" }
  ]
};
