/**
 * Converte um array de objetos em CSV e dispara o download no navegador.
 * Trata caracteres especiais, aspas e quebras de linha.
 */
function celula(valor) {
  if (valor == null) return '""'
  if (typeof valor === 'object') valor = JSON.stringify(valor)
  if (typeof valor === 'string' && (/^[\t\n\r]/.test(valor) || /^[=+\-@＝＋－＠]/.test(valor.trimStart()))) {
    valor = "'" + valor
  }
  return '"' + String(valor).replace(/"/g, '""') + '"'
}

export function exportarCSV(dados, nomeArquivo = 'dados.csv') {
  if (!dados || !dados.length) {
    alert('Nenhum dado disponível para exportação.')
    return
  }

  const cabecalhos = Object.keys(dados[0])
  const linhas = [
    cabecalhos.map(celula).join(';'),
    ...dados.map(linha => cabecalhos.map(campo => celula(linha[campo])).join(';')),
  ]

  const blob = new Blob(['\uFEFF' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', nomeArquivo.endsWith('.csv') ? nomeArquivo : `${nomeArquivo}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

