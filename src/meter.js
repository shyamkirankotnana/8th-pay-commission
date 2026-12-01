const MIN = 1;
const MAX = 4;

function presetNote(f) {
  if (f === 2.57) return "7th CPC";
  if (f === 3.83) return "staff demand";
  return "";
}

export function renderMeter(presets, chipsEl, ticksEl) {
  chipsEl.innerHTML = presets.map((f) => {
    const note = presetNote(f);
    return '<label class="chip"><input type="radio" name="factorPreset" value="' + f + '"><span>' +
      f.toFixed(2) + (note ? " <small>(" + note + ")</small>" : "") + "</span></label>";
  }).join("") +
    '<label class="chip"><input type="radio" name="factorPreset" value="custom"><span>Custom&hellip;</span></label>';

  let lastLabelled = -Infinity;
  ticksEl.innerHTML = presets.map((f) => {
    const showLabel = f - lastLabelled >= 0.3;
    if (showLabel) lastLabelled = f;
    return '<span style="left:' + ((f - MIN) / (MAX - MIN)) * 100 + '%">' + (showLabel ? f.toFixed(2) : "") + "</span>";
  }).join("");
}

export function syncMeter({ factor, presetValue, rangeEl, readoutEl, tagEl }) {
  const clamped = Math.min(MAX, Math.max(MIN, factor));
  if (Number(rangeEl.value) !== clamped) rangeEl.value = clamped;
  rangeEl.style.setProperty("--fill", ((clamped - MIN) / (MAX - MIN)) * 100 + "%");
  readoutEl.textContent = "\u00D7" + factor.toFixed(2);

  tagEl.classList.remove("custom", "demand");
  if (presetValue === "custom") {
    tagEl.textContent = "Custom";
    tagEl.classList.add("custom");
  } else if (factor === 3.83) {
    tagEl.textContent = "Staff demand";
    tagEl.classList.add("demand");
  } else if (factor === 2.57) {
    tagEl.textContent = "7th CPC";
  } else {
    tagEl.textContent = "Preset";
  }
}
