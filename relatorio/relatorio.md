# Relatório Técnico — AcadCoin (ACAD)
**Prova Prática 2: Criação de um Novo Token ERC-20 na Blockchain Ethereum**

- **Disciplina:** Blockchain, Smart Contracts e Web3
- **Autor:** Rubens Soares dos Santos Pereira
- **Instituição / Curso:** Universidade Estadual do Piauí (UESPI) — Bacharelado em Ciência da Computação
- **Data:** Dezembro de 2026
- **Repositório GitHub:** https://github.com/rsdosspereira/3-avaliacao-blockchain
- **Contrato (Ethereum Sepolia):** `0x9B5A16E90ecf29774D454B945504999065f71207`
- **Hash do Deploy:** `0xca8bacfe1298908595737628ff7bb976cf10485c5fa824f66ef34dbfaf386e53`
- **Link Etherscan:** https://sepolia.etherscan.io/address/0x9B5A16E90ecf29774D454B945504999065f71207

---

## 1. Introdução

O **AcadCoin (`ACAD`)** é um token digital fungível desenvolvido no padrão **ERC-20** sobre a Ethereum Virtual Machine (EVM), projetado com propósito real para o ambiente universitário. Seu objetivo é incentivar e gamificar o engajamento estudantil por meio de um ativo digital transparente, auditável e programável.

No contexto acadêmico tradicional, iniciativas como participação em semanas acadêmicas, monitorias, grupos de pesquisa e devolução pontual na biblioteca dependem de controles manuais fragmentados. Com o AcadCoin, a instituição emite recompensas diretamente na blockchain, permitindo que os alunos acompanhem seu saldo em tempo real, transfiram tokens entre pares e resgatem benefícios institucionais por meio de queima (*burn*) verificável on-chain.

---

## 2. Tokenomics

### 2.1 Parâmetros Econômicos
- **Nome:** AcadCoin
- **Símbolo:** `ACAD`
- **Padrão:** ERC-20 (OpenZeppelin v5)
- **Casas Decimais:** `18`
- **Supply Inicial (`INITIAL_SUPPLY`):** `1.000.000 ACAD` (cunhados no deploy para a carteira tesouraria/administradora)
- **Teto Máximo (`MAX_SUPPLY`):** `10.000.000 ACAD` (limite rígido imutável no contrato para evitar inflação ilimitada)

### 2.2 Utilidade do Token
1. **Eventos e Palestras:** Alunos recebem `ACAD` como recompensa por participação verificada em simpósios, hackathons e oficinas.
2. **Biblioteca e Serviços:** Uso de tokens para abono de multas simbólicas ou acesso prioritário a reservas de salas de estudo.
3. **Monitorias e Extensão:** Bonificação para monitores voluntários e colaboradores de projetos de extensão.
4. **Resgate Deflacionário (Burn):** Ao trocar tokens por brindes, inscrições em eventos ou certificados especiais, os tokens são queimados (`burn`), reduzindo o `totalSupply` circulante.

### 2.3 Distribuição Planejada (Supply Inicial — 1.000.000 ACAD)

| Alocação | Percentual | Quantidade (ACAD) | Finalidade |
| :--- | :---: | :---: | :--- |
| Fundo de Recompensas Acadêmicas | 45% | 450.000 | Eventos, palestras, hackathons e monitorias |
| Programa Biblioteca & Campus | 25% | 250.000 | Incentivos de devolução pontual e laboratórios |
| Projetos de Pesquisa & Extensão | 20% | 200.000 | Bolsas simbólicas e premiações científicas |
| Reserva Institucional / Tesouraria | 10% | 100.000 | Operação, testes e parcerias universitárias |

---

## 3. Arquitetura da Solução

A aplicação segue a arquitetura Web3 em três camadas desacopladas:

1. **Camada de Interface (Frontend Web3):** Desenvolvida em **React 18 + Vite + Tailwind CSS + ethers.js v6**. Conecta-se à carteira **MetaMask** via provedor EIP-1193 (`window.ethereum`), valida automaticamente a rede **Ethereum Sepolia** (`Chain ID: 11155111`), exibe métricas em tempo real (saldo, supply circulante, teto máximo, status de pausa e blacklist) e disponibiliza formulários de Transferência, Burn e Painel Administrativo (Mint, Pause/Unpause, Blacklist).
2. **Camada de Regras de Negócio (Smart Contract):** Escrita em **Solidity 0.8.24** utilizando contratos auditados da **OpenZeppelin v5** (`ERC20`, `ERC20Burnable`, `ERC20Pausable`, `Ownable`). O contrato inclui:
   - `constructor` com validação de endereço do administrador e cunhagem do supply inicial;
   - `mapping(address => bool) public blacklisted` para controle explícito de endereços bloqueados;
   - Validações `require` em todas as funções críticas (`mint`, `setBlacklist` e hook `_update`);
   - Funções públicas obrigatórias (`balanceOf`, `transfer`, `totalSupply`) e extras (`mint`, `burn`, `pause`, `unpause`, `setBlacklist`, `isBlacklisted`).
