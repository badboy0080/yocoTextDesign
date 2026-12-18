/** 启动扣分穷举检查前，让 Node 补上仓库里省略的 .js / .ts 扩展名。 */
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error?.code !== "ERR_MODULE_NOT_FOUND" || /\.(?:js|mjs|cjs|json|ts|tsx)$/.test(specifier)) {
        throw error;
      }
      try {
        return nextResolve(`${specifier}.js`, context);
      } catch (jsError) {
        if (!specifier.startsWith(".")) throw jsError;
        return nextResolve(`${specifier}.ts`, context);
      }
    }
  },
});
