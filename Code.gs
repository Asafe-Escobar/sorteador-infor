// Cole este código em Extensões > Apps Script, dentro da sua planilha do Google Sheets.
// Depois publique como Web App (veja README.md).

var NUMERO_MIN = 1;
var NUMERO_MAX = 1000;
var NOME_ABA = 'Cadastros';
var SPREADSHEET_ID = '1RApdEGMZTYonMc1rax2uczn00k67bXymt1Q7K003nJs';

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var nome = (data.nome || '').trim();
    var email = (data.email || '').trim().toLowerCase();
    var telefone = (data.telefone || '').trim();
    var municipio = (data.municipio || '').trim();
    var cargo = (data.cargo || '').trim();

    if (!nome || !email || !telefone || !municipio || !cargo) {
      return responder({ ok: false, erro: 'Preencha nome, email, número de contato, município e cargo.' });
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
      var sheet = getAba();
      var linhas = sheet.getDataRange().getValues();

      for (var i = 1; i < linhas.length; i++) {
        if (String(linhas[i][2]).toLowerCase() === email) {
          return responder({
            ok: false,
            erro: 'Este email já está cadastrado. Seu número da sorte é ' + linhas[i][4] + '.'
          });
        }
      }

      var usados = {};
      for (var i = 1; i < linhas.length; i++) {
        usados[linhas[i][4]] = true;
      }

      var faixa = NUMERO_MAX - NUMERO_MIN + 1;
      if (linhas.length - 1 >= faixa) {
        return responder({ ok: false, erro: 'Não há mais números disponíveis na faixa configurada.' });
      }

      var numero, tentativas = 0;
      do {
        numero = Math.floor(Math.random() * faixa) + NUMERO_MIN;
        tentativas++;
      } while (usados[numero] && tentativas < 5000);

      sheet.appendRow([new Date(), nome, email, telefone, numero, municipio, cargo]);
      return responder({ ok: true, numero: numero });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return responder({ ok: false, erro: 'Erro no servidor: ' + err.message });
  }
}

function doGet(e) {
  if (e.parameter && e.parameter.acao === 'listar') {
    return listarParticipantes();
  }
  return responder({ ok: true, mensagem: 'Web App do sorteio está no ar.' });
}

// Retorna nome + número de todos os cadastrados (sem email/telefone), para a tela de sorteio.
function listarParticipantes() {
  var sheet = getAba();
  var linhas = sheet.getDataRange().getValues();
  var participantes = [];
  for (var i = 1; i < linhas.length; i++) {
    participantes.push({ nome: linhas[i][1], numero: linhas[i][4] });
  }
  return responder({ ok: true, participantes: participantes });
}

// Cria o menu "Sorteio" quando a planilha é aberta.
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Sorteio')
    .addItem('Sortear vencedor', 'sortearVencedor')
    .addToUi();
}

// Sorteia uma linha ao acaso entre os cadastrados e mostra o resultado.
function sortearVencedor() {
  var ui = SpreadsheetApp.getUi();
  var sheet = getAba();
  var linhas = sheet.getDataRange().getValues();

  if (linhas.length <= 1) {
    ui.alert('Ainda não há nenhum cadastro para sortear.');
    return;
  }

  var indiceSorteado = Math.floor(Math.random() * (linhas.length - 1)) + 1;
  var vencedor = linhas[indiceSorteado];

  ui.alert(
    '🎉 Vencedor do sorteio',
    'Nome: ' + vencedor[1] + '\n' +
    'Email: ' + vencedor[2] + '\n' +
    'Telefone: ' + vencedor[3] + '\n' +
    'Número da sorte: ' + vencedor[4] + '\n' +
    'Município: ' + vencedor[5] + '\n' +
    'Cargo: ' + vencedor[6],
    ui.ButtonSet.OK
  );
}

function getAba() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(NOME_ABA);
  if (!sheet) {
    sheet = ss.insertSheet(NOME_ABA);
    sheet.appendRow(['Data/Hora', 'Nome', 'Email', 'Telefone', 'Número da Sorte', 'Município', 'Cargo']);
  }
  return sheet;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
