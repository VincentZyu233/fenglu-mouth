import { Context, Schema } from "koishi";

export const name = "fenglu-mouth";

export const inject = {
  required: ["database"],
  optional: ["adapter-onebot"],
};

export const usage = `
<h1>俸禄查询</h1>

<p>目前仅测试了 <b>Onebot</b> 协议</p>

<p>仓库地址：<a href="https://github.com/snowwolfair/fenglu-mouth">https://github.com/snowwolfair/fenglu-mouth</a></p>

<p style="color: #f39c12;">插件使用问题 / Bug反馈 / 建议 请 添加QQ群 <b style="color: #bd73fa;">156529412</b> 或在仓库中发 <a href="https://github.com/snowwolfair/daynew/issues" >issue</a> </p>

<details>
<summary>灵感来源于该梗图 </summary>
<img src="https://github.com/snowwolfair/fenglu-mouth/raw/master/src/asset/chart.jpg" alt="chart" />
</details>

<h2>食用方法</h2>
<p> 发送 <b style="color: #08b402ff;">elu</b> 或 <b style="color: #08b402ff;">查询俸禄</b> 可带工资参数直接查询，如 <b>elu 5000</b>；不带参数时按提示输入工资</p>
<p> 支持选项 <b>-d/--dynasty</b> 临时指定朝代、<b>-c/--currency</b> 临时指定货币，例如 <b>elu -d 清朝 -c 人民币 5000</b></p>
<hr>
<p> 行情源可在配置中选择：<b>招商银行公开行情接口</b>（默认，无需 API Key）或 <b>goldapi.io</b>（需配置 API Key）</p>
<p> 招行源：金价取 <b>Au99.99</b>（元/克），银价取 <b>Ag(T+D)</b>（元/千克，已换算为元/克）</p>
<p> 外币工资会按招商银行实时汇率折算为人民币后再计算</p>
`;

export const Config: Schema = Schema.intersect([
  Schema.object({
    api: Schema.object({
      source: Schema.union([
        Schema.const("cmb").description("招商银行公开行情接口（无需 API Key）"),
        Schema.const("goldapi").description("goldapi.io（需配置 API Key）"),
      ])
        .role("radio")
        .default("cmb")
        .description("贵金属行情源"),
      list: Schema.array(Schema.string().default("").description("api源key"))
        .default([])
        .description("goldapi.io API key 列表"),
    }).description("贵金属源配置"),
  }),
  Schema.object({
    conver: Schema.object({
      dynasty: Schema.union(["秦朝", "东汉", "唐朝", "清朝"])
        .default("秦朝")
        .description(
          "朝代(仅明清使用银两结算俸禄，故只有选择清朝时才会计算对应的官职)",
        ),
      metal: Schema.union(["金", "银"]).default("金").description("金属"),
      currency: Schema.union(["人民币", "美元", "欧元", "英镑", "日元"])
        .default("人民币")
        .description("货币"),
    }).description("转化配置"),
  }),
]);

const CMB_GOLD_RATE_URL = "https://m.cmbchina.com/api/rate/gold";
const CMB_FX_RATE_URL = "https://m.cmbchina.com/api/rate/fx-rate";
const CMB_REQUEST_OPTIONS = {
  headers: {
    "User-Agent": "Mozilla/5.0",
  },
  timeout: 10000,
};

interface CmbGoldRate {
  variety: string;
  curPrice: string;
}

interface CmbGoldResponse {
  returnCode: string;
  errorMsg?: string;
  body?: {
    data?: CmbGoldRate[];
    time?: string;
  };
}

interface CmbFxRate {
  ccyNbr: string;
  rthBid?: string;
  rthOfr?: string;
}

interface CmbFxResponse {
  returnCode: string;
  errorMsg?: string;
  body?: {
    data?: CmbFxRate[];
    time?: string;
  };
}

interface GoldApiResponse {
  price_gram_24k?: number | string;
}

const transformDynasty = [
  {
    key: "秦朝",
    value: "QING",
    transform: 16.14,
  },
  {
    key: "东汉",
    value: "HAN",
    transform: 15,
  },
  {
    key: "唐朝",
    value: "TANG",
    transform: 40,
  },
  {
    key: "清朝",
    value: "MING",
    transform: 37.3,
  },
];

const currencyCmbName: Record<string, string> = {
  美元: "美元",
  欧元: "欧元",
  英镑: "英镑",
  日元: "日元",
};

const SUPPORTED_CURRENCIES = ["人民币", ...Object.keys(currencyCmbName)];

function QINGofficial(emolument: number) {
  if (emolument < 5.25) {
    return "不入流，担任职位：驿丞、闸官";
  }
  if (5.25 <= emolument && emolument < 5.52) {
    return "从九品，担任职位：典史、吏目";
  }
  if (5.52 <= emolument && emolument < 6.67) {
    return "正九品，担任职位：主簿、巡检";
  }
  if (6.67 <= emolument && emolument < 7.5) {
    return "正八品，担任职位：司务、县丞";
  }
  if (7.5 <= emolument && emolument < 10.0) {
    return "正七品，担任职位：知府、国子监助教";
  }
  if (10.0 <= emolument && emolument < 13.33) {
    return "正六品，担任职位：主事、翰林院修撰";
  }
  if (13.33 <= emolument && emolument < 17.5) {
    return "正五品，担任职位：御史、六部郎中";
  }
  if (17.5 <= emolument && emolument < 21.67) {
    return "正四品，担任职位：翰林院侍读、国子监祭酒";
  }
  if (21.67 <= emolument && emolument < 25.83) {
    return "正三品，担任职位：按察使、大理寺少卿";
  }
  if (25.83 <= emolument && emolument < 30.0) {
    return "正二品，担任职位：六部侍郎、内务府总管";
  }
  if (emolument >= 30.0) {
    return "正一品，担任职位：大学士、六部尚书";
  }
  return "您的工资为资深等级";
}

