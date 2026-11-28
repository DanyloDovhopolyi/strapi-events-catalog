import { setupServer } from "msw/node";

/** No default handlers: every test declares its own network with `server.use()`. */
export const server = setupServer();
