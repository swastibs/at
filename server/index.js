import { createServer } from "http";
import { NODE_ENV, PORT } from "./src/shared/config/envConfig.js";
import chalk from "chalk";
import app from "./src/app.js";
import connectDB from "./src/shared/config/db.js";

function main() {
  connectDB();
  const server = createServer(app);

  server.listen(PORT, () => {
    console.log(
      `Server is running on ${chalk.blue(`http://localhost:${PORT}`)} in ${chalk.yellow(NODE_ENV)} mode.`,
    );
  });
}

main();
