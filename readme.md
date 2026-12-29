# koishi-plugin-fenglu-mouth

[![npm](https://img.shields.io/npm/v/koishi-plugin-fenglu-mouth?style=flat-square)](https://www.npmjs.com/package/koishi-plugin-fenglu-mouth)

一个适用于 QQ onebot 机器人的根据当前银价自动转换工资为俸禄的查询插件

# 起源

<details>
<summary>灵感来源于该梗图 </summary>
<img src="/src/asset/chart.jpg" alt="chart" />
</details>

# 食用方法

- 在群内发送命令 <b style="color: #08b402ff;">elu</b> 或 <b style="color: #08b402ff;">查询俸禄</b> , 然后根据提示输入工资即可查询俸禄
- 行情源可在配置页用单选框切换：
  - 招商银行公开行情接口（默认，无需 API Key）
    - 金价：`https://m.cmbchina.com/api/rate/gold` 中的 `Au99.99`（元/克）
    - 银价：`https://m.cmbchina.com/api/rate/gold` 中的 `Ag(T+D)`（元/千克）
    - 汇率：`https://m.cmbchina.com/api/rate/fx-rate`
  - goldapi.io（需在配置中填写 API Key，key 获取地址：[www.goldapi.io](https://www.goldapi.io/)）
- 更换配置获取在不同朝代的俸禄

# 注意事项

- 目前仅测试了 QQ onebot 机器人可用
- 外币工资会按招商银行实时汇率折算为人民币后再计算
- 招商银行接口为公开接口，若后续接口地址或字段调整，插件需要同步更新
