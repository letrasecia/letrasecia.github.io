// Checklists de abertura e fechamento
(function () {
  var TXT = {
    abertura: { titulo: 'Checklist de abertura', quem: 'Quem está abrindo a loja?' },
    fechamento: { titulo: 'Checklist de fechamento', quem: 'Quem está fechando a loja?' }
  };
  var atual = 'abertura';
  var tabs = document.querySelectorAll('.tabs [role="tab"]');

  function lista() { return document.getElementById('lista-' + atual); }

  function contar() {
    var boxes = lista().querySelectorAll('input[type="checkbox"]');
    var feitos = Array.prototype.filter.call(boxes, function (b) { return b.checked; }).length;
    document.getElementById('cont').textContent = feitos + ' de ' + boxes.length;
    document.getElementById('barra').style.width = (feitos / boxes.length * 100) + '%';
    return { feitos: feitos, total: boxes.length };
  }

  function mostrar(t) {
    atual = t;
    tabs.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === t ? 'true' : 'false'); });
    document.getElementById('lista-abertura').hidden = t !== 'abertura';
    document.getElementById('lista-fechamento').hidden = t !== 'fechamento';
    document.getElementById('titulo').textContent = TXT[t].titulo;
    document.getElementById('quemLabel').textContent = TXT[t].quem;
    document.title = TXT[t].titulo + ' · Letras & Cia';
    if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
    contar();
  }

  tabs.forEach(function (b) { b.addEventListener('click', function () { mostrar(b.dataset.t); }); });
  document.getElementById('form').addEventListener('change', function (e) {
    if (e.target.type === 'checkbox') contar();
  });

  document.getElementById('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = contar();
    var agora = new Date();
    var data = agora.toLocaleDateString('pt-BR');
    var hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('doneTitle').textContent = TXT[atual].titulo + ' enviado';
    document.getElementById('doneTxt').textContent =
      c.feitos + ' de ' + c.total + ' itens feitos · ' + document.getElementById('quem').value + ' · ' + data + ' às ' + hora + '.';
    document.getElementById('formArea').hidden = true;
    document.getElementById('done').hidden = false;
    window.scrollTo(0, 0);
  });

  document.getElementById('novo').addEventListener('click', function () {
    lista().querySelectorAll('input[type="checkbox"]').forEach(function (b) { b.checked = false; });
    document.getElementById('obs').value = '';
    document.getElementById('done').hidden = true;
    document.getElementById('formArea').hidden = false;
    contar();
  });

  window.addEventListener('hashchange', function () {
    var t = location.hash.replace('#', '');
    if (TXT[t] && t !== atual) mostrar(t);
  });

  var inicial = location.hash.replace('#', '');
  mostrar(TXT[inicial] ? inicial : 'abertura');
})();
