import { z } from "zod";

// Zod's optional JIT uses dynamic evaluation, which the browser CSP blocks.
z.config({ jitless: true });

export { z };
