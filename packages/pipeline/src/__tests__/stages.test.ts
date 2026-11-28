import { describe, expect, it } from "vitest"
import { PIPELINE_STAGES, FAMILY_AGENTS, stageAgents, gatesExport, nextStage, stageIndex } from "../stages"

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

  it("T15：每阶段标注家族成员（agents 数组非空且有 agentNote）", () => {
    for (const stage of PIPELINE_STAGES) {
      expect(stage.agents.length).toBeGreaterThan(0)
      expect(stage.agentNote).toBeTruthy()
    }
  })

  it("T15：FAMILY_AGENTS 8+1 成员齐备", () => {
    const expected = ["qianhang", "thinker", "bole", "tianshu", "grace", "grandmaster", "guardian", "prophet", "user"]
    for (const key of expected) {
      expect(FAMILY_AGENTS[key]).toBeDefined()
      expect(FAMILY_AGENTS[key].name).toBeTruthy()
      expect(FAMILY_AGENTS[key].emoji).toBeTruthy()
    }
  })

  it("T15：stageAgents 返回完整 Agent 信息", () => {
    const gateAgents = stageAgents("gate")
    expect(gateAgents.length).toBe(2) // grandmaster + guardian
    expect(gateAgents[0].name).toContain("宗师")
    expect(gateAgents[1].name).toContain("守护")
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
