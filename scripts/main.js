document.addEventListener('DOMContentLoaded', function() {
    // Sistema de abas
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active de todas as abas
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Adiciona active na aba clicada
            this.classList.add('active');
            const tabId = this.getAttribute('data-tab');
            document.getElementById(`tab-${tabId}`).classList.add('active');
        });
    });
    
    // Sistema de seleção de unidade INDEPENDENTE para cada campo
    let unidadeUtilizada = 'g';
    let fatorConversaoUtilizada = 1;
    
    let unidadeComprada = 'g';
    let fatorConversaoComprada = 1;
    
    // Configuração para quantidade utilizada
    const opcoesUnidadeUtilizada = document.querySelectorAll('#unidade-utilizada .unidade-option');
    opcoesUnidadeUtilizada.forEach(opcao => {
        opcao.addEventListener('click', function() {
            // Remove active de todas as opções
            opcoesUnidadeUtilizada.forEach(o => o.classList.remove('active'));
            
            // Adiciona active na opção clicada
            this.classList.add('active');
            
            // Atualiza a unidade atual
            unidadeUtilizada = this.getAttribute('data-unit');
            fatorConversaoUtilizada = parseFloat(this.getAttribute('data-factor'));
            
            // Atualiza o display de unidade
            document.getElementById('unit-display').textContent = unidadeUtilizada;
        });
    });
    
    // Configuração para quantidade comprada
    const opcoesUnidadeComprada = document.querySelectorAll('#unidade-comprada .unidade-option');
    opcoesUnidadeComprada.forEach(opcao => {
        opcao.addEventListener('click', function() {
            // Remove active de todas as opções
            opcoesUnidadeComprada.forEach(o => o.classList.remove('active'));
            
            // Adiciona active na opção clicada
            this.classList.add('active');
            
            // Atualiza a unidade atual
            unidadeComprada = this.getAttribute('data-unit');
            fatorConversaoComprada = parseFloat(this.getAttribute('data-factor'));
            
            // Atualiza o display de unidade
            document.getElementById('unit-display-total').textContent = unidadeComprada;
        });
    });
    
    // Gerenciamento de insumos
    const insumos = [];
    let custoTotalInsumos = 0;
    
    document.getElementById('add-insumo').addEventListener('click', function() {
        const nome = document.getElementById('insumo-nome').value;
        const quantidade = parseFloat(document.getElementById('insumo-quantidade').value) || 0;
        const precoTotal = parseFloat(document.getElementById('insumo-preco-total').value) || 0;
        const quantidadeTotal = parseFloat(document.getElementById('insumo-quantidade-total').value) || 0;
        
        if (nome && quantidade > 0 && precoTotal > 0 && quantidadeTotal > 0) {
            // Para unidades, não precisamos converter, usamos o valor diretamente
            // Para gramas e kg, convertemos para gramas para cálculo uniforme
            let quantidadeBase, quantidadeTotalBase;
            
            if (unidadeUtilizada === 'un') {
                quantidadeBase = quantidade; // Para unidades, usamos o valor diretamente
            } else {
                quantidadeBase = quantidade * fatorConversaoUtilizada; // Converte para gramas
            }
            
            if (unidadeComprada === 'un') {
                quantidadeTotalBase = quantidadeTotal; // Para unidades, usamos o valor diretamente
            } else {
                quantidadeTotalBase = quantidadeTotal * fatorConversaoComprada; // Converte para gramas
            }
            
            const precoUnitario = precoTotal / quantidadeTotalBase;
            const custo = quantidadeBase * precoUnitario;
            
            const insumo = { 
                id: Date.now(),
                nome, 
                quantidade: quantidadeBase, // Armazena na unidade base
                quantidadeDisplay: quantidade, // Mantém o valor original para display
                unidadeUtilizada: unidadeUtilizada, // Mantém a unidade original
                precoTotal, 
                quantidadeTotal: quantidadeTotalBase, // Armazena na unidade base
                quantidadeTotalDisplay: quantidadeTotal, // Mantém o valor original para display
                unidadeComprada: unidadeComprada, // Mantém a unidade original
                precoUnitario, 
                custo 
            };
            
            insumos.push(insumo);
            custoTotalInsumos += custo;
            
            atualizarListaInsumos();
            document.getElementById('cmv').value = custoTotalInsumos.toFixed(2);
            
            // Calcular automaticamente
            calcularPrecificacao();
            
            // Limpar campos
            document.getElementById('insumo-nome').value = '';
            document.getElementById('insumo-quantidade').value = '';
            document.getElementById('insumo-preco-total').value = '';
            document.getElementById('insumo-quantidade-total').value = '';
            
            showNotification('Insumo adicionado com sucesso!');
        } else {
            showNotification('Por favor, preencha todos os campos do insumo!', 'error');
        }
    });
    
    function atualizarListaInsumos() {
        const lista = document.getElementById('lista-insumos');
        lista.innerHTML = '';
        
        if (insumos.length === 0) {
            lista.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Nenhum insumo adicionado</p>';
            return;
        }
        
        insumos.forEach((insumo, index) => {
            const item = document.createElement('div');
            item.className = 'insumo-item';
            item.innerHTML = `
                <div>
                    <strong>${insumo.nome}</strong><br>
                    <small>Utilizado: ${insumo.quantidadeDisplay} ${insumo.unidadeUtilizada} | Comprado: ${insumo.quantidadeTotalDisplay} ${insumo.unidadeComprada} | Custo: R$ ${insumo.custo.toFixed(2)}</small>
                </div>
                <div>
                    <button class="btn btn-small btn-danger" onclick="removerInsumo(${index})">×</button>
                </div>
            `;
            lista.appendChild(item);
        });
        
        // Atualizar resumo de custos
        document.getElementById('custo-total-insumos').textContent = formatCurrency(custoTotalInsumos);
        
        // Calcular custo unitário do último insumo adicionado
        if (insumos.length > 0) {
            const ultimoInsumo = insumos[insumos.length - 1];
            document.getElementById('custo-insumo-unitario').textContent = formatCurrency(ultimoInsumo.custo);
        }
    }
    
    window.removerInsumo = function(index) {
        custoTotalInsumos -= insumos[index].custo;
        insumos.splice(index, 1);
        atualizarListaInsumos();
        document.getElementById('cmv').value = custoTotalInsumos.toFixed(2);
        calcularPrecificacao();
        showNotification('Insumo removido com sucesso!');
    };
    
    // Função para mostrar notificações
    function showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        
        if (type === 'error') {
            notification.classList.add('error');
        } else {
            notification.classList.remove('error');
        }
        
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Cálculo principal - em tempo real
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', calcularPrecificacao);
    });
    
    function calcularPrecificacao() {
        const cmv = parseFloat(document.getElementById('cmv').value) || 0;
        const despesasVariaveisPercent = parseFloat(document.getElementById('despesas-variaveis').value) || 0;
        const despesasFixas = parseFloat(document.getElementById('despesas-fixas').value) || 0;
        const vendasMensais = parseInt(document.getElementById('vendas-mensais').value) || 1;
        const lucroDesejadoPercent = parseFloat(document.getElementById('lucro-desejado').value) || 0;
        
        const despesasVariaveisDecimal = despesasVariaveisPercent / 100;
        const lucroDesejadoDecimal = lucroDesejadoPercent / 100;
        
        // Cálculo do preço de venda
        const custoFixoPorUnidade = despesasFixas / vendasMensais;
        const percentualTotal = despesasVariaveisDecimal + lucroDesejadoDecimal;
        const markupDivisor = 1 - percentualTotal;
        
        // Cálculo preciso sem arredondamentos intermediários
        const precoVenda = markupDivisor > 0 ? (cmv + custoFixoPorUnidade) / markupDivisor : 0;
        
        // Atualizar resultados
        document.getElementById('preco-venda').textContent = formatCurrency(precoVenda);
        document.getElementById('markup-divisor').textContent = markupDivisor.toFixed(4);
        
        // Análise detalhada
        const despesasVariaveisValor = precoVenda * despesasVariaveisDecimal;
        const margemContribuicao = precoVenda - cmv - despesasVariaveisValor;
        const lucroUnitario = precoVenda - cmv - despesasVariaveisValor - custoFixoPorUnidade;
        
        document.getElementById('lucro-unitario').textContent = formatCurrency(lucroUnitario);
        
        // Ponto de equilíbrio e lucro
        const pontoEquilibrio = margemContribuicao > 0 ? Math.ceil(despesasFixas / margemContribuicao) : 0;
        const lucroMensal = lucroUnitario * vendasMensais;
        const rentabilidade = precoVenda > 0 ? (lucroUnitario / precoVenda) * 100 : 0;
        
        document.getElementById('ponto-equilibrio').textContent = pontoEquilibrio;
        document.getElementById('lucro-mensal').textContent = formatCurrency(Math.max(0, lucroMensal));
        document.getElementById('rentabilidade').textContent = rentabilidade.toFixed(2) + '%';
    }
    
    function formatCurrency(value) {
        return 'R$ ' + value.toFixed(2).replace('.', ',');
    }
    
    // Inicialização
    calcularPrecificacao();
});