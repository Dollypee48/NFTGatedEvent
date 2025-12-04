import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const GatedEventModule = buildModule("GatedEventModule", (m) => {
  const gatedEventNFT = m.contract("GatedEventNFT");

  const gatedEvent = m.contract("GatedEvent", [gatedEventNFT]);

  return { gatedEventNFT, gatedEvent };
});

export default GatedEventModule;


