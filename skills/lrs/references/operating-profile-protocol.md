# 电商经营档案协议

## 作用

`经营档案.json` 是 `lrs-zhenduan`、`lrs-youxianji`、`lrs-jihua` 和 `lrs-fupan` 之间的机器可读真源。HTML只用于用户查看、沟通和打印，不作为持续更新的唯一数据源。

## 文件发现顺序

1. 用户明确提供的经营档案文件。
2. 当前工作区中的 `经营档案.json`。
3. 当前对话中最近一次完整的结构化经营档案。

没有经营档案时，不要虚构。提示用户先运行 `lrs-zhenduan`，或提供已有诊断资料以建立档案。

## 证据状态

- `confirmed`：有用户事实、数据、文档或双方确认。
- `preliminary`：根据现象推断，仍需验证。
- `pending`：缺少会改变判断的信息。
- `stale`：曾经成立，但数据可能已经过期。

## 十二项状态

- `not_started`：尚未诊断。
- `in_progress`：已收集部分信息。
- `complete`：关键事实、判断和待补充项已经记录。
- `stale`：诊断已完成，但经营情况发生变化，需要复核。

只有十二个模块全部为 `complete`，且目标、预算、现金流和渠道不存在关键缺口时，`diagnosis.overall_status` 才能设为 `complete`。

## 问题状态

- `open`：问题存在，尚未验证解决方案。
- `validated`：问题及影响已被证据验证。
- `in_progress`：正在执行处理动作。
- `resolved`：结果指标证明问题已经解决。
- `invalidated`：后续证据表明原判断不成立。

不要删除旧问题。通过状态和更新时间保留判断变化。

## 优先级状态

- `not_started`：尚未排序。
- `draft`：Agent完成排序，等待负责人确认。
- `confirmed`：老板或负责人确认排序。
- `stale`：事实变化，需要重新排序。

局部诊断只能写入 `prioritization.scope = partial`。十二项全面诊断完成后，才能写入 `scope = full`。

## 计划门槛

`lrs-jihua` 生成综合7/30/90天计划前，必须同时满足：

1. `diagnosis.overall_status = complete`
2. `prioritization.scope = full`
3. `prioritization.status = confirmed`
4. 目标、预算、现金流和渠道关键事实不存在阻断性缺口

不满足时，将 `plan.status` 保持为 `not_started`，并返回缺失条件。

## 复盘与回填

复盘记录采用追加方式写入 `reviews`：

- 周复盘记录动作完成、过程指标、阻断点和下周调整。
- 月复盘记录经营结果、目标差距、判断验证和优先级变化。
- 新证据可以更新模块和问题状态，但不能静默覆盖历史结论。
- 每次更新必须写入 `updated_at`；重要状态变化写入 `change_log`。

## 输出分工

| Skill | 读取 | 更新 | 用户输出 |
| --- | --- | --- | --- |
| `lrs-zhenduan` | 公司事实、已有模块 | 十二项模块、问题清单 | HTML诊断沟通表或诊断报告 |
| `lrs-youxianji` | 完成的诊断模块、问题清单 | 优先级、排序依据、确认状态 | HTML优先级报告 |
| `lrs-jihua` | 全面诊断、已确认优先级 | 7/30/90计划 | HTML经营计划 |
| `lrs-fupan` | 计划、实际结果、历史复盘 | 复盘、问题状态、档案事实 | HTML周复盘或月复盘报告 |

## 隐私边界

经营档案可能包含预算、利润、人员评价和现金流等敏感信息。默认只保存到用户指定的本地位置；不要自动上传、公开、提交到Git仓库或发送给第三方。
