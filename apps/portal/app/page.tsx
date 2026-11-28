"use client"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// M1-Stage1 门户：chat 输入 → /api/generate（①意图②SPEC③骨架）→
// 展示 SPEC 卡与产物路径。④填充/⑥预览留 Stage2。
import * as UI from "@yyc3/ui"
import { PIPELINE_STAGES, INDUSTRY_TEMPLATE_MAP, FAMILY_AGENTS, REFERENCE_PROJECTS } from "@yyc3-make/pipeline/core" // core 子入口：浏览器安全
import { useState } from "react"

const {
  Alert, AlertDescription, AlertTitle, Badge, Button, Card, CardContent, CardDescription,
  CardHeader, CardTitle, Input, Label, Separator, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger,
} = UI

interface GenResponse {
  spec?: { projectName: string; industry: string; template: string; pages: string[]; bom: Record<string, string>; theme?: string }
  result?: { outDir: string; filesCopied: number; specPath: string }
  populate?: { file: string; engine: string }
  gate?: { verdict: string; checksRun: number; issues: Array<{ level: string; rule: string; message: string }> }
  exportAllowed?: boolean
  bomAudit?: { total: number; compliant: number; rate: number; violations: string[] }
  timing?: { intent: number; scaffold: number; populate: number; gate: number; total: number }
  agentTrace?: Array<{ stage: string; name: string; agents: string[]; note?: string; ms: number }>
  reference?: { name: string; description: string; suggestedComponents: string[] }
  recommendedComponents?: string[]
  preview?: { mode: string; devCommand: string }
  error?: string
}

interface ProjectSummary {
  name: string; industry: string; template: string; createdAt: string
  hasDockerfile: boolean; hasCI: boolean; fileCount: number
}

