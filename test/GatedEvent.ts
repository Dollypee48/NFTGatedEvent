import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import hre from "hardhat";

describe("GatedEvent and GatedEventNFT", function () {
  async function deployFixture() {
    const [owner, holder, nonHolder] = await hre.ethers.getSigners();

    const GatedEventNFT = await hre.ethers.getContractFactory("GatedEventNFT");
    const gatedEventNFT = await GatedEventNFT.deploy();
    await gatedEventNFT.waitForDeployment();

    const nftAddress = await gatedEventNFT.getAddress();

    const GatedEvent = await hre.ethers.getContractFactory("GatedEvent");
    const gatedEvent = await GatedEvent.deploy(nftAddress);
    await gatedEvent.waitForDeployment();

    await gatedEventNFT.mint(holder.address);

    return { owner, holder, nonHolder, gatedEventNFT, gatedEvent };
  }

  it("mints NFT to holder and checks balance", async function () {
    const { holder, gatedEventNFT } = await loadFixture(deployFixture);
    const balance = await gatedEventNFT.balanceOf(holder.address);
    expect(balance).to.equal(1n);
  });

  it("allows NFT holder to register for event", async function () {
    const { holder, gatedEvent } = await loadFixture(deployFixture);
    await expect(gatedEvent.connect(holder).register()).not.to.be.reverted;
    const isRegistered = await gatedEvent.registered(holder.address);
    expect(isRegistered).to.equal(true);
    const participants = await gatedEvent.participants();
    expect(participants).to.deep.equal([holder.address]);
  });

  it(" should reverts when non-holder tries to register", async function () {
    const { nonHolder, gatedEvent } = await loadFixture(deployFixture);
    await expect(gatedEvent.connect(nonHolder).register()).to.be.revertedWith(
      "No required NFT"
    );
  });

  it("prevents double registration", async function () {
    const { holder, gatedEvent } = await loadFixture(deployFixture);
    await gatedEvent.connect(holder).register();
    await expect(gatedEvent.connect(holder).register()).to.be.revertedWith(
      "Already registered"
    );
  });
});


