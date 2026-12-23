const boxes = [...document.querySelectorAll("input")];
const out = document.querySelector("output");
const button = document.querySelector("button");

function updateButton() {
  button.disabled = !boxes.some(box => box.checked);
}

browser.storage.local.get("options").then(({ options }) => {
  for (const box of boxes) {
    box.checked = options ? options[box.id] === true : true;
    box.disabled = false;
    box.addEventListener("change", updateButton);
  }
  updateButton();
}).catch(() => { out.textContent = "Não foi possível carregar as preferências."; });

button.addEventListener("click", async () => {
  const options = Object.fromEntries(boxes.map(box => [box.id, box.checked]));
  button.disabled = true;
  for (const box of boxes) box.disabled = true;
  out.textContent = "Importando…";
  try {
    out.textContent = await browser.runtime.sendMessage({ type: "import-selected", options });
  } catch {
    out.textContent = "Falha na importação. Tente novamente.";
  } finally {
    for (const box of boxes) box.disabled = false;
    updateButton();
  }
});
