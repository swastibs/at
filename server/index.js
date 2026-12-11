import { createServer } from "http";
import { NODE_ENV, PORT } from "./src/common/config/envConfig.js";
import chalk from "chalk";
import app from "./src/app.js";
import connectDB from "./src/common/config/db.js";
import { verifyEmailTransport } from "./src/common/utils/email.js";

function main() {
  connectDB();
  void verifyEmailTransport();
  const server = createServer(app);

  server.listen(PORT, () => {
    console.log(
      `Server is running on ${chalk.blue(`http://localhost:${PORT}`)} in ${chalk.yellow(NODE_ENV)} mode.`,
    );
  });
}

main();
