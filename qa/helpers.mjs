export function makeLogger(results) {
  return function log(label, pass, detail = "") {
    results.push({ label, pass, detail });
    console.log(`${pass ? "PASS" : "FAIL"}: ${label}${detail ? " — " + detail : ""}`);
  };
}

export function summarize(results, name) {
  const failed = results.filter((r) => !r.pass);
  console.log(`\n=== ${name}: ${results.length - failed.length}/${results.length} passed ===`);
  if (failed.length) {
    failed.forEach((f) => console.log(`  FAIL: ${f.label}${f.detail ? " — " + f.detail : ""}`));
  }
  return { total: results.length, passed: results.length - failed.length, failed };
}
