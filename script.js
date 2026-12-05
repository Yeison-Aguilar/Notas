
const addButton = document.getElementById("addCourse");
const courseList = document.getElementById("courseList");
const mainContent = document.getElementById("mainContent");

let courses = [];
let selectedCourse = null;
let selectedEvaluation = null;
let nextId = 1;
let nextEvaluationId = 1;

const STORAGE_KEY = "courseManagerData";
const PASSING_GRADE = 70;

// =====================================
// GUARDAR Y CARGAR INFORMACIÓN
// =====================================

function saveData() {
    const data = {
        courses,
        nextId,
        nextEvaluationId
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("No se pudieron guardar los datos:", error);
        alert("No se pudo guardar la información en el navegador.");
    }
}

function loadData() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) return;

        const data = JSON.parse(savedData);

        courses = Array.isArray(data.courses) ? data.courses : [];
        nextId = Number(data.nextId) || 1;
        nextEvaluationId = Number(data.nextEvaluationId) || 1;

    } catch (error) {
        console.error("Error al cargar los datos:", error);
        courses = [];
        nextId = 1;
        nextEvaluationId = 1;
    }
}

// =====================================
// AGREGAR CURSO
// =====================================

addButton.addEventListener("click", function () {

    const courseName = prompt("Escribe el nombre del curso:");

    if (courseName && courseName.trim() !== "") {

        const newCourse = {
            id: nextId++,
            name: courseName.trim(),
            evaluations: []
        };

        courses.push(newCourse);

        saveData();
        renderCourses();
        selectCourse(newCourse.id);
    }
});

// =====================================
// MOSTRAR CURSOS
// =====================================

