const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
        AlignmentType, WidthType, BorderStyle, ShadingType, VerticalAlign,
        HeadingLevel, PageNumber, Header, Footer } = require('docx');

function mkTable(headers, rows, colWidths) {
  const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const totalWidth = 9360;
  const cw = colWidths || headers.map(() => Math.floor(totalWidth / headers.length));
  const headerRow = new TableRow({
    children: headers.map((h, i) => new TableCell({
      borders,
      width: { size: cw[i], type: WidthType.DXA },
      shading: { fill: "1A3C6E", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, bold: true, color: "FFFFFF", size: 20 })]
      })]
    }))
  });
  const dataRows = rows.map((row, ri) => new TableRow({
    children: row.map((cell, ci) => new TableCell({
      borders,
      width: { size: cw[ci] || cw[0], type: WidthType.DXA },
      shading: { fill: ri % 2 === 0 ? "F2F6FC" : "FFFFFF", type: ShadingType.CLEAR },
      margins: { top: 60, bottom: 60, left: 120, right: 120 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({ text: String(cell), size: 18, break: (typeof cell === 'string' && cell.includes('\n')) ? 1 : 0 })]
      })]
    }))
  }));
  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: cw,
    rows: [headerRow, ...dataRows]
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 200 },
    children: [new TextRun({ text, bold: true, size: 32, color: "1A3C6E" })]
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 140 },
    children: [new TextRun({ text, bold: true, size: 28, color: "2B5797" })]
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text, bold: true, size: 24, color: "444444" })]
  });
}
function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text, size: 22, ...opts })]
  });
}
function bullet(text) {
  return new Paragraph({
    spacing: { after: 60 },
    indent: { left: 360 },
    children: [new TextRun({ text: "• " + text, size: 21 })]
  });
}
function note(text) {
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    indent: { left: 360 },
    children: [new TextRun({ text, size: 20, color: "888888", italics: true })]
  });
}
function codeBlock(text) {
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    indent: { left: 360 },
    children: [new TextRun({ text, size: 18, font: "Consolas", color: "1A3C6E" })]
  });
}
function divider() {
  return new Paragraph({ spacing: { before: 100, after: 100 }, children: [new TextRun("")] });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "微软雅黑", size: 22 } } }
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: "挑挑猫 APP · 后端API设计文档 V1.0", size: 18, color: "888888" })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "第 ", size: 18, color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
            new TextRun({ text: " 页  |  挑挑猫 · 后端API设计规范", size: 18, color: "888888" })
          ]
        })]
      })
    },
    children: [

      // ─── 封面 ───
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 2000, after: 400 },
        children: [new TextRun({ text: "🐱", size: 72 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 },
        children: [new TextRun({ text: "挑挑猫", size: 56, bold: true, color: "2B5797" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 },
        children: [new TextRun({ text: "后端 API 设计文档", size: 40, bold: true, color: "1A3C6E" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400, after: 160 },
        children: [new TextRun({ text: "推荐引擎接口 + 数据流转规范 + AI集成方案", size: 26, color: "555555" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 },
        children: [new TextRun({ text: "项目发起：老赵", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 },
        children: [new TextRun({ text: "文档版本：V1.0", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 },
        children: [new TextRun({ text: "日期：2026年5月11日", size: 22 })] }),
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 目录 ───
      h1("目录"),
      p("一、API设计概述 ................................................... 3"),
      p("    1.1 基础信息（Base URL、认证、版本）"),
      p("    1.2 通用响应格式"),
      p("    1.3 错误码规范"),
      p("二、推荐引擎接口 ............................................... 5"),
      p("    2.1 POST /api/v1/recommend — 生成推荐"),
      p("    2.2 GET  /api/v1/recommend/:id — 获取推荐详情"),
      p("    2.3 POST /api/v1/recommend/compare — 产品对比"),
      p("三、用户画像接口 ............................................... 9"),
      p("    3.1 POST /api/v1/profile — 创建/更新画像"),
      p("    3.2 GET  /api/v1/profile/:session_id — 获取画像"),
      p("四、产品库接口 ................................................. 11"),
      p("    4.1 GET  /api/v1/products — 产品列表（筛选）"),
      p("    4.2 GET  /api/v1/products/:id — 产品详情"),
      p("    4.3 POST /api/v1/products/sync — 产品数据同步"),
      p("五、价格监控接口 ............................................... 14"),
      p("    5.1 GET  /api/v1/price/history — 价格历史"),
      p("    5.2 POST /api/v1/price/alert — 设置好价提醒"),
      p("六、AI提示词集成方案 ........................................ 16"),
      p("附录：数据库查询示例 .......................................... 20"),
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ══════════════════════════════════════════
      // 第一章：API设计概述
      // ══════════════════════════════════════════
      h1("一、API设计概述"),
      p("本API设计规范基于 RESTful 风格，使用 JSON 作为数据交换格式，适用于「挑挑猫」APP后端开发。", { bold: true }),
      note("后端技术栈建议：Node.js + Express / Koa，或 Python + FastAPI；数据库：MySQL 8.0+；缓存：Redis；AI调用：OpenAI-compatible API"),

      h2("1.1 基础信息"),
      mkTable(
        ["项目", "说明"],
        [
          ["Base URL（生产）", "https://api.tiaotiaomao.com"],
          ["Base URL（测试）", "https://api-staging.tiaotiaomao.com"],
          ["API版本", "v1（路径版本控制，如 /api/v1/...）"],
          ["认证方式", "Bearer Token（JWT），字段名：Authorization"],
          ["Content-Type", "application/json（所有请求和响应）"],
          ["字符编码", "UTF-8"],
          ["请求频率限制", "匿名用户：20次/小时；登录用户：100次/小时"],
        ]
      ),

      divider(),
      h2("1.2 通用响应格式"),
      p("【成功响应】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "message": "success",
  "data": { ... },
  "request_id": "req_abc123def456",
  "timestamp": 1715420800
}`),

      p("【错误响应】", { bold: true }),
      codeBlock(`{
  "code": 40001,
  "message": "参数错误：budget_min 不能大于 budget_max",
  "data": null,
  "request_id": "req_abc123def456",
  "timestamp": 1715420800
}`),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      h2("1.3 错误码规范"),
      mkTable(
        ["错误码", "含义", "HTTP状态码", "说明"],
        [
          ["0", "成功", "200", "请求成功处理"],
          ["40000", "请求参数错误", "400", "通用参数错误"],
          ["40001", "必填字段缺失", "400", "如 budget_min 未传"],
          ["40002", "字段格式错误", "400", "如 email 格式不正确"],
          ["40100", "未授权", "401", "Token缺失或过期"],
          ["40101", "Token无效", "401", "Token解析失败"],
          ["40300", "无权限", "403", "如访问他人数据"],
          ["40400", "资源不存在", "404", "如产品ID不存在"],
          ["42900", "请求频率超限", "429", "触发限流"],
          ["50000", "服务器内部错误", "500", "通用服务端错误"],
          ["50001", "AI服务调用失败", "500", "大模型API超时或报错"],
          ["50002", "数据库查询失败", "500", "MySQL/Redis 错误"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ══════════════════════════════════════════
      // 第二章：推荐引擎接口
      // ══════════════════════════════════════════
      h1("二、推荐引擎接口"),
      p("推荐引擎是「挑挑猫」的核心模块，负责根据用户画像调用AI大模型，生成个性化产品推荐。", { bold: true }),
      note("AI调用时机：客户端调用 POST /api/v1/recommend 后，服务端异步调用大模型，完成后通过WebSocket推送结果，或客户端轮询获取"),

      h2("2.1 POST /api/v1/recommend — 生成推荐"),
      p("【接口说明】根据用户画像信息，调用AI大模型生成Top 4产品推荐，并存储推荐记录。", { color: "555555" }),
      
      p("【请求参数】", { bold: true }),
      mkTable(
        ["参数名", "类型", "必填", "说明", "示例"],
        [
          ["session_id", "string", "否", "匿名用户会话ID", "sess_abc123"],
          ["user_id", "integer", "否", "登录用户ID（登录后传）", "200001"],
          ["category", "string", "是", "品类：tv/fridge/wm/ac", "tv"],
          ["budget_min", "integer", "否", "预算下限（元）", "3000"],
          ["budget_max", "integer", "是", "预算上限（元）", "6000"],
          ["room_area", "string", "否", "房间面积/观看距离", "3.5m"],
          ["family_size", "integer", "否", "家庭人数", "3"],
          ["special_needs", "array", "否", "特殊需求标签", '["护眼","游戏"]'],
          ["brand_preference", "string", "否", "品牌偏好（逗号分隔）", "康佳,海信"],
          ["scenario", "string", "否", "使用场景", "客厅"],
        ]
      ),

      divider(),
      p("【请求示例】", { bold: true }),
      codeBlock(`POST /api/v1/recommend
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

{
  "session_id": "sess_abc123",
  "category": "tv",
  "budget_min": 3000,
  "budget_max": 6000,
  "room_area": "3.5m",
  "family_size": 3,
  "special_needs": ["护眼", "游戏"],
  "scenario": "客厅"
}`),

      divider(),
      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "message": "success",
  "data": {
    "recommendation_id": "rec_789xyz",
    "status": "processing",
    "estimated_seconds": 8,
    "result_url": "/api/v1/recommend/rec_789xyz"
  }
}`),

      note("status 字段说明：processing=AI正在生成；ready=推荐已生成；failed=生成失败"),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      h2("2.2 GET /api/v1/recommend/:id — 获取推荐详情"),
      p("【接口说明】根据推荐记录ID，获取完整的推荐结果（含AI生成的人话推荐理由）。", { color: "555555" }),

      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "recommendation_id": "rec_789xyz",
    "category": "tv",
    "status": "ready",
    "generated_at": "2026-05-11T15:30:00+08:00",
    "products": [
      {
        "rank": 1,
        "product_id": 100001,
        "name": "康佳65G10小棉袄",
        "brand": "康佳",
        "price": 3999,
        "match_score": 92,
        "advantages": ["65寸适合3.5米客厅", "TÜV护眼认证", "性价比高"],
        "reason": "你的客厅3.5米，65寸是最佳尺寸。这款有TÜV护眼认证，家里有老人小孩也能放心看。这个价位能拿到Mini LED，画质很能打，性价比很高。"
      }
      // ... 共4款
    ]
  }
}`),

      divider(),

      h2("2.3 POST /api/v1/recommend/compare — 产品对比"),
      p("【接口说明】用户勾选2-3款产品，调用AI生成并排对比分析和购买建议。", { color: "555555" }),

      p("【请求参数】", { bold: true }),
      mkTable(
        ["参数名", "类型", "必填", "说明", "示例"],
        [
          ["product_ids", "array", "是", "待对比产品ID列表（2-3个）", "[100001, 100002, 100003]"],
          ["user_profile", "object", "否", "用户画像（用于个性化对比建议）", "{...}"],
        ]
      ),

      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "summary": "康佳G10适合追求性价比的家庭用户；海信E8适合画质发烧友；TCL Q10适合游戏玩家。",
    "comparison_table": {
      "headers": ["维度", "康佳G10", "海信E8", "TCL Q10"],
      "rows": [
        ["尺寸", "65寸", "65寸", "65寸"],
        ["画质", "Mini LED，色域95%", "OLED，色域99%", "Mini LED，色域98%"],
        ["游戏性能", "HDMI2.1，VRR", "HDMI2.1", "HDMI2.1，VRR，144Hz"],
        ["护眼", "TÜV认证", "无", "低蓝光模式"],
        ["价格", "3999元", "5999元", "4499元"]
      ]
    },
    "suggestion": "如果预算在4000元左右，康佳G10是首选，护眼+性价比都很好。如果追求极致画质且不差钱，海信E8的OLED面板更胜一筹。如果主要是玩游戏，TCL Q10的144Hz刷新率会更适合。"
  }
}`),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ══════════════════════════════════════════
      // 第三章：用户画像接口
      // ══════════════════════════════════════════
      h1("三、用户画像接口"),
      p("用户画像用于记录用户的选购偏好，支持匿名会话和登录用户两种模式。", { bold: true }),

      h2("3.1 POST /api/v1/profile — 创建/更新画像"),
      p("【接口说明】创建或更新用户画像，同一session_id或user_id只保留最新一条。", { color: "555555" }),

      p("【请求参数】", { bold: true }),
      mkTable(
        ["参数名", "类型", "必填", "说明"],
        [
          ["session_id", "string", "否", "匿名用户会话ID（未登录必传）"],
          ["user_id", "integer", "否", "登录用户ID（登录后必传）"],
          ["category", "string", "是", "当前选购品类"],
          ["budget_min", "integer", "否", "预算下限"],
          ["budget_max", "integer", "是", "预算上限"],
          ["special_needs", "array", "否", "特殊需求标签"],
          ["room_area", "string", "否", "房间面积"],
          ["family_size", "integer", "否", "家庭人数"],
          ["brand_preference", "string", "否", "品牌偏好"],
        ]
      ),

      divider(),
      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "profile_id": 300001,
    "session_id": "sess_abc123",
    "category": "tv",
    "completeness": 0.7,
    "missing_fields": ["brand_preference"],
    "next_question": "你有品牌偏好吗？比如康佳、海信、TCL都可以接受？"
  }
}`),

      note("completeness 字段：画像完整度（0-1），用于引导AI继续追问缺失信息"),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      h2("3.2 GET /api/v1/profile/:session_id — 获取画像"),
      p("【接口说明】根据会话ID获取用户画像，用于恢复对话状态。", { color: "555555" }),

      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "profile_id": 300001,
    "category": "tv",
    "budget_min": 3000,
    "budget_max": 6000,
    "special_needs": ["护眼", "游戏"],
    "room_area": "3.5m",
    "family_size": 3,
    "brand_preference": "无偏好",
    "completeness": 1.0,
    "updated_at": "2026-05-11T15:25:00+08:00"
  }
}`),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ══════════════════════════════════════════
      // 第四章：产品库接口
      // ══════════════════════════════════════════
      h1("四、产品库接口"),
      p("产品库接口支持产品检索、详情查看，以及后台数据同步（爬虫/手动录入）。", { bold: true }),

      h2("4.1 GET /api/v1/products — 产品列表（筛选）"),
      p("【接口说明】支持按品类、价格区间、品牌、参数条件筛选产品，分页返回。", { color: "555555" }),

      p("【请求参数（Query String）】", { bold: true }),
      mkTable(
        ["参数名", "类型", "必填", "说明", "示例"],
        [
          ["category", "string", "是", "品类", "tv"],
          ["brand", "string", "否", "品牌（支持逗号分隔多个）", "康佳,海信"],
          ["price_min", "integer", "否", "价格下限", "3000"],
          ["price_max", "integer", "否", "价格上限", "6000"],
          ["sort_by", "string", "否", "排序：price_asc/price_desc/match_score", "price_asc"],
          ["page", "integer", "否", "页码（从1开始）", "1"],
          ["page_size", "integer", "否", "每页数量（最大50）", "20"],
          ["filter_json", "string", "否", "进阶筛选（JSON字符串）", '{"size":">=65"}'],
        ]
      ),

      divider(),
      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "total": 42,
    "page": 1,
    "page_size": 20,
    "products": [
      {
        "id": 100001,
        "name": "康佳65G10小棉袄",
        "brand": "康佳",
        "price_now": 3999,
        "price_lowest": 3499,
        "match_score": null,
        "params_snippet": {
          "size": "65寸",
          "resolution": "4K",
          "panel_type": "Mini LED"
        }
      }
      // ... 更多产品
    ]
  }
}`),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      h2("4.2 GET /api/v1/products/:id — 产品详情"),
      p("【接口说明】获取单个产品的完整参数、价格历史、用户评价摘要。", { color: "555555" }),

      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "id": 100001,
    "category": "tv",
    "brand": "康佳",
    "model": "KONKA 65G10",
    "name": "康佳65英寸G10小棉袄",
    "price_now": 3999,
    "price_lowest": 3499,
    "params_json": {
      "size": 65,
      "resolution": "4K",
      "panel_type": "Mini LED",
      "refresh_rate": 120,
      "color_gamut": "95% DCI-P3",
      "hdr": "Dolby Vision",
      "hdmi21": true,
      "vrr": true,
      "eye_protection_cert": "TÜV低蓝光",
      "smart_os": "康佳智联"
    },
    "price_history_7d": [
      {"date": "2026-05-05", "price": 3999},
      {"date": "2026-05-11", "price": 3999}
    ],
    "platforms": {
      "jd": {"url": "https://...", "price": 3999, "in_stock": true},
      "tm": {"url": "https://...", "price": 4099, "in_stock": true}
    }
  }
}`),

      divider(),

      h2("4.3 POST /api/v1/products/sync — 产品数据同步（管理端）"),
      p("【接口说明】后台管理接口，用于同步电商平台产品数据（爬虫或手动录入）。需要管理员Token。", { color: "555555" }),
      note("此接口为管理端接口，生产环境需加上管理员认证中间件"),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ══════════════════════════════════════════
      // 第五章：价格监控接口
      // ══════════════════════════════════════════
      h1("五、价格监控接口"),
      p("价格监控模块定期爬取各平台价格，用户可设置好价提醒，降价时推送通知。", { bold: true }),

      h2("5.1 GET /api/v1/price/history — 价格历史"),
      p("【接口说明】查询指定产品的价格历史，支持时间范围筛选，用于价格趋势分析。", { color: "555555" }),

      p("【请求参数】", { bold: true }),
      mkTable(
        ["参数名", "类型", "必填", "说明", "示例"],
        [
          ["product_id", "integer", "是", "产品ID", "100001"],
          ["platform", "string", "否", "平台筛选：jd/tm/pdd/all", "jd"],
          ["days", "integer", "否", "查询最近N天（默认30天）", "30"],
        ]
      ),

      divider(),
      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "data": {
    "product_id": 100001,
    "platform": "jd",
    "price_history": [
      {"date": "2026-04-11", "price": 4299},
      {"date": "2026-04-25", "price": 3999},
      {"date": "2026-05-11", "price": 3999}
    ],
    "lowest_price": 3999,
    "highest_price": 4299,
    "price_trend": "stable"
  }
}`),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      h2("5.2 POST /api/v1/price/alert — 设置好价提醒"),
      p("【接口说明】用户设置价格提醒，当产品价格低于设定阈值时推送通知。", { color: "555555" }),

      p("【请求参数】", { bold: true }),
      mkTable(
        ["参数名", "类型", "必填", "说明", "示例"],
        [
          ["product_id", "integer", "是", "产品ID", "100001"],
          ["target_price", "integer", "是", "目标价格（低于此价时提醒）", "3500"],
          ["session_id", "string", "否", "匿名用户会话ID", "sess_abc123"],
          ["user_id", "integer", "否", "登录用户ID", "200001"],
        ]
      ),

      p("【响应示例】", { bold: true }),
      codeBlock(`{
  "code": 0,
  "message": "好价提醒设置成功",
  "data": {
    "alert_id": "alt_abc123",
    "product_id": 100001,
    "target_price": 3500,
    "current_price": 3999,
    "status": "active"
  }
}`),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ══════════════════════════════════════════
      // 第六章：AI提示词集成方案
      // ══════════════════════════════════════════
      h1("六、AI提示词集成方案"),
      p("后端在服务端调用大模型API，将AI生成结果存储到数据库后返回给客户端。本章节说明集成方案。", { bold: true }),

      h2("6.1 AI调用流程"),
      p("【流程图（文字描述）】", { bold: true }),
      p("1. 客户端调用 POST /api/v1/recommend"),
      p("2. 服务端验证参数，创建 recommendation 记录（status=processing）"),
      p("3. 服务端组装AI提示词（从产品设计文档V1.0的提示词模板）"),
      p("4. 调用大模型API（OpenAI / 通义千问 / 文心一言）"),
      p("5. 解析AI返回的JSON，写入 recommendations 表"),
      p("6. 更新 recommendation 记录（status=ready）"),
      p("7. 通过WebSocket推送 / 客户端轮询获取结果"),

      divider(),
      h2("6.2 提示词组装示例（Node.js）"),
      codeBlock(`// 组装AI提示词（对应产品设计文档 3.2 推荐生成提示词）
