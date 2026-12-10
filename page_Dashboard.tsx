import { useMemo, useState } from "react";
import {
  BarChart, Bar, CartesianGrid, LineChart, Line, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import Kpi from "./component_Kpi";
import { brl, monthName, pct } from "./lib_format";
import { fixedExpenseComparison, installmentAmount, metrics, monthlyTransactions } from "./domain_calculations";
import type { Card, Goal, Investment, RecurringExpense, Settings, Transaction } from "./domain_types";

export default function Dashboard({
  transactions, cards, goals, investments, recurring, settings,
}: {
  transactions: Transaction[];
  cards: Card[];
  goals: Goal[];
  investments: Investment[];
  recurring: RecurringExpense[];
  settings: Settings;
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const m = metrics(transactions, cards, settings, year, month, recurring);

  const categoryData = useMemo(() => {
    const normalize = (value: string) => (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const totals = monthlyTransactions(transactions, year, month)
      .filter((t) => t.type === "Saída")
      .reduce<Record<string, number>>((acc, t) => {
        const planned = recurring.find((item) => normalize(item.name) === normalize(t.description));
        const name = t.category?.trim() || planned?.category?.trim() || "Sem categoria";
        acc[name] = (acc[name] || 0) + installmentAmount(t);
        return acc;
      }, {});
    return Object.entries(totals).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, recurring, year, month]);

  const fixedRows = useMemo(
    () => fixedExpenseComparison(recurring, transactions, year, month),
    [recurring, transactions, year, month]
  );

  const months = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const d = new Date(year, month - 1 - i, 1);
    const mm = d.getMonth() + 1;
    const yy = d.getFullYear();
    const value = metrics(transactions, cards, settings, yy, mm, recurring);
    return {
      name: `${String(mm).padStart(2, "0")}/${String(yy).slice(-2)}`,
      renda: value.income,
      gastos: value.expenses,
      investimentos: value.investments,
    };
  }).reverse(), [transactions, cards, settings, recurring, year, month]);

  const investedPatrimony = investments.reduce((sum, item) => sum + Number(item.currentAmount ?? item.initialAmount ?? 0), 0);
  const fixedPlanned = fixedRows.reduce((sum, item) => sum + item.planned, 0);
  const fixedActual = fixedRows.reduce((sum, item) => sum + item.actual, 0);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">ORGANIZAÇÃO FINANCEIRA</span>
          <h1>Visão geral</h1>
          <p>Uma leitura simples do que entrou, saiu e foi reservado.</p>
        </div>
        <div className="dashboard-filters">
          <label><span>Mês</span><select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((value) => <option key={value} value={value}>{monthName(value)}</option>)}
          </select></label>
          <label><span>Ano</span><select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: 11 }, (_, i) => 2025 + i).map((value) => <option key={value} value={value}>{value}</option>)}
          </select></label>
        </div>
      </header>

      <section className="dashboard-welcome">
        <div><span className="dashboard-eyebrow">RESUMO DO PERÍODO</span><h2>{monthName(month)} de {year}</h2><p>Planejado e realizado, lado a lado.</p></div>
        <div className="dashboard-welcome-balance"><span>Saldo disponível</span><strong>{brl(m.available)}</strong><small>Receitas menos despesas e investimentos lançados</small></div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">INDICADORES</span><h2>Seu dinheiro neste mês</h2></div></div>
        <div className="kpi-grid dashboard-kpis">
          <Kpi label="Receitas" value={brl(m.income)} />
          <Kpi label="Despesas realizadas" value={brl(m.expenses)} />
          <Kpi label="Investido no mês" value={brl(m.investments)} />
          <Kpi label="Previsão de despesas fixas no cartão" value={brl(m.cardForecast.total)} />
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">PLANEJAMENTO DO MÊS</span><h2>Despesas fixas</h2><p>Compare o valor previsto com o que foi lançado.</p></div></div>
        <section className="panel table-panel">
          <table className="data-table">
            <thead><tr><th>Despesa</th><th>Categoria</th><th>Valor lançado</th><th>Valor previsto</th><th>Diferença</th></tr></thead>
            <tbody>
              {fixedRows.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td><td>{item.category}</td><td>{brl(item.actual)}</td><td>{brl(item.planned)}</td>
                  <td><strong className={item.difference < -0.009 ? "amount-negative" : item.difference > 0.009 ? "amount-positive" : ""}>{item.difference > 0 ? "+" : ""}{brl(item.difference)}</strong></td>
                </tr>
              ))}
              {fixedRows.length === 0 && <tr><td colSpan={5}>Nenhuma despesa fixa cadastrada.</td></tr>}
            </tbody>
            {fixedRows.length > 0 && <tfoot><tr><th colSpan={2}>Total</th><th>{brl(fixedActual)}</th><th>{brl(fixedPlanned)}</th><th><strong className={fixedPlanned - fixedActual < -0.009 ? "amount-negative" : "amount-positive"}>{fixedPlanned - fixedActual > 0 ? "+" : ""}{brl(fixedPlanned - fixedActual)}</strong></th></tr></tfoot>}
          </table>
          <p className="muted dashboard-table-note">A diferença é o valor previsto menos o valor lançado. Vermelho indica gasto acima do previsto; verde indica economia. O lançamento é associado à despesa pelo mesmo nome.</p>
        </section>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">CATEGORIAS PERSONALIZADAS</span><h2>Onde você mais gastou</h2><p>As categorias vêm dos seus próprios lançamentos.</p></div></div>
        <section className="panel dashboard-panel">
          {categoryData.length ? <div className="chart dashboard-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={categoryData} layout="vertical" margin={{ top: 8, right: 20, left: 12, bottom: 8 }}>
            <CartesianGrid stroke="#e9e8df" strokeDasharray="3 5" horizontal={false} />
            <XAxis type="number" tickFormatter={(value) => brl(Number(value))} />
            <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(value: any) => brl(Number(value))} />
            <Bar dataKey="value" name="Gasto" fill="#71866a" radius={[0, 6, 6, 0]} />
          </BarChart></ResponsiveContainer></div> : <p className="dashboard-empty">Seus gastos por categoria aparecerão aqui quando houver lançamentos no período.</p>}
        </section>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">EVOLUÇÃO</span><h2>Movimentação nos últimos seis meses</h2></div></div>
        <section className="panel dashboard-panel"><div className="chart dashboard-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={months} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#e9e8df" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="name" /><YAxis width={55} tickFormatter={(value) => brl(Number(value))} />
          <Tooltip formatter={(value: any) => brl(Number(value))} />
          <Line type="monotone" dataKey="renda" name="Receitas" stroke="#526c4c" strokeWidth={3} />
          <Line type="monotone" dataKey="gastos" name="Despesas" stroke="#c17b62" strokeWidth={3} />
          <Line type="monotone" dataKey="investimentos" name="Investimentos" stroke="#8b91b5" strokeWidth={3} />
        </LineChart></ResponsiveContainer></div></section>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">CARTÕES</span><h2>Limite mensal por cartão</h2></div></div>
        <div className="card-grid">
          {cards.map((card) => {
            const cardSpent = monthlyTransactions(transactions, year, month).filter((t) => t.type === "Saída" && t.cardId === card.id).reduce((sum, t) => sum + installmentAmount(t), 0);
            const cap = Number(card.monthlyLimit || 0);
            const remaining = cap - cardSpent;
            return <section className="panel" key={card.id}>
              <h3>{card.name}</h3>
              <div className="summary-list"><div><span>Gasto no mês</span><strong>{brl(cardSpent)}</strong></div><div><span>Limite mensal</span><strong>{cap > 0 ? brl(cap) : "Não definido"}</strong></div>{cap > 0 && <div><span>Disponível</span><strong className={remaining < 0 ? "amount-negative" : "amount-positive"}>{brl(remaining)}</strong></div>}</div>
              {cap > 0 && <><div className="variable-progress-track"><i style={{ width: `${Math.min(100, Math.max(0, cardSpent / cap * 100))}%` }} /></div>{remaining < 0 && <p className="budget-alert">Limite mensal ultrapassado.</p>}{remaining >= 0 && cardSpent >= cap * .9 && <p className="budget-warning">Próximo do limite mensal.</p>}</>}
            </section>;
          })}
          {cards.length === 0 && <p className="dashboard-empty">Cadastre um cartão para acompanhar seu limite mensal.</p>}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">PATRIMÔNIO</span><h2>Investimentos e metas</h2></div></div>
        <div className="kpi-grid dashboard-kpis"><Kpi label="Patrimônio investido cadastrado" value={brl(investedPatrimony)} /><Kpi label="Investimento previsto no mês" value={brl(m.investmentAllocation.projectedTotal)} /><Kpi label="Valor efetivamente investido" value={brl(m.investmentAllocation.actualInvested)} /><Kpi label="Percentual poupado" value={pct(m.income ? m.saved / m.income : 0)} /></div>
        {goals.length > 0 && <section className="panel dashboard-panel"><h3>Metas financeiras</h3>{goals.slice(0, 4).map((goal) => { const progress = goal.targetAmount > 0 ? Math.min(100, goal.currentAmount / goal.targetAmount * 100) : 0; return <div className="dashboard-goal" key={goal.id}><div className="dashboard-goal-info"><strong>{goal.name}</strong><span>{progress.toFixed(0)}%</span></div><div className="dashboard-goal-values"><span>{brl(goal.currentAmount)}</span><span>Meta: {brl(goal.targetAmount)}</span></div><div className="progress dashboard-progress"><i style={{ width: `${progress}%` }} /></div></div>; })}</section>}
      </section>
    </div>
  );
}
