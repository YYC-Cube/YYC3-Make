import { defineConfig } from "vitest/config"

// 根测试入口：聚合 packages/* 的单测（CI 五段之 test）
export default defineConfig({
  test: {
    include: ["packages/*/src/__tests__/**/*.test.ts", "apps/portal/src/__tests__/**/*.test.ts"],
  },
})
