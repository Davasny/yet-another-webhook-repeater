import { Command } from "commander";

import { runListenCommand } from "@/entrypoints/cli/commands/listen";
import { runLoginCommand } from "@/entrypoints/cli/commands/login";
import { runLogoutCommand } from "@/entrypoints/cli/commands/logout";
import { runProjectsCommand } from "@/entrypoints/cli/commands/projects";
import { getCliConfigFilePath } from "@/entrypoints/cli/config";

const program = new Command();

program
  .name("yawr")
  .description("Yet Another Webhook Repeater CLI")
  .showHelpAfterError();

program
  .command("login")
  .description("Authenticate this device with the web app")
  .option("--base-url <url>", "Override the app base URL")
  .action(runLoginCommand);

program
  .command("projects")
  .description("List projects available to the current CLI session")
  .action(runProjectsCommand);

program
  .command("listen")
  .description("Subscribe to scoped project realtime events")
  .option("--project <selector>", "Project id, slug, or project key")
  .option(
    "--forward-to <url>",
    "Forward each received event to a local base URL",
  )
  .option("--port <port>", "Shortcut for forwarding to http://127.0.0.1:<port>")
  .option(
    "--attempts <count>",
    "Max delivery attempts for the CLI forwarding target (1-5)",
  )
  .action(runListenCommand);

program
  .command("logout")
  .description("Revoke the saved CLI session")
  .action(runLogoutCommand);

program.addHelpText("after", `\nConfig file: ${getCliConfigFilePath()}`);

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Unexpected CLI failure.",
  );
  process.exitCode = 1;
});
