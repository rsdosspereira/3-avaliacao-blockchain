const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AcadCoin (ACAD)", function () {
  const INITIAL_SUPPLY = ethers.parseUnits("1000000", 18);
  const MAX_SUPPLY = ethers.parseUnits("10000000", 18);

  async function deployFixture() {
    const [owner, alice, bob, blocked] = await ethers.getSigners();
    const AcadCoin = await ethers.getContractFactory("AcadCoin");
    const token = await AcadCoin.deploy(owner.address);
    await token.waitForDeployment();
    return { token, owner, alice, bob, blocked };
  }

  describe("Deploy e Metadados ERC-20", function () {
    it("deve configurar nome, simbolo, decimais e supply inicial corretamente", async function () {
      const { token, owner } = await deployFixture();

      expect(await token.name()).to.equal("AcadCoin");
      expect(await token.symbol()).to.equal("ACAD");
      expect(await token.decimals()).to.equal(18);
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
      expect(await token.MAX_SUPPLY()).to.equal(MAX_SUPPLY);
      expect(await token.balanceOf(owner.address)).to.equal(INITIAL_SUPPLY);
      expect(await token.owner()).to.equal(owner.address);
    });
  });

  describe("Transferencias (transfer / balanceOf)", function () {
    it("deve transferir tokens entre contas e atualizar saldos", async function () {
      const { token, owner, alice } = await deployFixture();
      const amount = ethers.parseUnits("250", 18);

      await expect(token.transfer(alice.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, alice.address, amount);

      expect(await token.balanceOf(alice.address)).to.equal(amount);
      expect(await token.balanceOf(owner.address)).to.equal(
        INITIAL_SUPPLY - amount
      );
    });

    it("deve falhar ao transferir mais do que o saldo disponivel", async function () {
      const { token, alice, bob } = await deployFixture();
      const amount = ethers.parseUnits("10", 18);

      await expect(
        token.connect(alice).transfer(bob.address, amount)
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });
  });

  describe("Funcionalidade Extra 1: Mint", function () {
    it("deve permitir que o owner cunhe novos tokens ate o teto maximo", async function () {
      const { token, alice } = await deployFixture();
      const amount = ethers.parseUnits("5000", 18);

      await expect(token.mint(alice.address, amount))
        .to.emit(token, "TokensMinted")
        .withArgs(alice.address, amount);

      expect(await token.balanceOf(alice.address)).to.equal(amount);
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY + amount);
    });

    it("deve impedir mint por usuarios que nao sao owner", async function () {
      const { token, alice } = await deployFixture();
      const amount = ethers.parseUnits("100", 18);

      await expect(
        token.connect(alice).mint(alice.address, amount)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });

    it("deve impedir mint que ultrapasse o MAX_SUPPLY", async function () {
      const { token, alice } = await deployFixture();
      const excess = MAX_SUPPLY - INITIAL_SUPPLY + 1n;

      await expect(token.mint(alice.address, excess)).to.be.revertedWith(
        "AcadCoin: excede o teto maximo de supply"
      );
    });
  });

  describe("Funcionalidade Extra 2: Burn", function () {
    it("deve permitir que um titular queime seus proprios tokens reduzindo o totalSupply", async function () {
      const { token, alice } = await deployFixture();
      const transferAmt = ethers.parseUnits("500", 18);
      const burnAmt = ethers.parseUnits("200", 18);

      await token.transfer(alice.address, transferAmt);
      await token.connect(alice).burn(burnAmt);

      expect(await token.balanceOf(alice.address)).to.equal(
        transferAmt - burnAmt
      );
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY - burnAmt);
    });
  });

  describe("Funcionalidade Extra 3: Pause / Unpause", function () {
    it("deve bloquear transferencias quando pausado e liberar apos despausar", async function () {
      const { token, alice } = await deployFixture();
      const amount = ethers.parseUnits("100", 18);

      await token.pause();
      expect(await token.paused()).to.equal(true);

      await expect(
        token.transfer(alice.address, amount)
      ).to.be.revertedWithCustomError(token, "EnforcedPause");

      await token.unpause();
      expect(await token.paused()).to.equal(false);

      await token.transfer(alice.address, amount);
      expect(await token.balanceOf(alice.address)).to.equal(amount);
    });

    it("deve impedir que nao-owner pause o contrato", async function () {
      const { token, alice } = await deployFixture();

      await expect(
        token.connect(alice).pause()
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });
  });

  describe("Funcionalidade Extra 4: Blacklist", function () {
    it("deve impedir envio e recebimento de tokens para enderecos na blacklist", async function () {
      const { token, alice, blocked } = await deployFixture();
      const amount = ethers.parseUnits("100", 18);

      await token.transfer(blocked.address, amount);

      await expect(token.setBlacklist(blocked.address, true))
        .to.emit(token, "BlacklistUpdated")
        .withArgs(blocked.address, true);

      expect(await token.isBlacklisted(blocked.address)).to.equal(true);

      // Bloqueia envio a partir do endereco bloqueado
      await expect(
        token.connect(blocked).transfer(alice.address, amount)
      ).to.be.revertedWith("AcadCoin: remetente bloqueado na blacklist");

      // Bloqueia recebimento para o endereco bloqueado
      await expect(
        token.transfer(blocked.address, amount)
      ).to.be.revertedWith("AcadCoin: destinatario bloqueado na blacklist");

      // Apos remover da blacklist, volta a funcionar
      await token.setBlacklist(blocked.address, false);
      await token.connect(blocked).transfer(alice.address, amount);
      expect(await token.balanceOf(alice.address)).to.equal(amount);
    });

    it("deve impedir que o owner coloque a si mesmo na blacklist", async function () {
      const { token, owner } = await deployFixture();

      await expect(
        token.setBlacklist(owner.address, true)
      ).to.be.revertedWith("AcadCoin: nao e possivel bloquear o owner");
    });
  });
});
