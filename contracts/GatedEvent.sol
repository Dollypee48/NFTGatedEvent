// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

contract GatedEvent {

    IERC721 public immutable accessToken;
    string public name;
    uint256 public maxParticipants;
    mapping(address => bool) public registered;
    address[] private _participants;

    constructor(address tokenAddress) {
        accessToken = IERC721(tokenAddress);
        name = "DevCodeJam";
        maxParticipants = 100;
    }

    function register() external {
        require(accessToken.balanceOf(msg.sender) > 0, "No required NFT");
        require(!registered[msg.sender], "Already registered");
        require(_participants.length < maxParticipants, "Event full");
        registered[msg.sender] = true;
        _participants.push(msg.sender);
    }

    function participants() external view returns (address[] memory) {
        return _participants;
    }
}


