const boxes = [...document.querySelectorAll("input")];
const out = document.querySelector("output");

browser.storage.local.get(["options", "status"]).then(({ options, status }) => {
  for (const box of boxes) box.checked = options ? options[box.id] : true;
  out.textContent = status || "";
});

browser.storage.onChanged.addListener(changes => {
  if (changes.status) out.textContent = changes.status.newValue;
});

document.querySelector("button").addEventListener("click", async () => {
  const options = Object.fromEntries(boxes.map(box => [box.id, box.checked]));
  await browser.storage.local.set({ options });
  browser.runtime.sendMessage("sync");
});