function renderCourses() {

    courseList.innerHTML = "";

    courses.forEach(course => {

        const li = document.createElement("li");
        li.classList.add("sidebar_item");

        if (selectedCourse === course.id) {
            li.classList.add("active");
        }

        const name = document.createElement("span");
        name.classList.add("course-name");
        name.textContent = course.name;

        name.addEventListener("click", () => {
            selectCourse(course.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.classList.add("delete-course");
        deleteButton.textContent = "🗑";

        deleteButton.addEventListener("click", () => {

            if (confirm("¿Deseas eliminar este curso y sus evaluaciones?")) {

                courses = courses.filter(c => c.id !== course.id);

                if (selectedCourse === course.id) {
                    selectedCourse = null;
                    selectedEvaluation = null;
                    showWelcome();
                }

                saveData();
                renderCourses();
            }
        });

        li.appendChild(name);
        li.appendChild(deleteButton);

        courseList.appendChild(li);
    });
}

// =====================================
// PANTALLA DE BIENVENIDA
// =====================================

function showWelcome() {

    mainContent.innerHTML = `
        <div class="welcome">
            <h1>Bienvenido</h1>
            <p>Selecciona un curso para comenzar.</p>
        </div>
    `;
}

// =====================================
// SELECCIONAR CURSO
// =====================================

function selectCourse(courseId) {

    selectedCourse = courseId;
    selectedEvaluation = null;

    renderCourses();
    renderCourseContent();
}

// =====================================
// MOSTRAR CONTENIDO DEL CURSO
// =====================================

function renderCourseContent() {

    const course = courses.find(c => c.id === selectedCourse);

    if (!course) {
        showWelcome();
        return;
    }

    mainContent.innerHTML = `

        <div class="course-header">
            <h1>${escapeHTML(course.name)}</h1>
            <p>Administra las evaluaciones de este curso.</p>
        </div>

        <div id="gradeProgress"></div>

        <div class="evaluation-section">

            <h2>Evaluaciones</h2>

            <div class="evaluation-form">

                <input
                    type="text"
                    id="evaluationName"
                    placeholder="Nombre de la evaluación"
                >

                <button id="addEvaluation">
                    + Agregar evaluación
                </button>

            </div>

            <ul id="evaluationList" class="evaluation-list"></ul>

        </div>

        <div id="evaluationDetails"></div>
    `;

    document.getElementById("addEvaluation")
        .addEventListener("click", () => {
            addEvaluation(course.id);
        });

    document.getElementById("evaluationName")
        .addEventListener("keydown", event => {

            if (event.key === "Enter") {
                addEvaluation(course.id);
            }

        });

    renderEvaluations(course);
    renderGradeProgress(course);
}

// =====================================
// AGREGAR EVALUACIÓN
// =====================================

function addEvaluation(courseId) {

    const course = courses.find(c => c.id === courseId);

    if (!course) return;

    const input = document.getElementById("evaluationName");
    const evaluationName = input.value.trim();

    if (!evaluationName) {
        alert("Escribe el nombre de la evaluación.");
        return;
    }

    const newEvaluation = {
        id: nextEvaluationId++,
        name: evaluationName,
        grade: "",
        percentage: "",
        date: ""
    };

    course.evaluations.push(newEvaluation);

    saveData();

    renderCourseContent();
    selectEvaluation(newEvaluation.id);
}

// =====================================
// MOSTRAR EVALUACIONES
// =====================================

function renderEvaluations(course) {

    const evaluationList = document.getElementById("evaluationList");

    evaluationList.innerHTML = "";

    if (course.evaluations.length === 0) {

        evaluationList.innerHTML = `
            <li class="empty-message">
                No hay evaluaciones registradas.
            </li>
        `;

        return;
    }

    course.evaluations.forEach(evaluation => {

        const li = document.createElement("li");
        li.classList.add("evaluation-item");

        if (selectedEvaluation === evaluation.id) {
            li.classList.add("selected");
        }

        const name = document.createElement("span");
        name.classList.add("evaluation-info");
        name.textContent = evaluation.name;

        name.addEventListener("click", () => {
            selectEvaluation(evaluation.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.classList.add("evaluation-delete");
        deleteButton.textContent = "🗑";

        deleteButton.addEventListener("click", () => {

            if (confirm("¿Deseas eliminar esta evaluación?")) {

                course.evaluations = course.evaluations.filter(
                    e => e.id !== evaluation.id
                );

                if (selectedEvaluation === evaluation.id) {
                    selectedEvaluation = null;
                    document.getElementById("evaluationDetails").innerHTML = "";
                }

                saveData();
                renderCourseContent();
            }
        });

        li.appendChild(name);
        li.appendChild(deleteButton);

        evaluationList.appendChild(li);
    });
}

// =====================================
// SELECCIONAR EVALUACIÓN
// =====================================

function selectEvaluation(evaluationId) {

    const course = courses.find(c => c.id === selectedCourse);

    if (!course) return;

    const evaluation = course.evaluations.find(
        e => e.id === evaluationId
    );

    if (!evaluation) return;

    selectedEvaluation = evaluationId;

    renderEvaluations(course);
    showEvaluationDetails(evaluation);
}

// =====================================
// MOSTRAR DETALLES DE LA EVALUACIÓN
// =====================================

function showEvaluationDetails(evaluation) {

    const details = document.getElementById("evaluationDetails");

    details.innerHTML = `

        <div class="evaluation-details">

            <h2>${escapeHTML(evaluation.name)}</h2>

            <div class="evaluation-fields">

                <div class="field-group">
                    <label for="grade">Calificación</label>

                    <input
                        type="number"
                        id="grade"
                        min="0"
                        step="any"
                        value="${escapeHTML(evaluation.grade)}"
                        placeholder="Ej. 85"
                    >
                </div>

                <div class="field-group">
                    <label for="percentage">Porcentaje (%)</label>

                    <input
                        type="number"
                        id="percentage"
                        min="0"
                        max="100"
                        step="any"
                        value="${escapeHTML(evaluation.percentage)}"
                        placeholder="Ej. 30"
                    >
                </div>

                <div class="field-group">
                    <label for="date">Fecha</label>

                    <input
                        type="date"
                        id="date"
                        value="${escapeHTML(evaluation.date)}"
                    >
                </div>

            </div>

            <button class="save-evaluation" id="saveEvaluation">
                Guardar evaluación
            </button>

            <div id="evaluationResult"></div>

        </div>
    `;

    document.getElementById("saveEvaluation")
        .addEventListener("click", () => {
            saveEvaluation(evaluation);
        });

    if (evaluation.grade !== "" && evaluation.percentage !== "") {
        showResult(evaluation);
    }
}

// =====================================
// GUARDAR EVALUACIÓN
// =====================================

function saveEvaluation(evaluation) {

    const gradeInput = document.getElementById("grade");
    const percentageInput = document.getElementById("percentage");
    const dateInput = document.getElementById("date");

    const grade = gradeInput.value;
    const percentage = percentageInput.value;

    if (grade === "" || percentage === "") {
        alert("Completa la calificación y el porcentaje.");
        return;
    }

    const gradeNumber = Number(grade);
    const percentageNumber = Number(percentage);

    if (
        !Number.isFinite(gradeNumber) ||
        gradeNumber < 0 ||
        gradeNumber > 100
    ) {
        alert("La calificación debe estar entre 0 y 100.");
        return;
    }

    if (
        !Number.isFinite(percentageNumber) ||
        percentageNumber < 0 ||
        percentageNumber > 100
    ) {
        alert("El porcentaje debe estar entre 0 y 100.");
        return;
    }

    evaluation.grade = grade;
    evaluation.percentage = percentage;
    evaluation.date = dateInput.value;

    // Guardar información
    saveData();

    // Actualizar resultado individual
    showResult(evaluation);

    // Actualizar progreso del curso
    const course = courses.find(c => c.id === selectedCourse);

    if (course) {
        renderGradeProgress(course);
    }

    alert("Evaluación guardada correctamente.");
}

// =====================================
// MOSTRAR RESULTADO INDIVIDUAL
// =====================================

function showResult(evaluation) {

    const result = document.getElementById("evaluationResult");

    if (!result) return;

    const weightedGrade =
        Number(evaluation.grade) *
        Number(evaluation.percentage) / 100;

    result.innerHTML = `

        <div class="evaluation-result">

            <p>
                <strong>Calificación:</strong>
                ${escapeHTML(evaluation.grade)}
            </p>

            <p>
                <strong>Porcentaje:</strong>
                ${escapeHTML(evaluation.percentage)}%
            </p>

            <p>
                <strong>Aporte a la nota final:</strong>
                ${weightedGrade.toFixed(2)}
            </p>

            <p>
                <strong>Fecha:</strong>
                ${escapeHTML(evaluation.date || "No especificada")}
            </p>

        </div>
    `;
}

// =====================================
// CALCULAR NOTA ACUMULADA
// =====================================

function calculateCourseGrade(course) {

    return course.evaluations.reduce((total, evaluation) => {

        if (evaluation.grade === "" || evaluation.percentage === "") {
            return total;
        }

        const contribution =
            Number(evaluation.grade) *
            Number(evaluation.percentage) / 100;

        return total + contribution;

    }, 0);
}

// =====================================
// MOSTRAR BARRA DE PROGRESO
// =====================================

function renderGradeProgress(course) {

    const container = document.getElementById("gradeProgress");

    if (!container) return;

    const currentGrade = calculateCourseGrade(course);

    const progress = Math.min(
        Math.max(currentGrade, 0),
        100
    );

    const remaining = Math.max(
        PASSING_GRADE - currentGrade,
        0
    );

    const passed = currentGrade >= PASSING_GRADE;

    container.innerHTML = `

        <div class="grade-progress">

            <div class="grade-progress-header">

                <div>
                    <h2>Progreso del curso</h2>
                    <p>Nota mínima para aprobar: ${PASSING_GRADE}</p>
                </div>

                <div class="grade-number">
                    ${currentGrade.toFixed(2)}
                    <span>/ 100</span>
                </div>

            </div>

            <div class="progress-track">

                <div
                    class="progress-fill ${passed ? "passed" : ""}"
                    style="width: ${progress}%"
                ></div>

                <div class="passing-marker"></div>

            </div>

            <div class="progress-labels">
                <span>0</span>
                <span>70 (Aprobación)</span>
                <span>100</span>
            </div>

            <div class="grade-status ${passed ? "approved" : "pending"}">

                ${
                    passed
                    ? "¡Felicidades! Ya alcanzaste la nota para aprobar."
                    : `Te faltan ${remaining.toFixed(2)} puntos para aprobar.`
                }

            </div>

        </div>
    `;
}

// =====================================
// EVITAR INSERTAR HTML NO CONFIABLE
// =====================================

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// =====================================
// INICIAR APLICACIÓN
// =====================================

loadData();
renderCourses();
showWelcome();
