// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AcadCoin (ACAD)
 * @notice Token ERC-20 universitário destinado a engajamento acadêmico
 *         (eventos, biblioteca, monitorias e premiações institucionais).
 * @dev Herda contratos auditados da OpenZeppelin v5 e adiciona controle de
 *      teto máximo (MAX_SUPPLY), Mint controlado, Burn, Pause emergencial e Blacklist.
 */
contract AcadCoin is ERC20, ERC20Burnable, ERC20Pausable, Ownable {
    /// @notice Supply inicial cunhado no deploy: 1.000.000 ACAD
    uint256 public constant INITIAL_SUPPLY = 1_000_000 * 10 ** 18;

    /// @notice Teto máximo de emissão do token: 10.000.000 ACAD
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10 ** 18;

    /// @notice Mapeamento de endereços bloqueados (Blacklist)
    mapping(address => bool) public blacklisted;

    /// @notice Emitido quando o status de blacklist de um endereço é alterado
    event BlacklistUpdated(address indexed account, bool status);

    /// @notice Emitido quando novos tokens são cunhados pelo administrador
    event TokensMinted(address indexed to, uint256 amount);

    /**
     * @notice Inicializa o token AcadCoin e cunha o supply inicial para o administrador.
     * @param initialOwner Endereço que receberá o supply inicial e o papel de administrador (Owner).
     */
    constructor(address initialOwner)
        ERC20("AcadCoin", "ACAD")
        Ownable(initialOwner)
    {
        require(initialOwner != address(0), "AcadCoin: owner invalido");
        _mint(initialOwner, INITIAL_SUPPLY);
    }

    /**
     * @notice Cunha novos tokens respeitando o teto máximo (MAX_SUPPLY).
     * @dev Restrito ao proprietário do contrato (onlyOwner).
     * @param to Endereço de destino dos tokens cunhados.
     * @param amount Quantidade em wei (18 casas decimais).
     */
    function mint(address to, uint256 amount) public onlyOwner {
        require(to != address(0), "AcadCoin: destinatario invalido");
        require(amount > 0, "AcadCoin: valor deve ser maior que zero");
        require(!blacklisted[to], "AcadCoin: destinatario na blacklist");
        require(
            totalSupply() + amount <= MAX_SUPPLY,
            "AcadCoin: excede o teto maximo de supply"
        );

        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    /**
     * @notice Pausa todas as transferências, emissões e queimas em caso de emergência.
     * @dev Restrito ao proprietário do contrato (onlyOwner).
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @notice Retoma as operações normais do token.
     * @dev Restrito ao proprietário do contrato (onlyOwner).
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @notice Adiciona ou remove um endereço da blacklist.
     * @dev Restrito ao proprietário do contrato (onlyOwner).
     * @param account Endereço alvo.
     * @param status true para bloquear, false para desbloquear.
     */
    function setBlacklist(address account, bool status) public onlyOwner {
        require(account != address(0), "AcadCoin: endereco invalido");
        require(account != owner(), "AcadCoin: nao e possivel bloquear o owner");

        blacklisted[account] = status;
        emit BlacklistUpdated(account, status);
    }

    /**
     * @notice Consulta se um endereço está bloqueado na blacklist.
     * @param account Endereço a ser consultado.
     * @return true se o endereço estiver bloqueado.
     */
    function isBlacklisted(address account) public view returns (bool) {
        return blacklisted[account];
    }

    /**
     * @dev Hook interno da OpenZeppelin v5 chamado em transfer, mint e burn.
     *      Valida tanto o estado de pausa (ERC20Pausable) quanto a blacklist.
     */
    function _update(
        address from,
        address to,
        uint256 value
    ) internal override(ERC20, ERC20Pausable) {
        require(
            !blacklisted[from],
            "AcadCoin: remetente bloqueado na blacklist"
        );
        require(
            !blacklisted[to],
            "AcadCoin: destinatario bloqueado na blacklist"
        );

        super._update(from, to, value);
    }
}
