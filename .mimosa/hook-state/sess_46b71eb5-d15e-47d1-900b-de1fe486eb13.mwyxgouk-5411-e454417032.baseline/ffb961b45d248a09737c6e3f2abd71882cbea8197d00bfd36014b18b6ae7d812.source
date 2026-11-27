import { describe, expect, it } from "vitest"
import { PIPELINE_STAGES, gatesExport, nextStage, stageIndex } from "../index"

describe("pipeline 阶段机", () => {
  it("七阶段齐备且顺序固定（规划 §6 契约）", () => {
    expect(PIPELINE_STAGES.map((s) => s.key)).toEqual([
      "intent", "spec", "scaffold", "populate", "gate", "preview", "export",
    ])
  })

  it("骨架（③）与门禁（⑤）/导出（⑦）确定性——不经 LLM", () => {
    for (const key of ["scaffold", "gate", "export"] as const) {
      expect(PIPELINE_STAGES[stageIndex(key)].llm).toBe(false)
    }
  })

  it("nextStage 语义：export 无后继，其余有", () => {
    expect(nextStage("intent")?.key).toBe("spec")
    expect(nextStage("export")).toBeNull()
  })

  it("门禁：P0 有问题即阻断导出", () => {
    expect(gatesExport("P0", 1)).toBe(false)
    expect(gatesExport("P1", 3)).toBe(true)
    expect(gatesExport("P2", 99)).toBe(true)
  })
})
