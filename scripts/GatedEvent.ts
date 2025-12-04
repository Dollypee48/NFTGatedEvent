import { ethers, network } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deployer address:", deployer.address);
  console.log("Deployer balance:", (await deployer.provider!.getBalance(deployer.address)).toString());

  const GatedEventNFT = await ethers.getContractFactory("GatedEventNFT");
  const gatedEventNFT = await GatedEventNFT.deploy();
  await gatedEventNFT.waitForDeployment();

  const nftAddress = await gatedEventNFT.getAddress();
  console.log("GatedEventNFT deployed to:", nftAddress);

  const GatedEvent = await ethers.getContractFactory("GatedEvent");
  const gatedEvent = await GatedEvent.deploy(nftAddress);
  await gatedEvent.waitForDeployment();

  const eventAddress = await gatedEvent.getAddress();
  console.log("GatedEvent deployed to:", eventAddress);

  const targetAddress = "0x7e6a38d86e4a655086218c1648999e509b40e391";

  console.log("Minting AccessNFT to:", targetAddress);
  const mintTx = await gatedEventNFT.mint(targetAddress);
  await mintTx.wait();
  console.log("Minted AccessNFT to:", targetAddress);

  console.log("AccessNFT balance of target:", (await gatedEventNFT.balanceOf(targetAddress)).toString());
  console.log("GatedEvent name:", await gatedEvent.name());
  console.log("GatedEvent maxParticipants:", (await gatedEvent.maxParticipants()).toString());

  if (network.name === "localhost" || network.name === "hardhat") {
    console.log("Impersonating target address to call register on local network...");
    await network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [targetAddress],
    });

    const targetSigner = await ethers.getSigner(targetAddress);
    const registerTx = await gatedEvent.connect(targetSigner).register();
    await registerTx.wait();

    const isRegistered = await gatedEvent.registered(targetAddress);
    console.log("Target registered status:", isRegistered);

    await network.provider.request({
      method: "hardhat_stopImpersonatingAccount",
      params: [targetAddress],
    });
  } else {
    console.log(
      "On this network, open a wallet for",
      targetAddress,
      "and call `register()` on GatedEvent at:",
      eventAddress
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


