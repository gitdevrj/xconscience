/* Executa a coleta automática pelo terminal: npm run collect */
import { closeDb } from "../src/db";
import { runCollector } from "../src/lib/collector";

runCollector()
  .then((r) => {
    console.log(r.log.join("\n"));
    console.log(`\nTotal: ${r.found} encontrados · ${r.created} novos · ${r.errors} fontes com erro`);
  })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
    process.exit();
  });
