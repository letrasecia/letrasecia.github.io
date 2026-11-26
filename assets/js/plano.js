// Plano de ação: tabela, filtros, situação e nova ação (salvo no navegador)
(function () {
  var KEY = 'lc_plano_v1';
  var PADRAO = [
    ['Implantar a plataforma (Google Drive ou SharePoint), com backup e regras de acesso', 'TI', 'Atendente, com o grupo do projeto', 'dez/2026', 'Em andamento', 'Uso semanal da plataforma'],
    ['Escrever o manual de atendimento e o roteiro de integração, com vídeos curtos gravados no celular', 'Liderança e TI', 'Proprietária', 'dez/2026', 'Em andamento', 'Treinamentos concluídos'],
    ['Lançar no sistema todas as saídas e dar baixa nos pagamentos; projetar o caixa toda semana, fechar a DRE e formar até fevereiro uma reserva de R$ 12,7 mil', 'Controladoria', 'Proprietária', 'dez/2026', 'Não iniciada', 'Lucro mensal e saldo de caixa'],
    ['Descrever o cargo em dois níveis (Atendente I e II) e delegar vitrine, postagens da semana e conferência de estoque', 'Liderança', 'Proprietária', 'jan/2027', 'Não iniciada', 'Tarefas delegadas'],
    ['Usar roteiro de entrevista e checklist do período de teste', 'Liderança', 'Proprietária', 'jan/2027', 'Não iniciada', 'Custo por substituição'],
    ['Criar feedback mensal de 15 minutos, avaliação semestral e conversa de clima trimestral', 'Liderança', 'Proprietária', 'jan/2027', 'Não iniciada', 'Satisfação do atendente'],
    ['Auditoria interna mensal: caixa contra sistema, uma estante contada por semana e conferência das notas de entrada', 'Controladoria', 'Proprietária e atendente', 'jan/2027', 'Não iniciada', 'Divergências encontradas'],
    ['Aumentar as vendas: item complementar no balcão, encomendas por WhatsApp e Instagram e parcerias com escolas (meta: +10% em 12 meses)', 'Custos e atendimento', 'Proprietária e atendente', 'jan/2027', 'Não iniciada', 'Faturamento e ticket médio'],
    ['Prêmio de R$ 150 ao atendente no mês em que o faturamento superar em 10% o mesmo mês do ano anterior', 'Custos e liderança', 'Proprietária', 'fev/2027', 'Não iniciada', 'Rotatividade e faturamento'],
    ['Rever custos: confirmar aluguel e despesas, renegociar contratos (−10%), negociar presentes de 55% para 52% do preço e conferir os pagamentos a fornecedores', 'Custos e controladoria', 'Proprietária', 'fev/2027', 'Não iniciada', 'Margem de contribuição'],
    ['Listar no sistema os títulos sem venda há mais de 180 dias e devolver, trocar ou vender em promoção ou feira', 'Custos', 'Atendente', 'mar/2027', 'Não iniciada', 'Giro do estoque']
  ].map(function (a) { return { acao: a[0], area: a[1], resp: a[2], prazo: a[3], sit: a[4], ind: a[5] }; });

  var SITS = ['Não iniciada', 'Em andamento', 'Concluída'];
  var CLS = { 'Não iniciada': 's-nao', 'Em andamento': 's-and', 'Concluída': 's-ok' };
  var filtro = 'todas';

  function carregar() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(d) && d.length) return d;
    } catch (e) {}
    return PADRAO.slice();
  }
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(acoes)); } catch (e) {} }

  var acoes = carregar();
  var tbody = document.getElementById('rows');

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function render() {
    var html = acoes.map(function (a, i) {
      var opts = SITS.map(function (s) { return '<option' + (s === a.sit ? ' selected' : '') + '>' + s + '</option>'; }).join('');
      var hide = filtro !== 'todas' && a.sit !== filtro;
      return '<tr data-i="' + i + '"' + (hide ? ' class="is-hidden"' : '') + '>' +
        '<td class="num"><span class="n-badge">' + (i + 1) + '</span></td>' +
        '<td class="acao">' + esc(a.acao) + '</td>' +
        '<td data-label="Área">' + esc(a.area) + '</td>' +
        '<td data-label="Responsável">' + esc(a.resp) + '</td>' +
        '<td data-label="Prazo">' + esc(a.prazo) + '</td>' +
        '<td class="sit" data-label="Situação"><select class="status ' + CLS[a.sit] + '" aria-label="Situação da ação ' + (i + 1) + '">' + opts + '</select></td>' +
        '<td class="ind" data-label="Indicador">' + esc(a.ind) + '</td>' +
        '</tr>';
    }).join('');
    var visiveis = acoes.filter(function (a) { return filtro === 'todas' || a.sit === filtro; }).length;
    if (!visiveis) html += '<tr class="empty-row"><td colspan="7">Nenhuma ação nesta situação.</td></tr>';
    tbody.innerHTML = html;
    atualizarResumo();
  }

  function atualizarResumo() {
    var n = { 'Não iniciada': 0, 'Em andamento': 0, 'Concluída': 0 };
    acoes.forEach(function (a) { n[a.sit]++; });
    var total = acoes.length;
    document.getElementById('progTxt').textContent = n['Concluída'] + ' de ' + total + ' ações concluídas';
    var bar = document.getElementById('progBar');
    bar.setAttribute('aria-valuemax', total);
    bar.setAttribute('aria-valuenow', n['Concluída']);
    bar.firstElementChild.style.width = (total ? n['Concluída'] / total * 100 : 0) + '%';
    document.getElementById('cNao').textContent = n['Não iniciada'];
    document.getElementById('cAnd').textContent = n['Em andamento'];
    document.getElementById('cOk').textContent = n['Concluída'];
    var rotulos = { 'todas': 'Todas (' + total + ')', 'Não iniciada': 'Não iniciadas (' + n['Não iniciada'] + ')', 'Em andamento': 'Em andamento (' + n['Em andamento'] + ')', 'Concluída': 'Concluídas (' + n['Concluída'] + ')' };
    document.querySelectorAll('.chip').forEach(function (c) { c.textContent = rotulos[c.dataset.f]; });
  }

  tbody.addEventListener('change', function (e) {
    var sel = e.target.closest('select.status');
    if (!sel) return;
    var i = +sel.closest('tr').dataset.i;
    acoes[i].sit = sel.value;
    sel.className = 'status ' + CLS[sel.value];
    salvar();
    if (filtro !== 'todas') render(); else atualizarResumo();
  });

  document.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      filtro = c.dataset.f;
      document.querySelectorAll('.chip').forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
      render();
    });
  });

  // Nova ação
  var dlg = document.getElementById('dlg');
  var form = document.getElementById('dlgForm');
  document.getElementById('novaAcao').addEventListener('click', function () {
    form.reset();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.getElementById('fAcao').focus();
  });
  document.getElementById('dlgCancel').addEventListener('click', function () { dlg.close(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    acoes.push({ acao: v('fAcao'), area: v('fArea'), resp: v('fResp'), prazo: v('fPrazo'), sit: v('fSit'), ind: v('fInd') });
    salvar();
    dlg.close();
    render();
  });

  render();
})();
