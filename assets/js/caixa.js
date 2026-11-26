// Fechamento de caixa: soma, diferença e validação do motivo
(function () {
  var campos = ['dinheiro', 'pix', 'debito', 'credito'];
  var $ = function (id) { return document.getElementById(id); };

  // "1.715,00" -> 1715 ; aceita também "1715.5"
  function ler(v) {
    v = String(v || '').replace(/[^\d,.-]/g, '');
    if (!v) return 0;
    if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  }
  function fmt(n) { return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function brl(n) { return (n < 0 ? '-' : '') + 'R$ ' + fmt(Math.abs(n)); }

  function calcular() {
    var total = campos.reduce(function (s, id) { return s + ler($(id).value); }, 0);
    total = Math.round(total * 100) / 100;
    var sistema = ler($('sistema').value);
    var dif = Math.round((total - sistema) * 100) / 100;
    $('total').textContent = brl(total);
    $('dif').textContent = brl(dif);
    var box = $('sumbox');
    if (dif === 0) {
      box.classList.add('ok');
      $('msg').textContent = 'Caixa conferido: sem diferença.';
      $('motivoOpt').textContent = '(opcional)';
    } else {
      box.classList.remove('ok');
      $('msg').textContent = 'Diferença de R$ ' + fmt(Math.abs(dif)) + (dif < 0 ? ' a menos' : ' a mais') + '. Explique o motivo abaixo.';
      $('motivoOpt').textContent = '(obrigatório)';
    }
    return { total: total, dif: dif };
  }

  campos.concat('sistema').forEach(function (id) {
    var el = $(id);
    el.addEventListener('input', calcular);
    el.addEventListener('blur', function () {
      if (el.value.trim() !== '') el.value = fmt(ler(el.value));
      calcular();
    });
  });
  $('motivo').addEventListener('input', function () {
    $('motivo').classList.remove('invalid');
    $('erro').hidden = true;
  });

  function hoje() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  $('data').value = hoje();

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var r = calcular();
    if (r.dif !== 0 && !$('motivo').value.trim()) {
      $('motivo').classList.add('invalid');
      $('erro').hidden = false;
      $('motivo').focus();
      return;
    }
    var d = $('data').value ? $('data').value.split('-').reverse().join('/') : '';
    $('doneTxt').textContent = 'Dia ' + d + ' · total contado ' + brl(r.total) + (r.dif === 0 ? ' · sem diferença.' : ' · diferença de ' + brl(r.dif) + '.');
    $('form').hidden = true;
    $('done').hidden = false;
    window.scrollTo(0, 0);
  });

  $('novo').addEventListener('click', function () {
    campos.concat('sistema').forEach(function (id) { $(id).value = ''; });
    $('motivo').value = '';
    $('data').value = hoje();
    calcular();
    $('done').hidden = true;
    $('form').hidden = false;
  });

  calcular();
})();
