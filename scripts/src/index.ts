import { hideBin } from "yargs/helpers";
import yargs from "yargs";
import createMint from "./commands/createMint";
import initializeConfig from "./commands/initializeConfig";
import topUpVault from "./commands/topUpVault";
import queryConfig from "./commands/queryConfig";
import simulateClaim from "./commands/simulateClaim";
import { loadEnvironment } from "./utils/env";

loadEnvironment();

yargs(hideBin(process.argv))
  .scriptName("dogerun")
  .command(createMint)
  .command(initializeConfig)
  .command(topUpVault)
  .command(queryConfig)
  .command(simulateClaim)
  .demandCommand(1, "Specify a command to run")
  .strictCommands()
  .help()
  .parse();
