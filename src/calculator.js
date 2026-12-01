import { money, pct, monthLabel } from "@/format.js";
import { count, clearCount } from "@/fx.js";
import { levelNote, LEVEL_HINT } from "@/levels.js";
import { syncMeter } from "@/meter.js";

const $ = (id) => document.getElementById(id);
const checked = (name) => document.querySelector('input[name="' + name + '"]:checked');
const getRadio = (name) => { const r = checked(name); return r ? r.value : ""; };
function setRadio(name, value) {
  const r = document.querySelector('input[name="' + name + '"][value="' + CSS.escape(String(value)) + '"]');
  if (r) r.checked = true;
  return !!r;
}

export function initCalculator({ A, C, onRender, onAction }) {
  const basicEl = $("basic"), basicError = $("basic-error"),
    cityField = $("city-field"), pensNote = $("pens-note"),
    factorCustomField = $("factor-custom-field"), factorCustomEl = $("factor-custom"),
    rangeEl = $("factor-range"), readoutEl = $("factor-readout"), tagEl = $("factor-tag"),
    newDaEl = $("newDa"), da2027El = $("da2027"),
    hraXEl = $("newHraX"), hraYEl = $("newHraY"), hraZEl = $("newHraZ"),
    implEl = $("impl"), incHraEl = $("incHra"), levelNoteEl = $("level-note"),
    copyFlash = $("copy-flash"),
    kNewBasic = $("k-new-basic"), kMoInc = $("k-mo-inc"),
    kYrInc = $("k-yr-inc"), kArrears = $("k-arrears"),
    tSummary = $("t-summary"), tScenarios = $("t-scenarios"),
    minPayLine = $("min-pay-line"), arrearsByYear = $("arrears-by-year");

  let lastSignature = "";

  function readInputs() {
    const preset = getRadio("factorPreset");
    let factor;
    if (preset === "custom") {
      factor = Math.max(0.01, Number(factorCustomEl.value) || 1);
    } else {
      factor = Number(preset) || 2.57;
    }
    return {
      mode: getRadio("mode"),
      basic: Math.max(0, Number(basicEl.value) || 0),
      level: getRadio("level"),
      city: getRadio("city"),
      factor,
      hraRates: A.currentHra,
      newHra: {
        X: Number(hraXEl.value) || 0,
        Y: Number(hraYEl.value) || 0,
        Z: Number(hraZEl.value) || 0
      },
      newDa: Number(newDaEl.value) || 0,
      da2027: Number(da2027El.value) || 0,
      implementationMonth: implEl.value || "2028-01",
      includeHra: !!incHraEl.checked
    };
  }

  function applyDefaults() {
    setRadio("mode", A.defaults.mode);
    basicEl.value = A.defaults.basic;
    setRadio("level", A.defaults.level);
    setRadio("city", A.defaults.city);
    setRadio("factorPreset", String(A.defaults.factor));
    factorCustomEl.value = A.defaults.factor;
    factorCustomField.hidden = true;
    newDaEl.value = A.defaultNewDa;
    da2027El.value = A.defaultDa2027;
    hraXEl.value = A.defaultNewHra.X;
    hraYEl.value = A.defaultNewHra.Y;
    hraZEl.value = A.defaultNewHra.Z;
    implEl.value = A.defaults.implementationMonth;
    incHraEl.checked = A.defaults.includeHra;
    toggleCity();
    toggleCustomFactor();
  }

  function toggleCity() {
    cityField.hidden = getRadio("mode") !== "employee";
    pensNote.hidden = !cityField.hidden;
  }
  function toggleCustomFactor() {
    factorCustomField.hidden = getRadio("factorPreset") !== "custom";
  }

  function syncControls() {
    const i = readInputs();
    syncMeter({ factor: i.factor, presetValue: getRadio("factorPreset"), rangeEl, readoutEl, tagEl });
    levelNoteEl.innerHTML = i.level ? levelNote(i.level, i.basic) : LEVEL_HINT;
  }

  function writeUrl() {
    const i = readInputs();
    const q = new URLSearchParams();
    q.set("mode", i.mode);
    q.set("basic", i.basic);
    if (i.level) q.set("level", i.level);
    q.set("city", i.city);
    q.set("factor", i.factor);
    q.set("newDa", i.newDa);
    q.set("da2027", i.da2027);
    q.set("hX", i.newHra.X); q.set("hY", i.newHra.Y); q.set("hZ", i.newHra.Z);
    q.set("impl", i.implementationMonth);
    q.set("hraArr", i.includeHra ? "1" : "0");
    return location.pathname + "?" + q.toString();
  }

  function readUrl() {
    const q = new URLSearchParams(location.search);
    if (!q.toString()) return;
    if (q.has("mode")) setRadio("mode", q.get("mode"));
    if (q.has("basic")) basicEl.value = q.get("basic");
    if (q.has("level")) setRadio("level", q.get("level"));
    if (q.has("city")) setRadio("city", q.get("city"));
    if (q.has("factor")) {
      const f = Number(q.get("factor"));
      const preset = A.fitmentPresets.find((p) => Math.abs(p - f) < 1e-6);
      if (preset !== undefined) {
        setRadio("factorPreset", String(preset));
      } else {
        setRadio("factorPreset", "custom");
        factorCustomEl.value = f;
      }
    }
    if (q.has("newDa")) newDaEl.value = q.get("newDa");
    if (q.has("da2027")) da2027El.value = q.get("da2027");
    if (q.has("hX")) hraXEl.value = q.get("hX");
    if (q.has("hY")) hraYEl.value = q.get("hY");
    if (q.has("hZ")) hraZEl.value = q.get("hZ");
    if (q.has("impl")) implEl.value = q.get("impl");
    if (q.has("hraArr")) incHraEl.checked = q.get("hraArr") === "1";
    toggleCity();
    toggleCustomFactor();
  }

  function render(cause) {
    const i = readInputs();
    const signature = JSON.stringify(i);
    if (cause === "change" && signature === lastSignature) return;
    lastSignature = signature;
    const play = cause !== "init" && cause !== "reset";

    const empty = !i.basic || i.basic <= 0;
    basicError.hidden = !empty;
    basicEl.toggleAttribute("aria-invalid", empty);
    if (empty) {
      [kNewBasic, kMoInc, kYrInc, kArrears].forEach(clearCount);
      tSummary.innerHTML = '<tr><td colspan="3">Enter a basic pay to see results.</td></tr>';
      tScenarios.innerHTML = "";
      arrearsByYear.innerHTML = "";
      minPayLine.textContent = "";
      onRender({ i, r: null, scen: [], cause, play });
      return;
    }
    const r = C.compute(i, A);

    count(kNewBasic, r.newBasic, money, play);
    count(kMoInc, r.diffMonthly, (v) => money(v) + " (" + pct(r.diffPct) + ")", play);
    count(kYrInc, r.diffAnnual, money, play);
    count(kArrears, r.arrears.total, money, play);

    const isEmp = i.mode === "employee";
    const curDaLabel = "DA @ " + r.currentDaPct + "%";
    const hraLabelCur = "HRA @ " + (A.currentHra[i.city] || 0) + "% (" + i.city + ")";
    const rows = [
      ["Basic " + (isEmp ? "pay" : "pension"), r.currentGross.basic, r.newGross.basic],
      [isEmp ? curDaLabel : "DR @ " + r.currentDaPct + "%", r.currentGross.da, r.newGross.da]
    ];
    if (isEmp) rows.push([hraLabelCur, r.currentGross.hra, r.newGross.hra]);
    rows.push(["Monthly total", r.currentGross.total, r.newGross.total]);
    tSummary.innerHTML = rows.map((row, idx) => {
      const cls = idx === rows.length - 1 ? ' class="total-row"' : "";
      return "<tr" + cls + "><td>" + row[0] + "</td><td>" + money(row[1]) + "</td><td>" + money(row[2]) + "</td></tr>";
    }).join("");

    minPayLine.textContent =
      "New minimum pay (\u20B918,000 \u00D7 " + i.factor.toFixed(2) + ") = " + money(r.newMinPay) + ".";

    const scen = C.scenarios(i, A);
    tScenarios.innerHTML = scen.map((s) => {
      const sel = Math.abs(s.factor - i.factor) < 1e-6;
      const tag = s.factor === 2.57 ? '<span class="tag">7th CPC</span>' : (s.factor === 3.83 ? '<span class="tag demand">Demand</span>' : "");
      return "<tr" + (sel ? ' class="highlight-row" aria-current="true"' : "") + ' tabindex="0" data-factor="' + s.factor + '"><td>' +
        s.factor.toFixed(2) + tag + "</td><td>" + money(s.newBasic) + "</td><td>" + money(s.newGross) +
        "</td><td>" + money(s.totalArrears) + "</td></tr>";
    }).join("");

    const years = Object.keys(r.arrears.byYear).sort();
    if (!years.length) {
      arrearsByYear.innerHTML = '<p class="hint">Implementation is on or before the effective date, so no arrears.</p>';
    } else {
      arrearsByYear.innerHTML = years.map((y, idx) => {
        const rowsY = r.arrears.byYear[y];
        const yTotal = rowsY.reduce((a, b) => a + b.arrear, 0);
        const tbl =
          '<div class="scroll-x"><table><thead><tr><th>Month</th><th>DA %</th><th>Old pay + DA</th><th>New pay + DA</th><th>Arrear</th></tr></thead><tbody>' +
          rowsY.map((rr) =>
            "<tr><td>" + monthLabel(rr.month) + "</td><td>" + rr.daPct + "%</td><td>" +
            money(rr.oldPay) + "</td><td>" + money(rr.newPay) + "</td><td>" + money(rr.arrear) + "</td></tr>"
          ).join("") + "</tbody></table></div>";
        const open = idx === 0 ? " open" : "";
        return '<details class="year-block"' + open + ' data-testid="year-block-' + y + '"><summary><span>' + y +
          "</span><span>" + money(yTotal) + "</span></summary>" + tbl + "</details>";
      }).join("");
    }

    onRender({ i, r, scen, cause, play });
  }

  function flash(text, ms) {
    copyFlash.textContent = text;
    setTimeout(() => { copyFlash.textContent = ""; }, ms);
  }

  function copyResult() {
    const i = readInputs();
    const r = C.compute(i, A);
    const lines = [
      "8th Pay Commission estimate",
      "Mode: " + (i.mode === "employee" ? "Employee" : "Pensioner"),
      "Current basic: " + money(i.basic) + (i.mode === "employee" ? " | City: " + i.city : ""),
      "Fitment factor: " + i.factor.toFixed(2),
      "New basic: " + money(r.newBasic),
      "Current monthly gross: " + money(r.currentGross.total),
      "New monthly gross: " + money(r.newGross.total),
      "Monthly increase: " + money(r.diffMonthly) + " (" + pct(r.diffPct) + ")",
      "Annual increase: " + money(r.diffAnnual),
      "Implementation month: " + i.implementationMonth,
      "Total arrears (Jan 2026 to month before impl.): " + money(r.arrears.total),
      "HRA in arrears: " + (i.includeHra ? "yes" : "no"),
      "",
      "Source: shyamkotnana.com/tools/8th-pay-commission/ (estimates only)"
    ].join("\n");
    navigator.clipboard.writeText(lines).then(() => {
      flash("Copied", 1500);
      onAction("copy");
    }).catch(() => flash("Copy failed", 1500));
  }

  function shareLink() {
    const url = location.origin + writeUrl();
    navigator.clipboard.writeText(url).then(() => {
      flash("Link copied", 1500);
      onAction("share");
    }).catch(() => {
      history.replaceState(null, "", writeUrl());
      flash("Link in address bar", 1800);
    });
  }

  function reset() {
    applyDefaults();
    history.replaceState(null, "", location.pathname);
    syncControls();
    render("reset");
    onAction("reset");
  }

  function onChange(cause = "change") {
    toggleCity();
    toggleCustomFactor();
    syncControls();
    render(cause);
    history.replaceState(null, "", writeUrl());
  }

  function setFactor(f) {
    const preset = A.fitmentPresets.find((p) => Math.abs(p - f) < 1e-6);
    if (preset !== undefined) {
      setRadio("factorPreset", String(preset));
    } else {
      setRadio("factorPreset", "custom");
      factorCustomEl.value = f;
    }
  }

  function wire() {
    const textInputs = [basicEl, factorCustomEl, newDaEl, da2027El, hraXEl, hraYEl, hraZEl, implEl];
    textInputs.forEach((el) => {
      el.addEventListener("input", () => onChange());
      el.addEventListener("change", () => onChange());
    });
    incHraEl.addEventListener("change", () => onChange());
    ["mode", "city", "factorPreset"].forEach((name) => {
      document.querySelectorAll('input[name="' + name + '"]').forEach((el) =>
        el.addEventListener("change", () => onChange()));
    });
    document.querySelectorAll('input[name="level"]').forEach((el) =>
      el.addEventListener("change", () => onChange("level")));

    rangeEl.addEventListener("input", () => {
      setFactor(Math.round(Number(rangeEl.value) * 100) / 100);
      onChange("meter");
    });

    levelNoteEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-load-pay]");
      if (!btn) return;
      basicEl.value = btn.dataset.loadPay;
      onChange("level-pay");
    });

    document.querySelectorAll("[data-step-for]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = $(btn.dataset.stepFor);
        if (Number(btn.dataset.step) > 0) input.stepUp(); else input.stepDown();
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });

    const pickRow = (row) => {
      if (!row || !row.dataset.factor) return;
      setFactor(Number(row.dataset.factor));
      onChange("scenario");
    };
    tScenarios.addEventListener("click", (e) => pickRow(e.target.closest("tr")));
    tScenarios.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      pickRow(e.target.closest("tr"));
    });

    $("console").addEventListener("submit", (e) => e.preventDefault());
    $("copy-btn").addEventListener("click", copyResult);
    $("share-btn").addEventListener("click", shareLink);
    $("reset-btn").addEventListener("click", reset);
  }

  return {
    boot() {
      applyDefaults();
      readUrl();
      wire();
      syncControls();
      render("init");
    }
  };
}
