import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  ExternalLink,
  Flame,
  GraduationCap,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  ACADCOIN_ABI,
  SEPOLIA_CHAIN_ID,
  SEPOLIA_CHAIN_ID_HEX,
} from "./config/abi";
import deployment from "./config/deployment.json";

const formatToken = (value, decimals = 18) => {
  if (value === null || value === undefined) return "0";
  const num = Number(ethers.formatUnits(value, decimals));
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 4,
  }).format(num);
};

const shortenAddress = (addr) => {
  if (!addr) return "";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
};

const parseEthersError = (err) => {
  if (!err) return "Erro desconhecido.";
  if (err.code === "ACTION_REJECTED" || err.code === 4001) {
    return "Transação cancelada pelo usuário no MetaMask.";
  }
  if (err.reason) return err.reason;
  if (err.shortMessage) return err.shortMessage;
  return err.message || "Falha ao executar operação na blockchain.";
};

export default function App() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [contractAddress, setContractAddress] = useState(
    deployment.contractAddress || ""
  );
  const [addressInput, setAddressInput] = useState(
    deployment.contractAddress || ""
  );

  // Token state
  const [tokenInfo, setTokenInfo] = useState({
    name: "AcadCoin",
    symbol: "ACAD",
    decimals: 18,
    totalSupply: 0n,
    maxSupply: 10000000n * 10n ** 18n,
    balance: 0n,
    owner: "",
    paused: false,
    isBlacklisted: false,
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [txPending, setTxPending] = useState("");
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error' | 'info', message, txHash }
  const [history, setHistory] = useState([]);

  // Forms
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [burnAmount, setBurnAmount] = useState("");
  const [mintTo, setMintTo] = useState("");
  const [mintAmount, setMintAmount] = useState("");
  const [blacklistAddr, setBlacklistAddr] = useState("");
  const [blacklistCheckResult, setBlacklistCheckResult] = useState(null);

  const hasMetaMask = typeof window !== "undefined" && Boolean(window.ethereum);
  const isSepolia = chainId === SEPOLIA_CHAIN_ID;
  const isOwner = useMemo(
    () =>
      Boolean(account && tokenInfo.owner) &&
      account.toLowerCase() === tokenInfo.owner.toLowerCase(),
    [account, tokenInfo.owner]
  );
  const hasValidContract = ethers.isAddress(contractAddress);

  const supplyPercent = useMemo(() => {
    if (!tokenInfo.maxSupply || tokenInfo.maxSupply === 0n) return 0;
    return Number((tokenInfo.totalSupply * 10000n) / tokenInfo.maxSupply) / 100;
  }, [tokenInfo.totalSupply, tokenInfo.maxSupply]);

  const getContract = useCallback(
    async (withSigner = false) => {
      if (!hasMetaMask) throw new Error("MetaMask não encontrado no navegador.");
      if (!ethers.isAddress(contractAddress)) {
        throw new Error("Endereço do contrato inválido ou ainda não configurado.");
      }
      const provider = new ethers.BrowserProvider(window.ethereum);
      if (withSigner) {
        const signer = await provider.getSigner();
        return new ethers.Contract(contractAddress, ACADCOIN_ABI, signer);
      }
      return new ethers.Contract(contractAddress, ACADCOIN_ABI, provider);
    },
    [contractAddress, hasMetaMask]
  );

  const loadTokenData = useCallback(
    async (currentAccount = account) => {
      if (!hasMetaMask || !ethers.isAddress(contractAddress) || !currentAccount) {
        return;
      }
      setLoading(true);
      try {
        const contract = await getContract(false);
        const [
          name,
          symbol,
          decimals,
          totalSupply,
          maxSupply,
          balance,
          owner,
          paused,
          isBlk,
        ] = await Promise.all([
          contract.name(),
          contract.symbol(),
          contract.decimals(),
          contract.totalSupply(),
          contract.MAX_SUPPLY(),
          contract.balanceOf(currentAccount),
          contract.owner(),
          contract.paused(),
          contract.isBlacklisted(currentAccount),
        ]);

        setTokenInfo({
          name,
          symbol,
          decimals: Number(decimals),
          totalSupply,
          maxSupply,
          balance,
          owner,
          paused,
          isBlacklisted: isBlk,
        });
      } catch (err) {
        setFeedback({
          type: "error",
          message:
            "Não foi possível ler o contrato nesta rede. Verifique se você está na Ethereum Sepolia e se o endereço do contrato está correto.",
        });
      } finally {
        setLoading(false);
      }
    },
    [account, contractAddress, getContract, hasMetaMask]
  );

  const connectWallet = async () => {
    if (!hasMetaMask) {
      setFeedback({
        type: "error",
        message: "MetaMask não detectado. Instale a extensão MetaMask para continuar.",
      });
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setFeedback({
        type: "info",
        message: `Carteira ${shortenAddress(accounts[0])} conectada com sucesso.`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: parseEthersError(err) });
    }
  };

  const switchToSepolia = async () => {
    if (!hasMetaMask) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: SEPOLIA_CHAIN_ID_HEX,
              chainName: "Ethereum Sepolia",
              nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://ethereum-sepolia-rpc.publicnode.com"],
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            },
          ],
        });
      } else {
        setFeedback({ type: "error", message: parseEthersError(err) });
      }
    }
  };

  const addTokenToMetaMask = async () => {
    if (!hasMetaMask || !hasValidContract) return;
    try {
      await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: contractAddress,
            symbol: tokenInfo.symbol,
            decimals: tokenInfo.decimals,
          },
        },
      });
    } catch (err) {
      setFeedback({ type: "error", message: parseEthersError(err) });
    }
  };

  useEffect(() => {
    if (!hasMetaMask) return;

    const init = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_accounts", []);
        const network = await provider.getNetwork();
        setChainId(Number(network.chainId));
        if (accounts.length > 0) setAccount(accounts[0]);
      } catch {
        // Ignora erro inicial silenciosamente
      }
    };
    init();

    const handleAccountsChanged = (accounts) => {
      setAccount(accounts[0] || "");
    };
    const handleChainChanged = (hexId) => {
      setChainId(parseInt(hexId, 16));
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [hasMetaMask]);

  useEffect(() => {
    if (account && hasValidContract && isSepolia) {
      loadTokenData(account);
    }
  }, [account, contractAddress, isSepolia, hasValidContract, loadTokenData]);

  const executeTx = async (label, actionFn) => {
    setFeedback(null);
    setTxPending(label);
    try {
      const tx = await actionFn();
      setFeedback({
        type: "info",
        message: `${label}: transação enviada, aguardando confirmação na blockchain...`,
        txHash: tx.hash,
      });
      const receipt = await tx.wait();
      setHistory((prev) => [
        {
          id: tx.hash,
          label,
          hash: tx.hash,
          gasUsed: receipt.gasUsed.toString(),
          time: new Date().toLocaleTimeString("pt-BR"),
        },
        ...prev.slice(0, 9),
      ]);
      setFeedback({
        type: "success",
        message: `${label} confirmada com sucesso! (Gas: ${receipt.gasUsed.toString()})`,
        txHash: tx.hash,
      });
      await loadTokenData(account);
    } catch (err) {
      setFeedback({ type: "error", message: parseEthersError(err) });
    } finally {
      setTxPending("");
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!ethers.isAddress(transferTo)) {
      return setFeedback({ type: "error", message: "Endereço de destino inválido." });
    }
    if (!transferAmount || Number(transferAmount) <= 0) {
      return setFeedback({ type: "error", message: "Informe uma quantidade válida." });
    }
    await executeTx(`Transferência de ${transferAmount} ${tokenInfo.symbol}`, async () => {
      const contract = await getContract(true);
      const parsed = ethers.parseUnits(transferAmount, tokenInfo.decimals);
      return contract.transfer(transferTo, parsed);
    });
    setTransferAmount("");
  };

  const handleBurn = async (e) => {
    e.preventDefault();
    if (!burnAmount || Number(burnAmount) <= 0) {
      return setFeedback({ type: "error", message: "Informe a quantidade para queimar." });
    }
    await executeTx(`Queima (Burn) de ${burnAmount} ${tokenInfo.symbol}`, async () => {
      const contract = await getContract(true);
      const parsed = ethers.parseUnits(burnAmount, tokenInfo.decimals);
      return contract.burn(parsed);
    });
    setBurnAmount("");
  };

  const handleMint = async (e) => {
    e.preventDefault();
    if (!ethers.isAddress(mintTo)) {
      return setFeedback({ type: "error", message: "Endereço de destino para Mint inválido." });
    }
    if (!mintAmount || Number(mintAmount) <= 0) {
      return setFeedback({ type: "error", message: "Informe a quantidade para cunhar." });
    }
    await executeTx(`Emissão (Mint) de ${mintAmount} ${tokenInfo.symbol}`, async () => {
      const contract = await getContract(true);
      const parsed = ethers.parseUnits(mintAmount, tokenInfo.decimals);
      return contract.mint(mintTo, parsed);
    });
    setMintAmount("");
  };

  const handleTogglePause = async () => {
    const label = tokenInfo.paused ? "Despausar contrato" : "Pausar contrato";
    await executeTx(label, async () => {
      const contract = await getContract(true);
      return tokenInfo.paused ? contract.unpause() : contract.pause();
    });
  };

  const handleBlacklist = async (status) => {
    if (!ethers.isAddress(blacklistAddr)) {
      return setFeedback({ type: "error", message: "Informe um endereço Ethereum válido." });
    }
    const label = status ? "Adicionar à Blacklist" : "Remover da Blacklist";
    await executeTx(label, async () => {
      const contract = await getContract(true);
      return contract.setBlacklist(blacklistAddr, status);
    });
    setBlacklistCheckResult(status);
  };

  const handleCheckBlacklist = async () => {
    if (!ethers.isAddress(blacklistAddr)) {
      return setFeedback({ type: "error", message: "Informe um endereço Ethereum válido." });
    }
    try {
      const contract = await getContract(false);
      const result = await contract.isBlacklisted(blacklistAddr);
      setBlacklistCheckResult(result);
    } catch (err) {
      setFeedback({ type: "error", message: parseEthersError(err) });
    }
  };

  const handleApplyContractAddress = (e) => {
    e.preventDefault();
    if (!ethers.isAddress(addressInput.trim())) {
      return setFeedback({
        type: "error",
        message: "Endereço de contrato inválido. Use um endereço 0x... de 42 caracteres.",
      });
    }
    setContractAddress(addressInput.trim());
    setFeedback({ type: "info", message: "Endereço do contrato atualizado." });
  };

  const fillPercent = (pct) => {
    if (!tokenInfo.balance) return;
    const raw = (tokenInfo.balance * BigInt(pct)) / 100n;
    setTransferAmount(ethers.formatUnits(raw, tokenInfo.decimals));
  };

  return (
    <div className="min-h-screen text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 shadow-lg shadow-indigo-500/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  {tokenInfo.name}
                </h1>
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
                  {tokenInfo.symbol}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Token Universitário ERC-20 • Ethereum Sepolia
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {account && !isSepolia && (
              <button
                onClick={switchToSepolia}
                className="flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/40 transition hover:bg-amber-500/25"
              >
                <AlertTriangle className="h-4 w-4" />
                Trocar para Sepolia
              </button>
            )}

            {account && isSepolia && hasValidContract && (
              <button
                onClick={addTokenToMetaMask}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-white"
              >
                <PlusCircle className="h-4 w-4 text-indigo-400" />
                Importar no MetaMask
              </button>
            )}

            {account ? (
              <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSepolia ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span className="font-mono text-xs font-medium text-slate-200">
                  {shortenAddress(account)}
                </span>
                {isOwner && (
                  <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                    Owner
                  </span>
                )}
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
              >
                <Wallet className="h-4 w-4" />
                Conectar MetaMask
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {/* Banner quando contrato ainda não foi configurado */}
        {!hasValidContract && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                  <AlertTriangle className="h-4 w-4" />
                  Endereço do contrato ainda não configurado
                </h2>
                <p className="text-xs text-amber-200/80">
                  Ao rodar <code className="rounded bg-slate-900 px-1.5 py-0.5">npm run deploy:sepolia</code> em <code className="rounded bg-slate-900 px-1.5 py-0.5">contracts/</code>, este arquivo é atualizado automaticamente. Você também pode colar um endereço manualmente abaixo:
                </p>
              </div>
              <form
                onSubmit={handleApplyContractAddress}
                className="flex w-full gap-2 md:w-auto"
              >
                <input
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="0x..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 focus:border-indigo-500 focus:outline-none md:w-80"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
                >
                  Carregar
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                : feedback.type === "error"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
                : "border-indigo-500/30 bg-indigo-500/10 text-indigo-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : feedback.type === "error" ? (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              ) : (
                <Activity className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            {feedback.txHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${feedback.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs underline underline-offset-4 hover:text-white"
              >
                Ver no Etherscan <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}

        {/* KPI Dashboard Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Seu Saldo
              </span>
              <Coins className="h-4 w-4 text-indigo-400" />
            </div>
            <p className="mt-3 text-2xl font-bold text-white">
              {formatToken(tokenInfo.balance, tokenInfo.decimals)}{" "}
              <span className="text-sm font-semibold text-indigo-400">
                {tokenInfo.symbol}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {account ? "Atualizado on-chain" : "Conecte sua carteira"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Supply em Circulação
              </span>
              <Sparkles className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 text-2xl font-bold text-white">
              {formatToken(tokenInfo.totalSupply, tokenInfo.decimals)}
            </p>
            <div className="mt-2 space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(supplyPercent, 100)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {supplyPercent.toFixed(2)}% do teto de{" "}
                {formatToken(tokenInfo.maxSupply, tokenInfo.decimals)} {tokenInfo.symbol}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Status do Contrato
              </span>
              {tokenInfo.paused ? (
                <PauseCircle className="h-4 w-4 text-amber-400" />
              ) : (
                <PlayCircle className="h-4 w-4 text-emerald-400" />
              )}
            </div>
            <p className="mt-3 flex items-center gap-2 text-2xl font-bold">
              <span
                className={
                  tokenInfo.paused ? "text-amber-400" : "text-emerald-400"
                }
              >
                {tokenInfo.paused ? "Pausado" : "Ativo"}
              </span>
            </p>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
              <span>ERC20Pausable</span>
              {hasValidContract && (
                <a
                  href={`https://sepolia.etherscan.io/address/${contractAddress}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300"
                >
                  Contrato <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Status da Carteira
              </span>
              {tokenInfo.isBlacklisted ? (
                <ShieldAlert className="h-4 w-4 text-rose-400" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              )}
            </div>
            <p className="mt-3 text-2xl font-bold">
              <span
                className={
                  tokenInfo.isBlacklisted ? "text-rose-400" : "text-emerald-400"
                }
              >
                {tokenInfo.isBlacklisted ? "Bloqueada" : "Liberada"}
              </span>
            </p>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
              <span>{isOwner ? "Perfil: Administrador" : "Perfil: Estudante"}</span>
              <button
                onClick={() => loadTokenData(account)}
                disabled={loading || !account || !hasValidContract}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <RefreshCw
                  className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                />
                Atualizar
              </button>
            </div>
          </div>
        </section>

        {/* Main Actions Grid: Transfer & Burn */}
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Transfer Card */}
          <form
            onSubmit={handleTransfer}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-2"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                  <Send className="h-4 w-4 text-indigo-400" />
                  Transferir {tokenInfo.symbol}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Envie tokens AcadCoin diretamente para outro endereço Ethereum na Sepolia.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Endereço de Destino
                </label>
                <input
                  type="text"
                  value={transferTo}
                  onChange={(e) => setTransferTo(e.target.value)}
                  placeholder="0x0000000000000000000000000000000000000000"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">
                    Quantidade ({tokenInfo.symbol})
                  </label>
                  <div className="flex gap-1.5">
                    {[25, 50, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => fillPercent(pct)}
                        className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300 transition hover:bg-indigo-600 hover:text-white"
                      >
                        {pct === 100 ? "MAX" : `${pct}%`}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="Ex.: 100"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!account || !isSepolia || !hasValidContract || Boolean(txPending)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {txPending ? "Processando transação..." : `Enviar ${tokenInfo.symbol}`}
              </button>
            </div>
          </form>

          {/* Burn Card */}
          <form
            onSubmit={handleBurn}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
          >
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Flame className="h-4 w-4 text-orange-400" />
                Queimar Tokens (Burn)
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Resgate benefícios institucionais removendo permanentemente seus tokens de circulação.
              </p>

              <div className="mt-5">
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Quantidade para Queimar
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={burnAmount}
                  onChange={(e) => setBurnAmount(e.target.value)}
                  placeholder="Ex.: 50"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!account || !isSepolia || !hasValidContract || Boolean(txPending)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600/90 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Flame className="h-4 w-4" />
              Queimar {tokenInfo.symbol}
            </button>
          </form>
        </section>

        {/* Admin Panel (Mint, Pause, Blacklist) */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Painel Administrativo (Owner)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Funcionalidades extras do contrato: Emissão controlada (Mint), Pausa emergencial e Blacklist.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isOwner
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {isOwner
                ? "Acesso Administrador Liberado"
                : `Restrito ao Owner (${shortenAddress(tokenInfo.owner) || "—"})`}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Mint */}
            <form
              onSubmit={handleMint}
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <h3 className="text-sm font-semibold text-indigo-300">
                1. Cunhar Tokens (Mint)
              </h3>
              <input
                type="text"
                value={mintTo}
                onChange={(e) => setMintTo(e.target.value)}
                placeholder="Endereço destinatário (0x...)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="number"
                step="any"
                min="0"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                placeholder="Quantidade (ACAD)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!isOwner || !isSepolia || Boolean(txPending)}
                className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Emitir (Mint)
              </button>
            </form>

            {/* Pause / Unpause */}
            <div className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div>
                <h3 className="text-sm font-semibold text-amber-300">
                  2. Pausa Emergencial
                </h3>
                <p className="mt-1.5 text-xs text-slate-400">
                  Congela imediatamente todas as transferências, emissões e queimas em caso de incidente de segurança.
                </p>
              </div>
              <button
                type="button"
                onClick={handleTogglePause}
                disabled={!isOwner || !isSepolia || Boolean(txPending)}
                className={`w-full rounded-lg px-3 py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  tokenInfo.paused
                    ? "bg-emerald-600 hover:bg-emerald-500"
                    : "bg-amber-600 hover:bg-amber-500"
                }`}
              >
                {tokenInfo.paused ? "Despausar Contrato" : "Pausar Contrato"}
              </button>
            </div>

            {/* Blacklist */}
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="text-sm font-semibold text-rose-300">
                3. Controle de Blacklist
              </h3>
              <input
                type="text"
                value={blacklistAddr}
                onChange={(e) => {
                  setBlacklistAddr(e.target.value);
                  setBlacklistCheckResult(null);
                }}
                placeholder="Endereço alvo (0x...)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-rose-500 focus:outline-none"
              />
              {blacklistCheckResult !== null && (
                <p className="text-xs text-slate-300">
                  Status:{" "}
                  <strong
                    className={
                      blacklistCheckResult ? "text-rose-400" : "text-emerald-400"
                    }
                  >
                    {blacklistCheckResult ? "Bloqueado" : "Liberado"}
                  </strong>
                </p>
              )}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={handleCheckBlacklist}
                  disabled={!hasValidContract || !isSepolia}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-[11px] font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                >
                  Consultar
                </button>
                <button
                  type="button"
                  onClick={() => handleBlacklist(true)}
                  disabled={!isOwner || !isSepolia || Boolean(txPending)}
                  className="rounded-lg bg-rose-600 px-2 py-2 text-[11px] font-semibold text-white hover:bg-rose-500 disabled:opacity-40"
                >
                  Bloquear
                </button>
                <button
                  type="button"
                  onClick={() => handleBlacklist(false)}
                  disabled={!isOwner || !isSepolia || Boolean(txPending)}
                  className="rounded-lg bg-slate-700 px-2 py-2 text-[11px] font-semibold text-white hover:bg-slate-600 disabled:opacity-40"
                >
                  Liberar
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Session Transaction History */}
        {history.length > 0 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
              <Activity className="h-4 w-4 text-indigo-400" />
              Histórico de Transações da Sessão
            </h2>
            <div className="divide-y divide-slate-800">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-medium text-slate-200">
                      {item.label}
                    </span>
                    <span className="ml-2 text-slate-500">
                      ({item.time} • Gas: {item.gasUsed})
                    </span>
                  </div>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${item.hash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-indigo-400 hover:text-indigo-300"
                  >
                    {shortenAddress(item.hash)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
