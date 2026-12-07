// Study 1, Table 3. Columns follow the three published response periods.
const periods = ["January 2019 to January 2020", "March to May 2020", "June 2020 to July 2021"];
const select = document.getElementById("theme");
const bars = document.querySelectorAll(".bar");
function updateChart() {
  const theme = select.selectedOptions[0];
  const values = theme.dataset.shares.split(",").map(Number);
  const readings = values.map((value, index) => {
    const percent = value.toFixed(1) + "%";
    bars[index].style.setProperty("--h", (value / 20 * 100) + "%");
    bars[index].querySelector("b").textContent = percent;
    return periods[index] + ", " + percent + ".";
  });
  document.getElementById("chart-reading").textContent = theme.text + ". " + readings.join(" ");
}

select.disabled = false;
select.addEventListener("change", updateChart);
window.addEventListener("pageshow", updateChart);
const copy = document.getElementById("copy");
const instruction = document.getElementById("instruction");
const feedback = document.getElementById("feedback");
copy.hidden = false;
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(instruction.textContent);
    feedback.textContent = "Copied";
  } catch {
    document.getElementById("prompt-details").open = true;
    const range = document.createRange();
    range.selectNodeContents(instruction);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Instruction selected. Use your device’s copy command.";
  }
});
