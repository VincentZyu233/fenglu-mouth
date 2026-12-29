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