function buildRecommendPrompt(userProfile, productList) {
  const prompt = \`你是一位有20年经验的家电行业专家。请根据以下用户信息，从产品库中为用户推荐最匹配的4款产品。

## 用户信息
- 选购品类：\${userProfile.category}
- 预算范围：\${userProfile.budget_min} - \${userProfile.budget_max} 元
- 使用场景：\${userProfile.scenario || '未指定'}
- 特殊需求：\${userProfile.special_needs?.join('、') || '无'}
- 家庭人数：\${userProfile.family_size || '未指定'}人
- 品牌偏好：\${userProfile.brand_preference || '无偏好'}

## 候选产品列表
\${JSON.stringify(productList, null, 2)}

## 输出要求
输出JSON数组，格式：
[
  {
    "rank": 1,
    "product_id": 100001,
    "name": "...",
    "brand": "...",
    "match_score": 92,
    "price": 3999,
    "advantages": ["...", "...", "..."],
    "reason": "人话版推荐理由80-120字"
  }
]

开始生成推荐：\`;
  return prompt;
}`),

      divider(),
      h2("6.3 AI模型选择建议"),
      mkTable(
        ["场景", "推荐模型", "原因"],
        [
          ["推荐生成（中文，需强推理）", "通义千问 Qwen-Max", "中文理解好，性价比高"],
          ["产品对比（需多步推理）", "GPT-4o / Qwen-Max", "推理能力强"],
          ["智能问诊对话（多轮）", "GPT-4o / Claude 3.5 Sonnet", "多轮对话能力强"],
          ["好价提醒文案生成（短文本）", "Qwen-Plus / GPT-3.5", "成本低，速度快"],
        ]
      ),

      note("初期可使用通义千问作为主力模型（成本低，中文效果好），关键场景用GPT-4o兜底"),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 附录 ───
      h1("附录：数据库查询示例"),
      p("以下为后端开发时常用的数据库查询示例（MySQL 8.0+ 语法）。", { bold: true }),

      h2("附录1：根据筛选条件查询产品"),
      codeBlock(`-- 查询电视品类、65寸、价格4000元以下的产品
SELECT id, name, brand, price_now, params_json
FROM products
WHERE category = 'tv'
  AND JSON_EXTRACT(params_json, '$.size') = 65
  AND price_now < 4000
ORDER BY price_now ASC
LIMIT 50;`),

      divider(),
      h2("附录2：记录推荐结果"),
      codeBlock(`-- 插入推荐记录（一次推荐生成4条记录）
INSERT INTO recommendations
  (user_id, category, product_id, match_score, match_reason, rank_in_result, created_at)
VALUES
  (200001, 'tv', 100001, 92, '你的客厅3.5米...', 1, NOW()),
  (200001, 'tv', 100002, 87, '...', 2, NOW()),
  (200001, 'tv', 100003, 84, '...', 3, NOW()),
  (200001, 'tv', 100004, 81, '...', 4, NOW());`),

      divider(),
      h2("附录3：查询用户历史推荐"),
      codeBlock(`-- 查询用户最近10条推荐记录
SELECT r.rec_id, r.category, r.match_score, r.match_reason,
       p.name, p.brand, p.price_now
FROM recommendations r
JOIN products p ON r.product_id = p.id
WHERE r.user_id = 200001
ORDER BY r.created_at DESC
LIMIT 10;`),

      divider(),
      h2("附录4：价格趋势分析"),
      codeBlock(`-- 查询产品价格趋势（最近30天）
SELECT DATE(snapshot_at) as date, AVG(price) as avg_price
FROM price_history
WHERE product_id = 100001
  AND platform = 'jd'
  AND snapshot_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(snapshot_at)
ORDER BY date ASC;`),

      divider(),
      p("—— 文档结束 ——", { bold: true, color: "888888" }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300 },
        children: [new TextRun({ text: "「挑挑猫」—— 挑家电，不踩坑 🐱", size: 24, color: "2B5797", bold: true })] }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("C:\\Users\\KK\\WorkBuddy\\2026-05-11-task-44\\挑挑猫APP后端API设计文档_V1.0.docx", buffer);
  console.log("✅ 后端API设计文档生成成功！");
}).catch(err => {
  console.error("❌ 生成失败：", err);
});
