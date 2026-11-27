"use client"

// 注：@yyc3/ui barrel 顶层引 Form（react-hook-form），RHF 7.92 的 react-server
// 导出条件会剥离 FormProvider/Controller——页面级消费 ui 包须 "use client"
// （ui 包 server-safe 子入口拆分已登记治理域观察项）。
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@yyc3/ui"
import { PIPELINE_STAGES } from "@yyc3-make/pipeline"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// M0' 门户骨架页：渲染管线阶段机（来自 @yyc3-make/pipeline），
// 并消费 @yyc3/ui（底座自证）。chat/SPEC 编辑器按 M1 迭代。
export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-10">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">YYC3-Make · 言构</h1>
        <p className="text-sm opacity-60">描述 → 生产级 Next.js 项目（M0&apos; 骨架已就位）</p>
      </div>

      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle>七阶段生成管线</CardTitle>
          <CardDescription>
            骨架确定性、填充智能化——③⑤⑦ 不经 LLM（阶段机内核来自 @yyc3-make/pipeline）
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PIPELINE_STAGES.map((s) => (
              <li key={s.key} className="flex items-center gap-3 rounded border border-white/10 px-3 py-2">
                <span className="text-xs opacity-50">{s.id}</span>
                <span className="text-sm font-medium">{s.name}</span>
                <Badge variant={s.llm ? "default" : "secondary"}>{s.llm ? "LLM" : "确定性"}</Badge>
                <span className="ml-auto text-xs opacity-40">{s.agent}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Button variant="outline" disabled>
        chat 入口 · M1 上线
      </Button>
    </main>
  )
}
