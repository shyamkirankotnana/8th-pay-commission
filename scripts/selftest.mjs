import fs from "node:fs";
import vm from "node:vm";
import { runSelfTests, headline } from "../src/selftest.js";

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
for (const file of ["assumptions.js", "calc.js"]) {
  vm.runInContext(fs.readFileSync(new URL("../public/logic/" + file, import.meta.url), "utf8"), ctx);
}

const res = runSelfTests(ctx.ASSUMPTIONS, ctx.CALC);
console.log(res.report + "\n");
console.log(headline(res));
process.exit(res.fail === 0 ? 0 : 1);
