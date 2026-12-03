# AcadCoin (ACAD) — Token ERC-20 Universitário na Ethereum

Projeto desenvolvido para a **Prova Prática 2** da disciplina **Blockchain, Smart Contracts e Web3**.

O **AcadCoin (`ACAD`)** é um token digital ERC-20 original voltado ao engajamento acadêmico universitário (participação em eventos, uso de biblioteca, monitorias, projetos de extensão e premiações institucionais), implantado na testnet **Ethereum Sepolia** com interface Web3 em **React + ethers.js**.

---

## Estrutura do Projeto

```text
.
├── contracts/                 # Projeto Hardhat (Solidity + OpenZeppelin + Testes + Deploy)
│   ├── contracts/
│   │   └── AcadCoin.sol       # Smart Contract ERC-20 (Mint, Burn, Pause, Blacklist)
│   ├── scripts/
│   │   └── deploy.js          # Script de deploy e verificação no Etherscan
│   ├── test/
│   │   └── AcadCoin.test.js   # Suíte de testes unitários e relatório de Gas
│   ├── hardhat.config.js
│   └── .env.example
├── frontend/                  # Dashboard Web3 (React + Vite + Tailwind + ethers.js v6)
│   ├── src/
│   │   ├── config/
│   │   │   ├── abi.js
│   │   │   └── deployment.json
│   │   └── App.jsx
│   └── package.json
├── relatorio/                 # Fonte do relatório técnico
├── relatorio.pdf              # Relatório técnico completo (PDF)
├── ROTEIRO_VIDEO.md           # Roteiro para o vídeo demonstrativo (até 5 min)
└── README.md
```

---

## Especificação do Token

| Parâmetro | Valor |
| :--- | :--- |
| **Nome** | AcadCoin |
| **Símbolo** | `ACAD` |
| **Padrão** | ERC-20 (OpenZeppelin v5) |
| **Decimais** | `18` |
| **Supply Inicial** | `1.000.000 ACAD` |
| **Teto Máximo (`MAX_SUPPLY`)** | `10.000.000 ACAD` |
| **Rede Testnet** | Ethereum Sepolia (`Chain ID: 11155111`) |

### Funcionalidades Implementadas
1. **ERC-20 Completo:** `name`, `symbol`, `decimals`, `totalSupply`, `balanceOf`, `transfer`, `approve`, `transferFrom`.
2. **Mint Controlado (`mint`):** Emissão restrita ao `owner` respeitando `MAX_SUPPLY` e verificação de blacklist.
3. **Burn (`burn`):** Queima voluntária de tokens por qualquer titular (ex.: resgate de benefícios), reduzindo `totalSupply`.
4. **Pausa Emergencial (`pause` / `unpause`):** Congelamento imediato de movimentações em caso de incidente.
5. **Blacklist (`setBlacklist` / `isBlacklisted`):** Mapeamento explícito (`mapping(address => bool)`) que bloqueia envio e recebimento de contas comprometidas ou abusivas.

---

## Dados do Deploy (Ethereum Sepolia)

- **Repositório GitHub:** https://github.com/rsdosspereira/3-avaliacao-blockchain
- **Endereço do Contrato:** `0x9B5A16E90ecf29774D454B945504999065f71207`
- **Hash do Deploy:** `0xca8bacfe1298908595737628ff7bb976cf10485c5fa824f66ef34dbfaf386e53`
- **Bloco:** `12263523`
- **Link Etherscan:** https://sepolia.etherscan.io/address/0x9B5A16E90ecf29774D454B945504999065f71207

---

## Como Executar Localmente

### 1. Compilar e Rodar Testes do Smart Contract
```bash
cd contracts
npm install
npm run test:gas
```

### 2. Fazer o Deploy na Ethereum Sepolia
1. Crie uma conta **exclusiva de teste** na MetaMask e obtenha Sepolia ETH grátis (ex.: [Google Cloud Web3 Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) ou [Alchemy Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)).
2. Copie o arquivo de exemplo e preencha suas credenciais de teste:
   ```bash
   cd contracts
   cp .env.example .env
   ```
3. Execute o deploy:
   ```bash
   npm run deploy:sepolia
   ```
   O script imprime o endereço do contrato, o hash e o link do Etherscan, além de atualizar automaticamente `frontend/src/config/deployment.json`.

### 3. Executar o Dashboard Web3
```bash
cd frontend
npm install
npm run dev
```
Acesse `http://localhost:5173`, conecte a MetaMask na rede **Ethereum Sepolia** e interaja com o token.
