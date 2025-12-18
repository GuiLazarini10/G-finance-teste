// Mock de integração com ASAAS (somente log no backend)
// - Em produção, substituir por chamada real à API ASAAS e salvar o retorno (boleto/PIX)
// - Mantém a assinatura async para não quebrar o fluxo
export async function gerarBoletoAsaasMock(vendaId: number, valor: number) {
  const msg = `[ASAAS MOCK] Gerando boleto/PIX para venda #${vendaId} | valor R$ ${valor.toFixed(2)}`
  console.log(msg)
  // Retorna um código PIX fake apenas para rastreio em logs e futuros testes
  return `ASAAS-PIX-${vendaId}-${valor.toFixed(2)}`
}