async function fetchCmbPricePerGram(ctx: Context, metal: string) {
  const response = await ctx.http.get<CmbGoldResponse>(
    CMB_GOLD_RATE_URL,
    CMB_REQUEST_OPTIONS,
  );
  if (response?.returnCode !== "SUC0000") {
    throw new Error(
      `招商银行贵金属行情接口返回异常: ${response?.errorMsg || response?.returnCode}`,
    );
  }

  const variety = metal == "银" ? "Ag(T+D)" : "Au99.99";
  const quote = response.body?.data?.find((item) => item.variety == variety);
  if (!quote) {
    throw new Error(`未获取到 ${variety} 行情`);
  }

  const price = Number(quote.curPrice);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(`${variety} 当前无可用的实时报价`);
  }

  // Ag(T+D) 报价单位为元/千克，Au99.99 报价单位为元/克
  return metal == "银" ? price / 1000 : price;
}

async function fetchGoldApiPricePerGram(
  ctx: Context,
  metal: string,
  apiList: string[],
) {
  const symbol = metal == "银" ? "XAG" : "XAU";
  for (const key of apiList) {
    if (!key) continue;
    try {
      const data = await ctx.http.get<GoldApiResponse>(
        `https://www.goldapi.io/api/${symbol}/USD`,
        {
          headers: {
            "x-access-token": key,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );
      const price = Number(data?.price_gram_24k);
      if (Number.isFinite(price) && price > 0) return price;
    } catch (err) {
      ctx.logger("fenglu-mouth").warn(err);
    }
  }
  throw new Error("goldapi.io 获取贵金属行情失败，请检查 API Key 或稍后再试");
}

async function fetchMetalPricePerGram(ctx: Context, config) {
  if (config.api.source == "goldapi") {
    const price = await fetchGoldApiPricePerGram(
      ctx,
      config.conver.metal,
      config.api.list,
    );
    return price * (await fetchCurrencyToCny(ctx, "美元"));
  }
  return fetchCmbPricePerGram(ctx, config.conver.metal);
}

async function fetchCurrencyToCny(ctx: Context, currency: string) {
  if (currency == "人民币") return 1;

  const ccyNbr = currencyCmbName[currency];
  if (!ccyNbr) {
    throw new Error(`不支持的货币类型: ${currency}`);
  }

  const response = await ctx.http.get<CmbFxResponse>(
    CMB_FX_RATE_URL,
    CMB_REQUEST_OPTIONS,
  );
  if (response?.returnCode !== "SUC0000") {
    throw new Error(
      `招商银行汇率接口返回异常: ${response?.errorMsg || response?.returnCode}`,
    );
  }

  const rate = response.body?.data?.find((item) => item.ccyNbr == ccyNbr);
  const bid = Number(rate?.rthBid);
  const offer = Number(rate?.rthOfr);
  if (!Number.isFinite(bid) || !Number.isFinite(offer) || bid <= 0 || offer <= 0) {
    throw new Error(`未获取到 ${ccyNbr} 汇率`);
  }

  // 汇率接口报价单位为“每 100 外币兑人民币”，取现汇买入价与卖出价中间价
  return (bid + offer) / 2 / 100;
}

export function apply(ctx: Context, config) {
  ctx
    .command("elu [salary:number]", "转换俸禄")
    .option(
      "dynasty",
      "-d <dynasty:string> 临时指定朝代（秦朝/东汉/唐朝/清朝）",
    )
    .option(
      "currency",
      "-c <currency:string> 临时指定货币（人民币/美元/欧元/英镑/日元）",
    )
    .action(async ({ session, options }, salary) => {
      try {
        const dynastyKey = options.dynasty || config.conver.dynasty;
        const dynasty = transformDynasty.find(
          (item) => item.key == dynastyKey,
        );
        if (!dynasty) {
          return `未知朝代：${dynastyKey}，可选：${transformDynasty.map((item) => item.key).join("、")}`;
        }

        const currency = options.currency || config.conver.currency;
        if (!SUPPORTED_CURRENCIES.includes(currency)) {
          return `未知货币：${currency}，可选：${SUPPORTED_CURRENCIES.join("、")}`;
        }

        let salaryNum = salary;
        if (salaryNum == null) {
          await session.send("请输入您的工资（/月）：");
          const input = await session.prompt();
          if (!input) return "输入超时。";
          salaryNum = Number(input);
        }
        if (!Number.isFinite(salaryNum) || salaryNum <= 0) {
          return "请输入一个有效的数字。";
        }

        const [pricePerGram, currencyToCny] = await Promise.all([
          fetchMetalPricePerGram(ctx, config),
          fetchCurrencyToCny(ctx, currency),
        ]);

        const pricePerTael = dynasty.transform * pricePerGram;
        const emolument = (
          (salaryNum * currencyToCny) /
          pricePerTael
        ).toFixed(2);

        if (config.conver.metal == "银" && dynasty.key == "清朝") {
          const official = QINGofficial(Number(emolument));
          await session.send(
            `您在 ${dynasty.key}的 每月俸禄为:  ${emolument} 两 ${config.conver.metal}子\n官至${official}`,
          );
        } else {
          await session.send(
            `您在 ${dynasty.key}的 每月俸禄为:  ${emolument} 两 ${config.conver.metal}子`,
          );
        }
      } catch (err) {
        ctx.logger("fenglu-mouth").warn(err);
        return "获取贵金属行情失败，请稍后再试。";
      }
    })
    .alias("查询俸禄");
}
