// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VoteChainIST {
    struct Candidate {
        uint256 id;
        string name;
        string position;
        string image; // could be an IPFS hash / URL
        uint256 votes;
        bool exists;
    }

    address public admin;
    uint256 public candidateCount;
    mapping(uint256 => Candidate) public candidates;
    mapping(address => bool) public hasVoted;
    mapping(string => uint256[]) private positionToCandidateIds;
    string[] public positions;

    event CandidateAdded(uint256 id, string name, string position);
    event Voted(address voter, uint256 candidateId);
    event PositionAdded(string position);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    constructor(string[] memory initialPositions) {
        admin = msg.sender;
        for (uint i = 0; i < initialPositions.length; i++) {
            positions.push(initialPositions[i]);
            emit PositionAdded(initialPositions[i]);
        }
    }

    function addPosition(string memory position) external onlyAdmin {
        positions.push(position);
        emit PositionAdded(position);
    }

    function addCandidate(string memory name, string memory position, string memory image) external onlyAdmin {
        candidateCount += 1;
        candidates[candidateCount] = Candidate(candidateCount, name, position, image, 0, true);
        positionToCandidateIds[position].push(candidateCount);
        emit CandidateAdded(candidateCount, name, position);
    }

    function getCandidatesByPosition(string memory position) external view returns (Candidate[] memory) {
        uint256[] memory ids = positionToCandidateIds[position];
        Candidate[] memory list = new Candidate[](ids.length);
        for (uint i = 0; i < ids.length; i++) {
            list[i] = candidates[ids[i]];
        }
        return list;
    }

    function vote(uint256 candidateId) external {
        require(!hasVoted[msg.sender], "Already voted");
        require(candidates[candidateId].exists, "Candidate not found");
        hasVoted[msg.sender] = true;
        candidates[candidateId].votes += 1;
        emit Voted(msg.sender, candidateId);
    }

    function getPositions() external view returns (string[] memory) {
        return positions;
    }
}
