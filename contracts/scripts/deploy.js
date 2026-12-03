const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const networkName = hre.network.name;

  console.log("=========================================================");
  console.log(`Iniciando deploy do AcadCoin (ACAD) na rede: ${networkName}`);
  console.log(`Conta deployer: ${deployer.address}`);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Saldo disponivel: ${hre.ethers.formatEther(balance)} ETH`);
  console.log("=========================================================");

  const AcadCoin = await hre.ethers.getContractFactory("AcadCoin");
  const token = await AcadCoin.deploy(deployer.address);
  const deployTx = token.deploymentTransaction();

  console.log(`Hash da transacao de deploy: ${deployTx.hash}`);
  console.log("Aguardando confirmacao na blockchain...");

  await token.waitForDeployment();
  const contractAddress = await token.getAddress();
  const receipt = await deployTx.wait(1);

  console.log("=========================================================");
  console.log("DEPLOY CONCLUIDO COM SUCESSO!");
  console.log(`Endereco do Contrato : ${contractAddress}`);
  console.log(`Hash do Deploy       : ${deployTx.hash}`);
  console.log(`Bloco                : ${receipt.blockNumber}`);
  console.log(`Gas Utilizado        : ${receipt.gasUsed.toString()}`);

  let explorerUrl = "";
  if (networkName === "sepolia") {
    explorerUrl = `https://sepolia.etherscan.io/address/${contractAddress}`;
    console.log(`Etherscan            : ${explorerUrl}`);
  }
  console.log("=========================================================");

  // Salva informacoes do deploy para uso no frontend e no relatorio
  const deploymentInfo = {
    network: networkName,
    chainId: Number((await hre.ethers.provider.getNetwork()).chainId),
    contractName: "AcadCoin",
    symbol: "ACAD",
    contractAddress,
    deployer: deployer.address,
    txHash: deployTx.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString(),
    explorerUrl,
    deployedAt: new Date().toISOString(),
  };

  const outPath = path.join(__dirname, "..", "deployment-info.json");
  fs.writeFileSync(outPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`Metadados salvos em: ${outPath}`);

  // Atualiza automaticamente o arquivo de configuracao do frontend se o diretorio existir
  const frontendConfigDir = path.join(__dirname, "..", "..", "frontend", "src", "config");
  if (fs.existsSync(frontendConfigDir)) {
    const frontendDeployPath = path.join(frontendConfigDir, "deployment.json");
    fs.writeFileSync(frontendDeployPath, JSON.stringify(deploymentInfo, null, 2));
    console.log(`Configuracao do frontend atualizada em: ${frontendDeployPath}`);
  }

  // Tenta verificar automaticamente no Etherscan se estiver na Sepolia e tiver API key
  if (networkName === "sepolia" && process.env.ETHERSCAN_API_KEY) {
    console.log("Aguardando 5 blocos para verificacao no Etherscan...");
    await deployTx.wait(5);
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [deployer.address],
      });
      console.log("Contrato verificado com sucesso no Etherscan!");
    } catch (err) {
      console.warn("Aviso na verificacao automatica:", err.message);
      console.log(
        `Voce pode verificar manualmente com:\n  npx hardhat verify --network sepolia ${contractAddress} ${deployer.address}`
      );
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
