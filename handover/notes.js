(() => {
  const storageKey = "vt:handover:notes";
  const figures = Array.from(document.querySelectorAll("main figure"));
  const inputs = new Map();
  let notes = Object.create(null);
  let storageAvailable = true;

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (stored && typeof stored === "object" && !Array.isArray(stored)) {
      notes = Object.fromEntries(
        Object.entries(stored).filter((entry) => typeof entry[1] === "string"),
      );
    }
  } catch {
    storageAvailable = false;
  }

  const capturePath = (figure) => figure.querySelector("img").getAttribute("src");

  function persist(noteKey, value, status) {
    if (value) notes[noteKey] = value;
    else delete notes[noteKey];

    try {
      localStorage.setItem(storageKey, JSON.stringify(notes));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }

    if (status) {
      status.textContent = storageAvailable
        ? "Saved on this device."
        : "Kept for this session; browser storage is unavailable.";
    }

    window.filterCaptureIndex?.();
  }

  figures.forEach((figure, index) => {
    const image = figure.querySelector("img");
    if (!image) return;

    const noteKey = capturePath(figure);
    const id = `capture-note-${index + 1}`;
    const container = document.createElement("div");
    container.className = "capture-notes";

    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = `Notes for ${image.alt}`;

    const input = document.createElement("textarea");
    input.id = id;
    input.className = "capture-note";
    input.rows = 3;
    input.spellcheck = true;
    input.placeholder = "Add a note about this capture…";
    input.value = notes[noteKey] || "";

    const status = document.createElement("span");
    status.className = "capture-note-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    input.setAttribute("aria-describedby", `${id}-status`);
    status.id = `${id}-status`;

    input.addEventListener("input", () => persist(noteKey, input.value, null));
    input.addEventListener("change", () => {
      status.textContent = storageAvailable
        ? "Saved on this device."
        : "Kept for this session; browser storage is unavailable.";
    });

    container.append(label, input, status);
    figure.append(container);
    inputs.set(noteKey, input);
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey && event.key !== null) return;

    try {
      const stored = JSON.parse(event.newValue || "{}");
      notes = stored && typeof stored === "object" && !Array.isArray(stored)
        ? Object.fromEntries(
            Object.entries(stored).filter((entry) => typeof entry[1] === "string"),
          )
        : Object.create(null);
      inputs.forEach((input, noteKey) => {
        input.value = notes[noteKey] || "";
      });
      window.filterCaptureIndex?.();
    } catch {
      // Ignore malformed changes from another browser tab.
    }
  });
})();