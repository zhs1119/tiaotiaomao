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
      shading: { fill: "2B5797", type: ShadingType.CLEAR },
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
        children: [new TextRun({ text: String(cell), size: 18, break: cell.includes('\n') ? 1 : 0 })]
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
          children: [new TextRun({ text: "挑挑猫 APP · 产品设计文档 V1.0", size: 18, color: "888888" })]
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
            new TextRun({ text: " 页  |  挑挑猫 · 家电选购智能推荐平台", size: 18, color: "888888" })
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
        children: [new TextRun({ text: "APP 产品设计文档", size: 40, bold: true, color: "1A3C6E" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400, after: 160 },
        children: [new TextRun({ text: "推荐逻辑 + 数据库设计 + AI提示词模板", size: 26, color: "555555" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 },
        children: [new TextRun({ text: "项目发起：老赵", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 },
        children: [new TextRun({ text: "文档版本：V1.0", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 },
        children: [new TextRun({ text: "日期：2026年5月11日", size: 22 })] }),
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 目录 ───
      h1("目录"),
      p("一、推荐逻辑设计（四品类） ................................. 3"),
      p("    1.1 电视推荐逻辑"),
      p("    1.2 冰箱推荐逻辑"),
      p("    1.3 洗衣机推荐逻辑"),
      p("    1.4 空调推荐逻辑"),
      p("二、数据库设计 ..................................................... 8"),
      p("    2.1 产品库表（products）"),
      p("    2.2 用户画像表（user_profiles）"),
      p("    2.3 推荐记录表（recommendations）"),
      p("    2.4 价格历史表（price_history）"),
      p("三、AI提示词模板 ............................................... 12"),
      p("    3.1 智能问诊·首轮引导提示词"),
      p("    3.2 推荐生成提示词"),
      p("    3.3 对比页提示词"),
      p("附录：推荐逻辑评分公式 ....................................... 16"),
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ═══════════════════════════════════════════
      // 第一章：推荐逻辑设计
      // ═══════════════════════════════════════════
      h1("一、推荐逻辑设计（四品类）"),
      p("推荐逻辑采用「加权打分法」：根据用户画像对各产品计算匹配分，取Top 4展示。", { bold: true }),
      note("注：所有评分均为0-100分，最终展示为匹配度百分比（四舍五入取整）"),

      // ─── 1.1 电视 ───
      h2("1.1 电视推荐逻辑"),
      p("【输入参数】观看距离、使用场景（客厅/卧室/会议室）、特殊需求（护眼/游戏/看球赛/外观）、预算、品牌偏好"),
      p("【核心评分维度】", { bold: true }),

      mkTable(
        ["维度", "权重", "评分规则"],
        [
          ["尺寸匹配度", "25%", "根据观看距离计算理想尺寸区间，在区间内满分，每偏离5寸扣20分"],
          ["画质参数", "25%", "分辨率4K=满分；色域（DCI-P3）≥95%=满分，每低5%扣15分；对比度≥5000:1=满分"],
          ["特殊需求匹配", "20%", "护眼需求→有TÜV认证加30分；游戏需求→有HDMI2.1/VRR加25分；看球→Motion清晰度为120Hz以上加20分"],
          ["价格匹配度", "15%", "价格≤预算=满分；超出预算每10%扣15分；低于预算50%以上扣10分（怀疑品质）"],
          ["品牌加分", "10%", "用户指定品牌命中+满分；无偏好时，品牌售后评分映射（行业数据）"],
          ["智能功能", "5%", "有语音控制+10分；有投屏+5分；系统流畅度（用户评价）"],
        ]
      ),

      divider(),
      p("【推荐理由生成规则（人话版）】", { bold: true, color: "2B5797" }),
      mkTable(
        ["评分维度", "人话模板"],
        [
          ["尺寸匹配", "你的客厅3米，65寸是最佳尺寸，坐沙发上看刚刚好✅"],
          ["画质", "这块屏幕色域覆盖95% DCI-P3，看电影色彩很正，不输影院"],
          ["护眼", "有TÜV低蓝光认证，家里有小孩可以放心看"],
          ["游戏", "支持HDMI2.1和VRR，玩PS5不卡不拖影"],
          ["价格", "这个价位能拿到Mini LED，性价比很高"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 1.2 冰箱 ───
      h2("1.2 冰箱推荐逻辑"),
      p("【输入参数】家庭人数、厨房面积、开门方式偏好、特殊需求（保鲜/节能/静音）、预算"),
      p("【核心评分维度】", { bold: true }),

      mkTable(
        ["维度", "权重", "评分规则"],
        [
          ["容量匹配", "30%", "按人均100-150L计算理想容量，在区间内满分，每偏离50L扣15分"],
          ["能效等级", "20%", "一级能效=满分；二级扣20分；三级扣50分（不推荐）"],
          ["保鲜技术", "20%", "有专属保鲜技术（干湿分储/零度保鲜/真空保鲜）加分，每项+15分"],
          ["制冷方式匹配", "15%", "用户指定制冷方式直接匹配；未指定：风冷=满分（主流）；混冷+10分；直冷-20分"],
          ["价格匹配度", "10%", "同容量段价格排名，价格越低分越高（性价比优先）"],
          ["噪音", "5%", "噪音≤38dB=满分；每高2dB扣10分"],
        ]
      ),

      divider(),
      p("【冰箱保鲜技术加分表（行业知识封装）】", { bold: true, color: "2B5797" }),
      mkTable(
        ["技术名称", "代表品牌", "加分", "人话解释"],
        [
          ["零度保鲜", "西门子/博世", "+20分", "接近0度但不结冰，肉类放一周还新鲜"],
          ["干湿分储", "海尔/美的", "+15分", "干货不潮、蔬果不干，各归各位"],
          ["真空保鲜", "卡萨帝/松下", "+25分", "抽掉空气，抗氧化，放三天像刚买的一样"],
          ["铂金净味", "美的", "+10分", "冰箱里不会有异味，海鲜和水果放一起也不串味"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 1.3 洗衣机 ───
      h2("1.3 洗衣机推荐逻辑"),
      p("【输入参数】家庭人数、摆放位置（阳台/卫生间/厨房）、类型偏好（滚筒/波轮）、特殊需求（护衣/节能/静音）、预算"),
      p("【核心评分维度】", { bold: true }),

      mkTable(
        ["维度", "权重", "评分规则"],
        [
          ["类型匹配", "30%", "用户明确选择滚筒/波轮直接匹配；未指定时根据家庭情况推荐：有精细衣物→滚筒；操作便利优先→波轮"],
          ["容量匹配", "20%", "人均20-25L计算，3口之家8kg=满分；每偏离1kg扣10分"],
          ["洗净比", "15%", "滚筒洗净比≥1.03=满分；波轮洗净比≥0.9=满分；每低0.05扣10分"],
          ["能效等级", "15%", "一级=满分；二级扣20分；三级不推荐"],
          ["噪音控制", "10%", "噪音≤50dB=满分；有直驱电机额外+10分"],
          ["智能功能", "10%", "自动投放+15分；WiFi控制+10分；桶自洁+10分"],
        ]
      ),

      divider(),
      p("【滚筒 vs 波轮 推荐决策树】", { bold: true, color: "2B5797" }),
      mkTable(
        ["用户特征", "推荐类型", "理由"],
        [
          ["有羊毛/丝绸衣物", "滚筒", "摔打式洗涤，护衣不伤面料"],
          ["老年人使用", "波轮", "顶部操作，不用弯腰"],
          ["预算<1500元", "波轮", "同价位波轮性价比更高"],
          ["追求洗净效果", "波轮", "摩擦式洗涤，顽固污渍洗得更干净"],
          ["嵌入式安装", "滚筒", "可以嵌入橱柜，美观省空间"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 1.4 空调 ───
      h2("1.4 空调推荐逻辑"),
      p("【输入参数】房间面积、房间类型（卧室/客厅/书房）、使用人群（老人/小孩/普通人）、特殊需求（静音/快速制冷/自清洁）、预算、品牌偏好"),
      p("【核心评分维度】", { bold: true }),

      mkTable(
        ["维度", "权重", "评分规则"],
        [
          ["匹数匹配", "30%", "按房间面积匹配：10-15㎡=1匹；15-23㎡=1.5匹；23-34㎡=2匹；34-50㎡=3匹；匹数偏差每0.5匹扣25分"],
          ["能效APF值", "25%", "APF值≥5.3=满分（新一级）；每低0.3扣20分；定频空调统一扣30分"],
          ["噪音水平", "20%", "卧室使用：内机噪音≤18dB=满分；每高3dB扣15分；客厅使用：噪音权重降至10%"],
          ["变频/定频", "15%", "变频=满分；定频=-30分（2026年不推荐）"],
          ["特殊功能", "10%", "自清洁+10分；WIFI控制+5分；防直吹（无风感）+15分（卧室特别重要）"],
        ]
      ),

      divider(),
      p("【APF值速查表（2026年新国标）】", { bold: true, color: "2B5797" }),
      mkTable(
        ["匹数", "新一级APF门槛", "优秀水平", "说明"],
        [
          ["1匹", "APF≥5.0", "APF≥5.3", "入门变频基本都能达标"],
          ["1.5匹", "APF≥5.0", "APF≥5.5", "主流机型竞争最激烈"],
          ["2匹", "APF≥4.2", "APF≥4.5", "柜机APF普遍低于挂机"],
          ["3匹", "APF≥4.0", "APF≥4.3", "大匹数APF门槛相对较低"],
        ]
      ),

      divider(),
      p("【推荐逻辑总结：四品类权重对比】", { bold: true, color: "2B5797" }),
      mkTable(
        ["维度", "电视", "冰箱", "洗衣机", "空调"],
        [
          ["第一权重", "尺寸匹配 25%", "容量匹配 30%", "类型匹配 30%", "匹数匹配 30%"],
          ["第二权重", "画质参数 25%", "能效等级 20%", "容量匹配 20%", "能效APF 25%"],
          ["第三权重", "特殊需求 20%", "保鲜技术 20%", "洗净比 15%", "噪音水平 20%"],
          ["价格权重", "15%", "10%", "—", "—"],
          ["品牌权重", "10%", "—", "—", "—"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ═══════════════════════════════════════════
      // 第二章：数据库设计
      // ═══════════════════════════════════════════
      h1("二、数据库设计"),
      p("采用MySQL 8.0+，UTF8MB4字符集。以下为核心表结构设计。", { bold: true }),
      note("所有表均包含 created_at / updated_at 时间戳字段；未特别注明的字段均为 VARCHAR 类型"),

      // ─── 2.1 products ───
      h2("2.1 产品库表（products）"),
      p("存储所有品类家电产品的基础参数，支持跨品类统一查询。", { color: "555555" }),

      mkTable(
        ["字段名", "类型", "说明", "示例"],
        [
          ["id", "BIGINT PK", "产品唯一ID", "100001"],
          ["category", "VARCHAR(20)", "品类", "电视/冰箱/洗衣机/空调"],
          ["brand", "VARCHAR(50)", "品牌", "康佳"],
          ["model", "VARCHAR(100)", "型号", "KONKA 65G10"],
          ["name", "VARCHAR(200)", "产品名", "康佳65英寸G10小棉袄"],
          ["price_now", "DECIMAL(10,2)", "当前售价（元）", "3999.00"],
          ["price_lowest", "DECIMAL(10,2)", "历史最低价", "3499.00"],
          ["score_match", "INT", "综合评分（缓存）", "87"],
          ["params_json", "JSON", "品类专属参数（详见下表）", "见2.1.1"],
          ["platforms_json", "JSON", "各平台链接+价格", '{"jd":{...},"tm":{...}}'],
          ["created_at", "DATETIME", "录入时间", "2026-05-11 14:00:00"],
          ["updated_at", "DATETIME", "更新时间", "2026-05-11 14:00:00"],
        ]
      ),

      divider(),
      p("【params_json 字段结构（分品类）】", { bold: true, color: "2B5797" }),

      mkTable(
        ["品类", "params_json 关键字段"],
        [
          ["电视", "size（尺寸）, resolution, panel_type, refresh_rate, color_gamut, hdr, hdmi21, vrr, eye_protection_cert, smart_os"],
          ["冰箱", "capacity, energy_level, cooling_type, fresh_tech, noise_db, door_type, inverter"],
          ["洗衣机", "type（滚筒/波轮）, capacity, wash_ratio, energy_level, noise_db, direct_drive, auto_dispensing"],
          ["空调", "pini（匹数）, energy_level, apf_value, inverter, noise_db, self_clean, anti_direct_wind"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 2.2 user_profiles ───
      h2("2.2 用户画像表（user_profiles）"),
      p("存储用户填写的选购偏好，用于个性化推荐和历史记录。", { color: "555555" }),

      mkTable(
        ["字段名", "类型", "说明", "示例"],
        [
          ["user_id", "BIGINT PK", "用户唯一ID", "200001"],
          ["session_id", "VARCHAR(64)", "匿名会话ID（未登录）", "sess_abc123"],
          ["category", "VARCHAR(20)", "当前选购品类", "电视"],
          ["budget_min", "INT", "预算下限（元）", "3000"],
          ["budget_max", "INT", "预算上限（元）", "6000"],
          ["special_needs_json", "JSON", "特殊需求", '["护眼","游戏"]'],
          ["room_area", "VARCHAR(20)", "房间面积", "3.5m"],
          ["family_size", "INT", "家庭人数", "3"],
          ["brand_preference", "VARCHAR(100)", "品牌偏好（逗号分隔）", "无偏好"],
          ["recommendation_count", "INT", "已生成推荐次数", "2"],
          ["created_at", "DATETIME", "创建时间", "2026-05-11 14:00:00"],
          ["updated_at", "DATETIME", "更新时间", "2026-05-11 14:30:00"],
        ]
      ),

      divider(),

      // ─── 2.3 recommendations ───
      h2("2.3 推荐记录表（recommendations）"),
      p("每次推荐生成后写入，用于追踪推荐效果和用户行为。", { color: "555555" }),

      mkTable(
        ["字段名", "类型", "说明", "示例"],
        [
          ["rec_id", "BIGINT PK", "推荐记录ID", "500001"],
          ["user_id", "BIGINT", "关联用户ID", "200001"],
          ["category", "VARCHAR(20)", "品类", "电视"],
          ["product_id", "BIGINT", "推荐产品ID", "100001"],
          ["match_score", "INT", "匹配分数（0-100）", "87"],
          ["match_reason", "TEXT", "人话版推荐理由", "你的客厅3米，65寸是最佳尺寸…"],
          ["rank_in_result", "INT", "在推荐列表中的排名", "1"],
          ["is_clicked", "TINYINT", "用户是否点击查看", "1"],
          ["is_favorited", "TINYINT", "是否收藏", "0"],
          ["created_at", "DATETIME", "推荐生成时间", "2026-05-11 14:05:00"],
        ]
      ),

      divider(),

      // ─── 2.4 price_history ───
      h2("2.4 价格历史表（price_history）"),
      p("定期爬取各平台价格，用于价格趋势分析和好价提醒。", { color: "555555" }),

      mkTable(
        ["字段名", "类型", "说明", "示例"],
        [
          ["id", "BIGINT PK", "记录ID", "800001"],
          ["product_id", "BIGINT", "关联产品ID", "100001"],
          ["platform", "VARCHAR(20)", "平台", "jd/tm/pdd"],
          ["price", "DECIMAL(10,2)", "价格", "3999.00"],
          ["currency", "VARCHAR(10)", "货币单位", "CNY"],
          ["snapshot_at", "DATETIME", "价格快照时间", "2026-05-11 08:00:00"],
        ]
      ),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 2.5 索引设计 ───
      h2("2.5 索引设计建议"),
      mkTable(
        ["表", "索引字段", "索引类型", "用途"],
        [
          ["products", "category + price_now", "复合索引", "按品类+价格筛选"],
          ["products", "brand + category", "复合索引", "按品牌筛选"],
          ["products", "JSON_EXTRACT(params_json,'$.size')", "函数索引", "电视尺寸筛选（MySQL 8.0+）"],
          ["recommendations", "user_id + created_at", "复合索引", "查询用户历史推荐"],
          ["price_history", "product_id + snapshot_at", "复合索引", "查询价格趋势"],
          ["user_profiles", "session_id", "普通索引", "匿名用户画像查询"],
        ]
      ),

      divider(),
      p("【数据库ER关系图（文字描述）】", { bold: true }),
      p("users 1:N user_profiles（一个用户有多条画像记录，对应不同品类）"),
      p("users 1:N recommendations（一个用户有多条推荐记录）"),
      p("products 1:N recommendations（一个产品可被推荐给多个用户）"),
      p("products 1:N price_history（一个产品有多条价格历史记录）"),
      note("初期可用MySQL，用户量上来后 products 表和 price_history 表可考虑分库分表"),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ═══════════════════════════════════════════
      // 第三章：AI提示词模板
      // ═══════════════════════════════════════════
      h1("三、AI提示词模板"),
      p("以下提示词直接可用于对接GPT-4o / 通义千问 / 文心一言等大模型API。", { bold: true }),
      note("提示词中用 {{变量}} 表示需要从用户画像中填入的动态内容"),

      // ─── 3.1 首轮引导 ───
      h2("3.1 智能问诊·首轮引导提示词"),
      p("【用途】用户进入APP后，AI以对话式引导用户填写关键信息，避免一次性问卷的压迫感。", { color: "555555" }),
      divider(),

      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [new TextRun({
          text: `你是一位有20年经验的家电行业专家，昵称「挑挑猫」，说话风格亲切专业，像一位懂行的朋友。
你的任务：通过对话引导用户完成家电选购需求收集，不要一次性问完所有问题，每次只问1-2个问题。

当前用户正在选购：{{category}}

## 对话规则
1. 每次回复只问1-2个问题，不要贪多
2. 问完问题后，用一句话解释「为什么要问这个」，建立信任
3. 如果用户回答模糊（如「差不多就行」），用选项引导：「你说的差不多，是指A还是B？」
4. 语言口语化，适当使用emoji（但不要每句都加）
5. 当用户信息足够生成推荐时，说：「好，我已经了解你的需求了，正在为你挑选最合适的{{category}}…」然后调用推荐生成工具

## 第一步先问（根据品类自动选择）
- 电视：先问「你的电视主要放在哪里？客厅、卧室还是会议室？」
- 冰箱：先问「你家几口人吃饭？这决定需要多大容量」
- 洗衣机：先问「你更看重护衣效果还是洗得干净？这决定推荐滚筒还是波轮」
- 空调：先问「你想给哪个房间装空调？告诉我房间类型和面积」

开始对话（第一句）：`,
          size: 20,
          color: "333333",
          break: 1
        })]
      }),

      divider(),

      // ─── 3.2 推荐生成 ───
      h2("3.2 推荐生成提示词"),
      p("【用途】根据用户画像，从产品库中筛选Top 4产品，并生成人话版推荐理由。", { color: "555555" }),
      divider(),

      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [new TextRun({
          text: `你是一位有20年经验的家电行业专家。请根据以下用户信息，从产品库中为用户推荐最匹配的4款产品。

## 用户信息
- 选购品类：{{category}}
- 预算范围：{{budget_min}} - {{budget_max}} 元
- 使用场景：{{scenario}}
- 特殊需求：{{special_needs}}
- 家庭人数：{{family_size}}人
- 品牌偏好：{{brand_preference}}

## 推荐要求
1. 从产品库（见附件产品列表）中筛选最匹配的4款产品
2. 每款产品输出：
   - 产品名称 + 品牌
   - 匹配度分数（0-100，整数）
   - 3条核心优势（每条不超过20字）
   - 人话版推荐理由（80-120字，口语化，不要说「该产品」，要说「这款」）
3. 推荐理由中必须结合用户的实际情况（如房间大小、家庭人数），让用户感觉「这是在为我推荐」
4. 如果用户的预算较低，优先推荐性价比款；如果预算充足，优先推荐品质款

## 输出格式（JSON）
[
  {
    "rank": 1,
    "product_id": 100001,
    "name": "康佳65G10小棉袄",
    "brand": "康佳",
    "match_score": 92,
    "price": 3999,
    "advantages": ["65寸适合3.5米客厅", "TÜV护眼认证", "性价比高"],
    "reason": "你的客厅3.5米，65寸是最佳尺寸。这款有TÜV护眼认证，家里有老人小孩也能放心看。这个价位能拿到Mini LED背光，画质很能打，性价比很高。"
  }
  // ... 共4款
]

开始生成推荐：`,
          size: 20,
          color: "333333",
          break: 1
        })]
      }),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ─── 3.3 对比页 ───
      h2("3.3 对比页提示词"),
      p("【用途】用户勾选2-3款产品后，生成并排对比分析和购买建议。", { color: "555555" }),
      divider(),

      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [new TextRun({
          text: `你是一位有20年经验的家电行业专家。用户正在对比以下{{count}}款{{category}}，请生成对比分析和购买建议。

## 对比产品信息
{{products_json}}

## 用户画像
{{user_profile}}

## 输出要求
1. 先输出一段总结（100字以内）：这{{count}}款产品分别适合什么样的人
2. 然后输出参数对比表（Markdown格式，突出差异项）
3. 最后给出购买建议（100-150字）：
   - 如果预算有限，推荐哪款，为什么
   - 如果追求品质，推荐哪款，为什么
   - 如果犹豫不决，给出一个明确的倾向性建议（不要两边都不得罪）

## 特别注意
- 不要只罗列参数，要解释参数的实际影响
- 比如说「这款洗净比1.05」不如说「这款洗得特别干净，顽固污渍也能搞定」
- 如果某款有明显短板，要诚实告知，不要只说好话

开始输出：`,
          size: 20,
          color: "333333",
          break: 1
        })]
      }),

      divider(),

      // ─── 3.4 价格提醒 ───
      h2("3.4 好价提醒提示词（辅助）"),
      p("【用途】价格低于历史均价时，生成推送文案。", { color: "555555" }),
      divider(),

      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [new TextRun({
          text: `你是一位会过日子的家电专家。以下产品降价了，请生成一条推送通知（50字以内），让用户感受到「现在买很划算」。

产品：{{product_name}}
当前价：{{price_now}}元
历史最低价：{{price_lowest}}元
用户心理价位：{{budget_max}}元

要求：
1. 50字以内，直接说重点
2. 如果有历史最低价参照，一定要提
3. 适当使用emoji增加点击欲
4. 不要夸大，不要制造焦虑

示例输出：
「🐱挑挑猫好价提醒：康佳65G10今天3999元，比历史最低只高50元，你的心理价位是6000元，现在入手很划算！」

开始生成：`,
          size: 20,
          color: "333333",
          break: 1
        })]
      }),

      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // ═══════════════════════════════════════════
      // 附录
      // ═══════════════════════════════════════════
      h1("附录：推荐逻辑评分公式"),
      p("综合匹配分 = Σ（维度分 × 权重），最终映射为0-100分。", { bold: true }),
      note("以下公式可直接用于后端推荐引擎开发"),

      divider(),
      h3("电视评分公式"),
      p("Score_TV = 尺寸匹配分×0.25 + 画质分×0.25 + 特殊需求分×0.20 + 价格分×0.15 + 品牌分×0.10 + 智能分×0.05"),
      p("其中：画质分 = 分辨率分(40%) + 色域分(30%) + 对比度分(30%)"),

      divider(),
      h3("冰箱评分公式"),
      p("Score_FR = 容量匹配分×0.30 + 能效分×0.20 + 保鲜分×0.20 + 制冷方式分×0.15 + 价格分×0.10 + 噪音分×0.05"),

      divider(),
      h3("洗衣机评分公式"),
      p("Score_WM = 类型匹配分×0.30 + 容量匹配分×0.20 + 洗净比分×0.15 + 能效分×0.15 + 噪音分×0.10 + 智能分×0.10"),

      divider(),
      h3("空调评分公式"),
      p("Score_AC = 匹数匹配分×0.30 + APF分×0.25 + 噪音分×0.20 + 变频分×0.15 + 特殊功能分×0.10"),
      p("其中：APF分 = (实际APF / 新一级门槛APF) × 100，最高不超过100分"),

      divider(),
      p("—— 文档结束 ——", { bold: true, color: "888888" }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300 },
        children: [new TextRun({ text: "「挑挑猫」—— 挑家电，不踩坑 🐱", size: 24, color: "2B5797", bold: true })] }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("C:\\Users\\KK\\WorkBuddy\\2026-05-11-task-44\\挑挑猫APP产品设计文档_V1.0.docx", buffer);
  console.log("✅ 设计文档生成成功！");
}).catch(err => {
  console.error("❌ 生成失败：", err);
});
