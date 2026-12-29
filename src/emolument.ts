export interface Dynasty {
  key: string;
  value: string;
  transform: number;
}

export const transformDynasty: Dynasty[] = [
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

export function findDynasty(key: string) {
  return transformDynasty.find((item) => item.key == key);
}

export function calcEmolument(
  salary: number,
  currencyToCny: number,
  dynasty: Dynasty,
  pricePerGram: number,
) {
  const pricePerTael = dynasty.transform * pricePerGram;
  return ((salary * currencyToCny) / pricePerTael).toFixed(2);
}

export function QINGofficial(emolument: number) {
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
