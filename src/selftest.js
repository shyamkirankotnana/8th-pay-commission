export function runSelfTests(A, C) {
  const defaults = {
    hraRates: A.currentHra,
    newHra: A.defaultNewHra,
    newDa: 0,
    da2027: A.defaultDa2027,
    includeHra: false
  };
  const tests = [];

  (function () {
    const r = C.compute(Object.assign({}, defaults, {
      mode: "employee", basic: 18000, factor: 2.57, city: "X",
      implementationMonth: "2028-01"
    }), A);
    tests.push({
      name: "18000 x 2.57, city X, impl 2028-01",
      checks: [
        ["new basic = 46260", r.newBasic === 46260],
        ["current gross = 34740 (DA 63%)", r.currentGross.total === 34740],
        ["new gross = 57362", r.newGross.total === 57362],
        ["new min pay = 46260", r.newMinPay === 46260],
        ["arrears = 4,09,320", r.arrears.total === 409320]
      ]
    });
  })();

  (function () {
    const r = C.compute(Object.assign({}, defaults, {
      mode: "employee", basic: 18000, factor: 2.57, city: "X",
      implementationMonth: "2027-01"
    }), A);
    tests.push({
      name: "18000 x 2.57, impl 2027-01, HRA out",
      checks: [
        ["arrears = 2,06,280", r.arrears.total === 206280]
      ]
    });
  })();

  (function () {
    const r = C.compute(Object.assign({}, defaults, {
      mode: "employee", basic: 44900, factor: 1.92, city: "X",
      implementationMonth: "2028-01"
    }), A);
    tests.push({
      name: "44900 x 1.92",
      checks: [["new basic = 86208", r.newBasic === 86208]]
    });
  })();

  (function () {
    const r = C.compute(Object.assign({}, defaults, {
      mode: "pensioner", basic: 9000, factor: 2.57, city: "X",
      implementationMonth: "2028-01"
    }), A);
    tests.push({
      name: "Pensioner 9000 x 2.57",
      checks: [["new basic pension = 23130", r.newBasic === 23130]]
    });
  })();

  let pass = 0, fail = 0;
  const lines = tests.map(function (t) {
    const inner = t.checks.map(function (c) {
      if (c[1]) { pass++; return "  PASS " + c[0]; }
      fail++; return "  FAIL " + c[0];
    }).join("\n");
    return t.name + "\n" + inner;
  }).join("\n\n");

  return { pass: pass, fail: fail, report: lines };
}

export function headline(res) {
  const total = res.pass + res.fail;
  return res.fail === 0 ? "SELFTEST PASS " + total + "/" + total : "SELFTEST FAIL " + res.pass + "/" + total;
}

export function maybeSelfTest(A, C) {
  const q = new URLSearchParams(location.search);
  if (q.get("selftest") !== "1") return;
  const res = runSelfTests(A, C);
  const box = document.getElementById("selftest");
  const failures = res.report.split("\n").filter((l) => l.trim().startsWith("FAIL")).map((l) => l.trim());
  box.hidden = false;
  box.classList.toggle("pass", res.fail === 0);
  box.classList.toggle("fail", res.fail > 0);
  const strong = document.createElement("strong");
  strong.textContent = headline(res);
  const pre = document.createElement("pre");
  pre.textContent = failures.length ? failures.join("\n") + "\n\n" + res.report : res.report;
  box.replaceChildren(strong, pre);
  console.log("[8th CPC self-test]\n" + res.report);
  console.log(headline(res));
}
