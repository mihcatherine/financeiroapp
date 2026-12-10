# Regras de negócio

1. Entrada aumenta disponibilidade.
2. Saída reduz disponibilidade.
3. Investimento aumenta patrimônio, mas não é tratado como despesa de consumo.
4. Transferência interna não é despesa.
5. Pagamento de cartão não deve duplicar a compra já registrada.
6. Compra parcelada divide o valor pelo número de parcelas.
7. Parcelas futuras entram no mês correspondente à data da primeira parcela.
8. Limite de crédito disponível = limite total - valor comprometido no cartão.
9. Limite mensal liberado é independente do limite bancário e acompanha todas as despesas lançadas naquele cartão no mês selecionado.
10. Despesa fixa cadastrada representa o valor previsto; o valor realizado vem dos lançamentos do mês.
11. A comparação da despesa fixa usa o mesmo nome no cadastro e no lançamento; selecionar uma despesa fixa no formulário preenche nome e categoria para manter o vínculo.
12. Diferença da despesa fixa = valor previsto - valor realizado. Diferença negativa indica gasto acima do previsto; positiva indica economia.
13. Categorias são livres e personalizadas pelo usuário; os relatórios agrupam os lançamentos por essas categorias.
14. Previsão mensal do cartão = soma dos valores mensais previstos das despesas fixas ativas identificadas como pagas no cartão. Não existe cota fixa de gastos variáveis.
15. Meta: progresso = valor acumulado / valor alvo, limitado a 100%.
16. Valor faltante = máximo(valor alvo - acumulado, 0).
17. Projeção de investimento é estimativa; taxa é configurável e não representa garantia de rentabilidade.
18. Salário líquido estimado = bruto - INSS - outros descontos.
19. Pagamento do dia 20 = bruto × percentual de adiantamento configurado.
20. Pagamento do dia 5 = líquido estimado - adiantamento do dia 20.
21. Cada registro financeiro pertence a um usuário.
22. Alterações e exclusões devem refletir imediatamente nos indicadores derivados.

### Observação sobre despesas fixas

O valor informado em Despesas fixas é o valor previsto, não o valor pago. O Dashboard compara esse planejamento com os lançamentos efetivos do mês. Para evitar ambiguidade, selecione a despesa fixa correspondente no formulário de lançamento ou use exatamente o mesmo nome.