export default function HomePage() {
  const [intent, setIntent] = useState("")
  const [reference, setReference] = useState("")
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<GenResponse | null>(null)
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null)
  const [showProjects, setShowProjects] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportResult, setExportResult] = useState<{ url?: string; error?: string } | null>(null)
  const [imageTag, setImageTag] = useState("")
  const [deploying, setDeploying] = useState(false)
  const [deployResult, setDeployResult] = useState<{ plan?: { image: string; hostPort: number; remoteDir: string }; ps?: string; error?: string } | null>(null)
  const [previewCode, setPreviewCode] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  async function loadProjects() {
    setShowProjects(true); setProjects(null)
    try {
      const res = await fetch("/api/projects")
      const j = await res.json()
      setProjects(j.projects ?? [])
    } catch { setProjects([]) }
  }

  async function loadPreview() {
    if (!data?.spec) return
    setPreviewCode(null); setPreviewUrl(null)
    try {
      const res = await fetch("/api/preview?project=" + data.spec.projectName)
      const j = await res.json()
      if (j.code) setPreviewCode(j.code)
      if (deployResult?.plan?.hostPort) {
        setPreviewUrl("http://100.65.172.88:" + deployResult.plan.hostPort)
      }
    } catch { /* 静默 */ }
  }

  async function deployToNas() {
    if (!data?.spec) return
    setDeploying(true); setDeployResult(null)
    try {
      const res = await fetch("/api/deploy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ project: data.spec.projectName, imageTag }),
      })
      const j = await res.json()
      setDeployResult(j.plan ? { plan: j.plan, ps: j.ps } : { error: j.error ?? "部署失败" })
    } catch (e) {
      setDeployResult({ error: e instanceof Error ? e.message : "网络错误" })
    } finally {
      setDeploying(false)
    }
  }

  // T7 规格卡：编辑后重新生成
  const [editIndustry, setEditIndustry] = useState<string>("")
  const [editName, setEditName] = useState<string>("")

  async function regenerateWithSpec() {
    if (!data?.spec) return
    const name = editName.trim() || data.spec.projectName
    const industry = editIndustry || data.spec.industry
    const intent = `做一个${industry}「${name}」`
    setIntent(intent)
    await generate()
  }

  async function exportTo(target: "github" | "local") {
    if (!data?.spec) return
    setExporting(true); setExportResult(null)
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ project: data.spec.projectName, mode: target }),
      })
      const j = await res.json()
      setExportResult(j.result ? { url: j.result.url } : { error: j.error ?? "导出失败" })
    } catch (e) {
      setExportResult({ error: e instanceof Error ? e.message : "网络错误" })
    } finally {
      setExporting(false)
    }
  }

  async function generate() {
    setLoading(true); setData(null)
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ intent, reference: reference || undefined }),
      })
      setData(await res.json())
    } catch (e) {
      setData({ error: e instanceof Error ? e.message : "网络错误" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen space-y-8 p-10">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">YYC3-Make · 言构</h1>
          <p className="text-xs opacity-50">chat → SPEC → 骨架 → 填充 → 门禁 → 导出 → NAS 部署</p>
        </div>
        <Button size="sm" variant="ghost" onClick={loadProjects}>
          {showProjects ? "隐藏项目" : "项目列表"}
        </Button>
      </header>

      {showProjects && (
        <Card className="mx-auto w-full max-w-3xl">
          <CardHeader><CardTitle className="text-sm">已生成项目（{projects?.length ?? "…"}）</CardTitle></CardHeader>
          <CardContent>
            {projects === null ? <Skeleton className="h-8 w-full" /> : projects.length === 0 ? (
              <p className="text-xs opacity-50">暂无项目——上方输入意图生成第一个</p>
            ) : (
              <div className="space-y-1">
                {projects.map((p) => (
                  <div key={p.name} className="flex items-center gap-2 text-xs">
                    <Badge variant="outline" className="font-mono">{p.name}</Badge>
                    <Badge variant="secondary">{p.industry}</Badge>
                    <span className="opacity-40">{p.template}</span>
                    <span className="ml-auto opacity-30">{p.fileCount} 文件</span>
                    {p.hasDockerfile && <Badge variant="outline" className="text-[9px]">🐳</Badge>}
                    {p.hasCI && <Badge variant="outline" className="text-[9px]">CI</Badge>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="mx-auto w-full max-w-3xl">
        <CardHeader>
          <CardTitle>描述你想构建的项目</CardTitle>
          <CardDescription>示例：做一个音乐播放器「my-music」；医疗问诊系统；金融量化看板</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="intent">意图</Label>
            <Input
              id="intent"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="做一个 AI 智能体平台「demo-app」"
              onKeyDown={(e) => e.key === "Enter" && !loading && generate()}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="ref">参考项目（可选——风格迁移 + 组件推荐）</Label>
            <select
              id="ref"
              className="w-full rounded-md border border-white/10 bg-zinc-900 px-3 py-1.5 text-sm"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            >
              <option value="">— 无参考 —</option>
              {REFERENCE_PROJECTS.map((r) => (
                <option key={r.name} value={r.name}>{r.name}（{r.industry}）</option>
              ))}
            </select>
          </div>
          <Button onClick={generate} disabled={loading || intent.trim().length < 2}>
            {loading ? "生成中…" : "生成骨架"}
          </Button>
        </CardContent>
      </Card>

      {loading && (
        <div className="mx-auto max-w-3xl space-y-2">
          <Skeleton className="h-6 w-2/3" /><Skeleton className="h-6 w-1/2" />
        </div>
      )}

      {data?.error && (
        <Alert className="mx-auto max-w-3xl">
          <AlertTitle>生成失败</AlertTitle>
          <AlertDescription>{data.error}</AlertDescription>
        </Alert>
      )}

      {data?.spec && data.result && (
        <Card className="mx-auto w-full max-w-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              SPEC · {data.spec.projectName} <Badge>{data.spec.industry}</Badge>
            </CardTitle>
            <CardDescription>模板 {data.spec.template} ｜ 复制 {data.result.filesCopied} 文件</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="font-mono text-xs opacity-70">产物：{data.result.outDir}</div>
            <Separator />
            <Tabs defaultValue="gate">
              <TabsList>
                <TabsTrigger value="spec">规格卡</TabsTrigger>
                <TabsTrigger value="gate">门禁{data.gate ? ` · ${data.gate.verdict}` : ""}</TabsTrigger>
                <TabsTrigger value="bom">BOM</TabsTrigger>
                <TabsTrigger value="preview">预览</TabsTrigger>
                <TabsTrigger value="export">导出</TabsTrigger>
                <TabsTrigger value="stages">管线</TabsTrigger>
              </TabsList>
              <TabsContent value="spec" className="space-y-3 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>行业</Label>
                    <select
                      className="w-full rounded-md border border-white/10 bg-zinc-900 px-3 py-1.5 text-sm"
                      value={editIndustry || data.spec.industry}
                      onChange={(e) => setEditIndustry(e.target.value)}
                    >
                      {Object.keys(INDUSTRY_TEMPLATE_MAP).map((ind) => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>项目名</Label>
                    <Input value={editName || data.spec.projectName} onChange={(e) => setEditName(e.target.value)} className="font-mono" />
                  </div>
                </div>
                <div className="text-xs opacity-50">
                  模板：{INDUSTRY_TEMPLATE_MAP[(editIndustry || data.spec.industry) as keyof typeof INDUSTRY_TEMPLATE_MAP]} ｜ 主题：{data.spec.theme}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="opacity-50">页面：</span>
                  {data.spec.pages.map((p) => <Badge key={p} variant="secondary">{p}</Badge>)}
                </div>
                {data.reference && (
                  <div className="space-y-1 rounded-md border border-white/10 bg-white/[0.02] p-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">参考</Badge>
                      <span className="font-medium">{data.reference.name}</span>
                    </div>
                    <div className="opacity-60">{data.reference.description}</div>
                    <div className="flex flex-wrap gap-1">
                      {data.reference.suggestedComponents.map((c) => (
                        <Badge key={c} variant="secondary" className="text-[9px]">{c}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                <Button size="sm" onClick={regenerateWithSpec} disabled={loading}>
                  按此规格重新生成
                </Button>
              </TabsContent>
              <TabsContent value="gate" className="space-y-2 pt-2">
                {data.gate && (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant={data.gate.verdict === "PASS" ? "default" : "destructive"}>{data.gate.verdict}</Badge>
                      <span className="opacity-50">{data.gate.checksRun} 项检查</span>
                      <Badge variant={data.exportAllowed ? "secondary" : "outline"}>
                        {data.exportAllowed ? "导出放行" : "导出阻断"}
                      </Badge>
                    </div>
                    {data.gate.issues.length === 0 ? (
                      <div className="text-xs opacity-60">零问题（P0/P1/P2 全清）</div>
                    ) : (
                      data.gate.issues.map((i) => (
                        <div key={i.rule} className="text-xs">
                          <Badge variant="outline">{i.level}</Badge> <span className="font-mono">{i.rule}</span> — {i.message}
                        </div>
                      ))
                    )}
                    {data.populate && <div className="font-mono text-[10px] opacity-40">填充引擎 {data.populate.engine} → {data.populate.file}</div>}
                  </>
                )}
              </TabsContent>
              <TabsContent value="bom" className="flex flex-wrap gap-1.5 pt-2">
                {Object.entries(data.spec.bom).map(([k, v]) => (
                  <Badge key={k} variant="outline" className="font-mono text-[10px]">{k}@{v}</Badge>
                ))}
              </TabsContent>
              <TabsContent value="preview" className="space-y-2 pt-2">
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={loadPreview}>加载代码预览</Button>
                  {deployResult?.plan?.hostPort && (
                    <Badge variant="secondary">NAS :{deployResult.plan.hostPort}</Badge>
                  )}
                </div>
                {previewCode && (
                  <div className="space-y-1">
                    <div className="text-xs opacity-50">app/page.tsx（{previewCode.split("\n").length} 行）</div>
                    <pre className="max-h-64 overflow-auto rounded-lg bg-black/50 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                      {previewCode}
                    </pre>
                  </div>
                )}
                {previewUrl && (
                  <div className="space-y-1">
                    <div className="text-xs opacity-50">NAS 实时预览</div>
                    <iframe src={previewUrl} className="h-64 w-full rounded-lg border border-white/10 bg-white" title="NAS Live Preview" />
                  </div>
                )}
                {!previewCode && !previewUrl && data.preview && (
                  <div className="text-xs opacity-40">
                    模式：{data.preview.mode} ｜ {data.preview.devCommand}
                  </div>
                )}
              </TabsContent>
              <TabsContent value="export" className="space-y-2 pt-2">
                {data.exportAllowed ? (
                  <>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => exportTo("github")} disabled={exporting}>
                        {exporting ? "导出中…" : "导出 GitHub（私有仓）"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => exportTo("local")} disabled={exporting}>
                        导出到本地目录
                      </Button>
                    </div>
                    {exportResult?.url && <code className="block rounded bg-black/40 p-2 text-xs">{exportResult.url}</code>}
                    {exportResult?.error && <Alert><AlertDescription>{exportResult.error}</AlertDescription></Alert>}
                    <Separator />
                    <div className="space-y-1">
                      <Label htmlFor="image-tag">GHCR 镜像 tag（commit sha / semver）</Label>
                      <Input id="image-tag" value={imageTag} onChange={(e) => setImageTag(e.target.value)} placeholder="0983831" className="w-40 font-mono" />
                      <Button size="sm" variant="secondary" onClick={deployToNas} disabled={deploying || !/^[0-9a-f]{7,40}$|^\d+\.\d+\.\d+/.test(imageTag)}>
                        {deploying ? "部署中…" : "⑦b 部署到 NAS V3"}
                      </Button>
                    </div>
                    {deployResult?.plan && (
                      <div className="space-y-1 text-xs">
                        <code className="block rounded bg-black/40 p-2">{deployResult.plan.image}</code>
                        <div className="opacity-60">端口 {deployResult.plan.hostPort}（TS+LAN 双绑）→ 容器 3000 ｜ {deployResult.plan.remoteDir}</div>
                        <pre className="max-h-24 overflow-y-auto rounded bg-black/40 p-2 text-[10px] opacity-70">{deployResult.ps}</pre>
                      </div>
                    )}
                    {deployResult?.error && <Alert><AlertDescription>{deployResult.error}</AlertDescription></Alert>}
                  </>
                ) : (
                  <Alert><AlertDescription>门禁未过（P0），导出阻断</AlertDescription></Alert>
                )}
              </TabsContent>
              <TabsContent value="stages" className="space-y-1 pt-2">
                {PIPELINE_STAGES.map((s) => (
                  <div key={s.key} className="flex items-center gap-2 py-0.5 text-xs">
                    <Badge variant={["intent", "spec", "scaffold", "populate", "gate"].includes(s.key) ? "default" : "outline"}>
                      {s.id} {s.name}
                    </Badge>
                    {/* T15: 8-Agent 家族成员标注 */}
                    <span className="flex gap-1">
                      {s.agents.map((a) => {
                        const agent = FAMILY_AGENTS[a]
                        return agent ? (
                          <span key={a} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px]" title={agent.role}>
                            {agent.emoji} {agent.name}
                          </span>
                        ) : null
                      })}
                    </span>
                    <span className="opacity-40">{s.llm ? "LLM" : "确定性"}</span>
                    <span className="ml-auto opacity-30">{s.agentNote}</span>
                  </div>
                ))}
                {/* T14: Agent 路由日志 */}
                {data.agentTrace && (
                  <div className="mt-2 space-y-0.5 border-t border-white/5 pt-2 text-[10px] opacity-50">
                    <div className="font-medium">执行路由</div>
                    {data.agentTrace.map((t: { stage: string; name: string; agents: string[]; ms: number }) => (
                      <div key={t.stage} className="flex gap-2">
                        <span className="w-16 text-right">{t.name}</span>
                        <span>→ {t.agents.join(" + ")}</span>
                        <span className="ml-auto font-mono">{t.ms}ms</span>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </main>
  )
}
