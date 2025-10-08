// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VoteChain {
    struct Candidate {
        uint id;
        string name;
        string position;
        uint voteCount;
    }

    struct Student {
        string name;
        string studentId;
        string phone;
        bool registered;
        bool voted;
    }

    mapping(uint => Candidate) public candidates;
    mapping(string => Student) public students; // key: studentId
    uint public candidatesCount;

    address public admin;

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    // --- Admin adds candidate ---
    function addCandidate(string memory _name, string memory _position) public onlyAdmin {
        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, _position, 0);
    }

    // --- Admin registers student ---
    function registerStudent(
        string memory _studentId,
        string memory _name,
        string memory _phone
    ) public onlyAdmin {
        require(!students[_studentId].registered, "Already registered");
        students[_studentId] = Student(_name, _studentId, _phone, true, false);
    }

    // --- Vote ---
    function vote(string memory _studentId, uint _candidateId) public onlyAdmin {
        Student storage s = students[_studentId];
        require(s.registered, "Not registered");
        require(!s.voted, "Already voted");
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");

        s.voted = true;
        candidates[_candidateId].voteCount++;
    }

    // --- Get candidates ---
    function getCandidates() public view returns (Candidate[] memory) {
        Candidate[] memory list = new Candidate[](candidatesCount);
        for (uint i = 1; i <= candidatesCount; i++) {
            list[i - 1] = candidates[i];
        }
        return list;
    }

    // --- Verify student ---
    function isRegistered(string memory _studentId) public view returns (bool) {
        return students[_studentId].registered;
    }
}
