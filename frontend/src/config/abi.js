export const ACADCOIN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function owner() view returns (address)",
  "function paused() view returns (bool)",
  "function isBlacklisted(address account) view returns (bool)",
  "function transfer(address to, uint256 value) returns (bool)",
  "function burn(uint256 value)",
  "function mint(address to, uint256 amount)",
  "function pause()",
  "function unpause()",
  "function setBlacklist(address account, bool status)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event TokensMinted(address indexed to, uint256 amount)",
  "event BlacklistUpdated(address indexed account, bool status)"
];

export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";
