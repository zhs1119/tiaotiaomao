const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
        AlignmentType, WidthType, BorderStyle, ShadingType, VerticalAlign,
        HeadingLevel, PageNumber, Header, Footer } = require('docx');

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial" },
        paragraph: { spacing: { before: 240, after: 120 } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial" },
        paragraph: { spacing: { before: 180, after: 80 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial" },
        paragraph: { spacing: { before: 120, after: 60 } }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: "家电选购推荐APP市场调研报告", size: 18, color: "888888" })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: "第 ", size: 18, color: "888888" }), 
                     new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
                     new TextRun({ text: " 页", size: 18, color: "888888" })]
        })]
      })
    },
    children: [

      // 封面
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        spacing: { before: 2400, after: 400 },
        children: [new TextRun({ text: "家电选购推荐APP", size: 48, bold: true })] 
      }),
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        spacing: { after: 200 },
        children: [new TextRun({ text: "市场调研报告", size: 40, bold: true, color: "1854A0" })] 
      }),
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        spacing: { before: 800, after: 200 },
        children: [new TextRun({ text: "竞品分析 + 用户购买诉求完整整理", size: 26, color: "555555" })] 
      }),
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        spacing: { before: 600, after: 100 },
        children: [new TextRun({ text: "项目发起：老赵", size: 22 })] 
      }),
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        spacing: { after: 100 },
        children: [new TextRun({ text: "调研日期：2026年5月11日", size: 22 })] 
      }),
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        spacing: { after: 100 },
        children: [new TextRun({ text: "文档版本：V1.0", size: 22 })] 
      }),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 目录
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("目录")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("1. 市场竞品分析 .............................................................. 3")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("2. 用户购买诉求全景（分品类） .................................... 5")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("   2.1 电视购买诉求")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("   2.2 冰箱购买诉求")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("   2.3 洗衣机购买诉求")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("   2.4 空调购买诉求")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("3. 市场空白与机会点 .............................................. 12")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("4. APP核心功能建议 .................................................. 14")] }),
      new Paragraph({ spacing: { after: 160 }, children: [new TextRun("5. 下一步行动清单 .................................................... 16")] }),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 第一章
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("一、市场竞品分析")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("1.1 现有相似产品盘点")] }),
      new Paragraph({ 
        spacing: { after: 120 },
        children: [new TextRun("经过全面搜索，目前市场上没有完全同质的独立APP，但存在以下几类相关产品：")] 
      }),

      // 类型A表格
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("类型A：综合性电商平台的选购助手")] }),
      mkTable(
        ["产品", "所属平台", "功能特点", "局限性"],
        [
          ["京东选购指南", "京东APP", "按品类提供选购攻略，参数对比表", "以自家销售为导向，不够中立"],
          ["天猫选购助手", "天猫APP", "品牌旗舰店提供选购建议", "只推荐本品牌产品"],
          ["苏宁易购选购", "苏宁APP", "结合线下门店的选购建议", "流量小，内容更新慢"]
        ]
      ),

      // 类型B
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("类型B：AI选购小程序（最核心竞品）")] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: "「帮你好好选」——腾讯云AI造物项目", bold: true })] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 开发方式：vibe coding（AI辅助开发）")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 核心功能一：输入家电品类 → AI告诉你需要关注哪些核心参数")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 核心功能二：输入具体产品型号 → AI分析该产品优缺点，是否值得买")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 支持品类：冰箱、微波炉、扫地机器人等（持续扩展中）")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 技术逻辑：基于开发者本人在家电选购中积累的知识封装进AI")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 用户定位：不想花时间研究参数的普通消费者")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("• 评价：功能简单粗暴，更像是「参数解读工具」，缺少系统化的推荐决策引擎")] }),

      // 类型C
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("类型C：评测媒体/导购平台")] }),
      mkTable(
        ["平台", "特点", "与本项目差异"],
        [
          ["中关村在线家电频道", "参数对比、评测文章", "信息过载，普通用户难以决策"],
          ["什么值得买", "用户UGC评测+好价推送", "社区属性强，缺少个性化推荐"],
          ["知乎家电话题", "专业人士回答选购问题", "信息分散，实时性差"],
          ["艾媒咨询/奥维云网", "行业研究报告", "To B属性强，不直接服务C端消费者"]
        ]
      ),

      // 类型D
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("类型D：品牌自有导购工具")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 海尔「顺逛APP」：海尔自家产品导购+安装服务预约")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 美的美居：美的智能家电管理+选购建议")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("• 局限性：只推荐自家产品，中立性不足")] }),

      // 竞品核心结论
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("1.2 竞品核心结论")] }),
      mkTable(
        ["维度", "现有竞品表现", "本APP机会点"],
        [
          ["推荐中立性", "电商/品牌自有工具偏向自家", "完全中立，跨品牌对比"],
          ["行业深度", "通用AI模型，缺少行业know-how", "老赵20年家电经验封装"],
          ["决策逻辑透明度", "黑盒推荐，用户不知道为什么", "推荐理由用「人话」解释清楚"],
          ["覆盖品类", "碎片化，没有全覆盖", "电视+冰箱+洗衣机+空调统一平台"],
          ["购买引导", "直接导流电商，缺少比价", "多平台比价+价格趋势"]
        ]
      ),
      new Paragraph({ 
        spacing: { before: 200 },
        children: [new TextRun({ text: "核心结论：市场上没有一款真正将「行业专家经验+AI推荐引擎+中立跨品牌对比」三者结合的产品。这是我们的核心突破口。", bold: true, color: "C00000" })] 
      }),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 第二章
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("二、用户购买诉求全景（分品类）")] }),

      // 2.1 电视
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("2.1 电视购买诉求")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("用户最关注因素（按优先级排序）")] }),
      mkTable(
        ["排名", "因素", "关注度", "说明"],
        [
          ["1", "画质/显示效果", "68.8%", "分辨率、色彩准确度、对比度"],
          ["2", "尺寸", "高", "取决于客厅大小和观看距离"],
          ["3", "价格/性价比", "高", "预算约束是硬约束"],
          ["4", "品牌", "中高", "信任背书，售后保障"],
          ["5", "刷新率", "中", "看球赛/打游戏的用户特别看重"],
          ["6", "护眼功能", "中高", "有老人/小孩的家庭必看"],
          ["7", "智能功能", "中", "语音控制、APP投屏等"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("不同人群诉求差异")] }),
      mkTable(
        ["人群", "核心诉求", "推荐重点"],
        [
          ["年轻人（25-35岁）", "画质、游戏性能、外观设计", "OLED/Mini LED、HDMI2.1、低延迟"],
          ["有孩家庭", "护眼、内容管控、耐用性", "莱茵护眼认证、儿童模式"],
          ["父母同住", "操作简单、护眼、大音量", "简易遥控器、护眼认证、大字体"],
          ["租房党", "性价比、便携", "高性价比款、可移动挂架"],
          ["大平层/别墅", "尺寸大、画质极致、品牌", "75寸以上、旗舰OLED"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("观看距离与尺寸匹配（专业建议）")] }),
      mkTable(
        ["观看距离", "推荐尺寸", "视角", "备注"],
        [
          ["1.5-2m", "43-50寸", "约50°", "小户型卧室"],
          ["2-2.5m", "50-55寸", "约45°", "主流小户型客厅"],
          ["2.5-3.5m", "55-65寸", "约40°", "最主流，老赵的例子3.5m→65寸"],
          ["3.5-4.5m", "65-75寸", "约35°", "大客厅"],
          ["4.5m+", "75-85寸+", "约30°", "别墅/大平层"]
        ]
      ),
      new Paragraph({ 
        spacing: { before: 100 },
        children: [new TextRun({ text: "注：国际电影电视工程师协会推荐观看视角：30-40°", italics: true, color: "555555" })] 
      }),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 2.2 冰箱
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("2.2 冰箱购买诉求")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("用户最关注因素（按优先级排序）")] }),
      mkTable(
        ["排名", "因素", "关注度", "说明"],
        [
          ["1", "容量", "最高", "家庭人数直接决定"],
          ["2", "能效等级", "高", "长期使用成本"],
          ["3", "保鲜技术", "高", "食材存放时长、新鲜度"],
          ["4", "价格", "高", "预算约束"],
          ["5", "制冷方式", "中高", "风冷vs直冷vs混冷"],
          ["6", "开门方式", "中", "两门/三门/对开/多门"],
          ["7", "噪音", "中", "厨房靠近客厅时关注"],
          ["8", "品牌", "中", "售后保障"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("不同家庭场景诉求差异")] }),
      mkTable(
        ["家庭类型", "推荐容量", "开门方式", "核心诉求"],
        [
          ["单身/情侣", "150-300L", "两门/三门", "性价比、占地小"],
          ["三口之家", "300-450L", "对开/三门", "保鲜、能耗"],
          ["三代同堂", "450L+", "对开/多门", "大容量、分区保鲜"],
          ["爱做饭家庭", "400L+", "多门", "冷藏空间大、急冷功能"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("制冷方式对比（专业知识点，APP要解释清楚）")] }),
      mkTable(
        ["制冷方式", "优点", "缺点", "适合人群"],
        [
          ["直冷", "保湿好、价格低", "需手动除霜", "预算有限、南方用户"],
          ["风冷", "自动除霜、温度均匀", "容易风干食物", "大部分家庭"],
          ["混冷", "冷藏直冷+冷冻风冷", "价格高", "追求品质的用户"]
        ]
      ),

      // 2.3 洗衣机
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("2.3 洗衣机购买诉求")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("用户最关注因素（按优先级排序）")] }),
      mkTable(
        ["排名", "因素", "关注度", "说明"],
        [
          ["1", "类型（滚筒vs波轮）", "最高", "使用习惯决定"],
          ["2", "容量", "高", "家庭人数决定"],
          ["3", "洗净比", "高", "洗得干净不干净"],
          ["4", "能效等级", "高", "长期使用成本"],
          ["5", "噪音控制", "中高", "是否靠近卧室"],
          ["6", "智能功能", "中", "手机控制、自动投放"],
          ["7", "价格", "高", "预算约束"],
          ["8", "品牌", "中", "售后保障"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("滚筒 vs 波轮（核心决策点，APP必须解释清楚）")] }),
      mkTable(
        ["维度", "滚筒洗衣机", "波轮洗衣机"],
        [
          ["洗净方式", "摔打式，护衣", "摩擦式，洗得干净"],
          ["用水量", "少", "多"],
          ["耗电量", "高（加热洗）", "低"],
          ["价格", "高", "低"],
          ["操作高度", "需弯腰（可用嵌入式）", "顶部操作，方便"],
          ["适合衣物", "精细面料、羊毛", "棉质、耐磨面料"],
          ["适合人群", "追求品质、护衣需求", "预算有限、操作便利优先"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("容量选择指南")] }),
      mkTable(
        ["家庭人数", "推荐容量", "说明"],
        [
          ["1-2人", "6-7kg", "基本需求"],
          ["3-4人", "8-10kg", "最主流"],
          ["5人+", "10kg+", "大容量"]
        ]
      ),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 2.4 空调
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("2.4 空调购买诉求")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("用户最关注因素（按优先级排序）")] }),
      mkTable(
        ["排名", "因素", "关注度", "说明"],
        [
          ["1", "能效等级", "最高", "APF值，长期使用成本"],
          ["2", "制冷/制热能力（匹数）", "最高", "房间面积决定"],
          ["3", "噪音水平", "高", "卧室使用特别看重"],
          ["4", "价格", "高", "预算约束"],
          ["5", "品牌+售后", "高", "安装质量影响使用效果"],
          ["6", "智能功能", "中", "WiFi控制、语音"],
          ["7", "类型（壁挂/立式/中央）", "中", "空间决定"],
          ["8", "自清洁功能", "中", "维护便利性"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("匹数选择与房间面积匹配（专业建议）")] }),
      mkTable(
        ["房间面积", "推荐匹数", "适用场景"],
        [
          ["10-15㎡", "1匹", "小卧室"],
          ["15-23㎡", "1.5匹", "最主流，主卧"],
          ["23-34㎡", "2匹", "客厅"],
          ["34-50㎡", "3匹", "大客厅"],
          ["50㎡+", "5匹/中央空调", "大平层/别墅"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("变频 vs 定频（APP必须解释清楚）")] }),
      mkTable(
        ["维度", "变频空调", "定频空调"],
        [
          ["舒适度", "温度稳定，±0.5℃", "温度波动大，±2℃"],
          ["能效", "高，长期使用省钱", "低"],
          ["价格", "高", "低"],
          ["适用场景", "长期使用、卧室", "偶尔使用、租房"]
        ]
      ),
      new Paragraph({ 
        spacing: { before: 100 },
        children: [new TextRun({ text: "推荐结论：2026年主流选择是变频空调，定频逐步淘汰", bold: true, color: "C00000" })] 
      }),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 第三章
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("三、市场空白与机会点")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("3.1 现有产品的核心缺陷")] }),
      mkTable(
        ["缺陷", "说明", "用户痛点"],
        [
          ["参数太专业", "普通人看不懂能效比、APF值等", "需要「翻译」成白话"],
          ["推荐不透明", "不知道为什么推荐这款", "不信任推荐结果"],
          ["品牌偏向", "电商/品牌工具只推自家", "无法跨品牌客观对比"],
          ["缺少场景匹配", "只按参数推荐，不考虑使用场景", "买回去发现不合适"],
          ["价格信息滞后", "不知道是不是好价", "买贵了后悔"]
        ]
      ),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("3.2 本APP的核心差异化价值")] }),
      mkTable(
        ["差异化", "具体体现"],
        [
          ["行业专家封装", "老赵20年家电经验→AI推荐逻辑，不是通用模型"],
          ["推荐理由透明", "每条推荐都用「人话」解释为什么适合你"],
          ["完全中立", "跨品牌对比，不以销售为导向"],
          ["场景化推荐", "考虑使用场景、家庭成员、房间情况"],
          ["价格智能", "多平台比价+价格趋势+好价提醒"]
        ]
      ),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 第四章
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("四、APP核心功能建议（基于调研）")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.1 首页：智能问诊")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "交互设计：对话式问卷（分步引导，不要一次性全问）", bold: true })] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("第一步：选择品类 → [电视] [冰箱] [洗衣机] [空调]")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("第二步：使用场景 → 电视：客厅/卧室/会议室；冰箱：厨房位置/家庭人数；洗衣机：摆放位置/家庭人数；空调：房间类型/面积")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("第三步：特殊需求（多选） → 电视：护眼/游戏/看球赛/外观；冰箱：保鲜/节能/静音；洗衣机：护衣/节能/静音；空调：静音/快速制冷/自清洁")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("第四步：预算范围 → [滑块选择或区间选择]")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("第五步：品牌偏好（可选） → [多选：康佳/海信/TCL/索尼/小米/无偏好]")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.2 推荐结果页")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 推荐3-4款产品，按匹配度排序")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 每款产品显示：匹配度百分比、核心优势（3条）、人话版推荐理由")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("• 可展开查看：参数详情、用户评价摘要、价格趋势")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.3 对比页")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("勾选2-3款并排对比；高亮差异项，给出选择建议")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.4 价格追踪")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 接入京东/天猫/拼多多价格API")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("• 显示：当前价、历史最低价、价格趋势图")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("• 好价提醒（降价推送到手机）")] }),

      // 分页
      new Paragraph({ pageBreakBefore: true, children: [new TextRun("")] }),

      // 第五章
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("五、下一步行动清单")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("给老赵的行动清单（结合他的行业经验完善）")] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun("□ 阅读本报告，在每块内容中补充：你的行业经验是否印证这些数据？有什么不同见解？")] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun("□ 补充各品类的「行业内幕」：哪些参数是营销噱头？哪些才是真的重要？")] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun("□ 补充品牌口碑信息：哪些品牌售后好？哪些品牌性价比高？")] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun("□ 确定APP名字：「挑家电」？「家电参谋」？还是其他？")] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun("□ 确定第一期范围：只做电视，还是电视+冰箱+洗衣机+空调一起做？")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("□ 找我帮忙：我来帮你把Excel推荐逻辑、数据库设计、AI提示词全部写出来")] }),

      new Paragraph({ 
        spacing: { before: 300, after: 120 },
        children: [new TextRun({ text: "附录：参考资料来源", bold: true, size: 26 })] 
      }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("1. 艾媒咨询《2024年中国家庭电视机使用习惯及消费行为调研》")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("2. 奥维云网 & 京东《2025中国家电消费者利益洞察白皮书》")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("3. 什么值得买2025年各品类选购指南")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("4. 市场监管总局2025年空调消费提示")] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun("5. 腾讯云开发者社区「帮你好好选」小程序介绍文章")] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun("6. 老赵本人20年家电行业经验（待补充进本报告）")] }),

      new Paragraph({ 
        spacing: { before: 300 },
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "本报告为V1.0版本，待老赵结合行业经验补充完善后更新至V2.0", italics: true, color: "555555" })] 
      }),
    ]
  }]
});

// 辅助函数：创建表格
function mkTable(headers, rows) {
  const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const colWidth = Math.floor(9360 / headers.length);
  const colWidths = headers.map(() => colWidth);
  
  const headerRow = new TableRow({
    children: headers.map(h => new TableCell({
      borders,
      width: { size: colWidth, type: WidthType.DXA },
      shading: { fill: "D5E8F0", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })]
    }))
  });
  
  const dataRows = rows.map(row => new TableRow({
    children: row.map((cell, i) => new TableCell({
      borders,
      width: { size: colWidths[i] || colWidth, type: WidthType.DXA },
      margins: { top: 60, bottom: 60, left: 120, right: 120 },
      children: [new Paragraph({ children: [new TextRun(cell)] })]
    }))
  }));
  
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows]
  });
}

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("C:\\Users\\KK\\WorkBuddy\\2026-05-11-task-44\\家电选购推荐APP市场调研报告_V1.0.docx", buffer);
  console.log("✅ Word文档生成成功！");
}).catch(err => {
  console.error("❌ 生成失败：", err);
});