3. **Camada de Consenso e Dados (Blockchain Ethereum Sepolia):** Armazena o estado imutável dos saldos, eventos (`Transfer`, `TokensMinted`, `BlacklistUpdated`) e histórico auditável no **Sepolia Etherscan**.

### Segurança e Boas Práticas Aplicadas
- Uso de Solidity `^0.8.24` com proteção nativa contra *integer overflow/underflow*.
- Herança de contratos padronizados **OpenZeppelin v5** + compilação com otimizador habilitado (`runs: 200`).
- Controle de acesso estrito (`onlyOwner`) nas funções administrativas e proteção contra auto-bloqueio do `owner` na blacklist.
- Gerenciamento seguro de segredos via `.env` excluído do versionamento Git (`.gitignore`).

---

## 4. Análise de Custos (Gas)

Os custos abaixo foram medidos diretamente na EVM usando **Hardhat Gas Reporter** com compilador `solc 0.8.24` e otimizador habilitado (`runs: 200`):

| Operação | Gas Mínimo | Gas Máximo | Gas Médio | Observação |
| :--- | :---: | :---: | :---: | :--- |
| **Deploy (`AcadCoin`)** | — | — | **1.082.629** | 3,6% do limite de bloco (30M gas) |
| **`transfer`** | 53.452 | 58.252 | **57.452** | Primeira transferência inicializa slot de storage |
| **`mint`** | — | — | **60.228** | Inclui validação de `MAX_SUPPLY` e blacklist |
| **`burn`** | — | — | **40.572** | Reduz saldo e `totalSupply` |
| **`setBlacklist`** | 26.163 | 48.075 | **40.771** | Escrita em `mapping` (48k ao ativar, 26k ao remover) |
| **`pause`** | — | — | **27.787** | Ativa flag booleana de pausa emergencial |
| **`unpause`** | — | — | **27.742** | Retoma operações normais |

*Nota:* Em uma taxa base estimada de `10 Gwei` na rede Ethereum, uma transferência de `ACAD` (`~57.452 gas`) custa aproximadamente `0,0005745 ETH` (na testnet Sepolia, o custo real é zero utilizando Sepolia ETH de faucet).

---

## 5. Testes e Evidências

### 5.1 Testes Automatizados (Hardhat + Chai)
Foram implementados **11 testes unitários** cobrindo todos os requisitos obrigatórios e funcionalidades extras — **11/11 aprovados (100%)**:

1. Configuração correta de nome (`AcadCoin`), símbolo (`ACAD`), 18 decimais, `INITIAL_SUPPLY`, `MAX_SUPPLY` e `owner`.
2. Transferência bem-sucedida entre contas com emissão do evento `Transfer` e atualização de saldos.
3. Rejeição de transferência com saldo insuficiente (`ERC20InsufficientBalance`).
4. Emissão (`mint`) pelo `owner` com atualização de saldo e `totalSupply`.
5. Bloqueio de `mint` por contas não autorizadas (`OwnableUnauthorizedAccount`).
6. Bloqueio de `mint` acima do teto `MAX_SUPPLY`.
7. Queima voluntária (`burn`) reduzindo corretamente saldo e `totalSupply`.
8. Bloqueio de transferências durante `pause` (`EnforcedPause`) e retomada após `unpause`.
9. Bloqueio de `pause` por contas não autorizadas.
10. Bloqueio de envio e recebimento para endereços inseridos na `blacklist`, com liberação após remoção.
11. Proteção impedindo que o `owner` bloqueie o próprio endereço na `blacklist`.

### 5.2 Evidências em Testnet (Inserir Prints Após Deploy)
- **Print 1:** Contrato verificado no Sepolia Etherscan (endereço e hash do deploy).
- **Print 2:** Dashboard Web3 conectado à MetaMask exibindo saldo de `ACAD` e métricas.
- **Print 3:** Confirmação de transferência na MetaMask e registro da transação no Etherscan.
- **Print 4:** Execução de funcionalidade extra (`burn` ou painel administrativo `mint`/`pause`/`blacklist`).
