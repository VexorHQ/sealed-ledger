// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {FHE, euint64, ebool, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
/// @title SealedPayroll — confidential payroll for DAOs (Zama FHE, BSC testnet chain 97)
/// Salaries are euint64 ciphertexts. Raises and the budget-cap check are
/// computed on encrypted values; only pass/fail is ever revealed.
contract SealedPayroll {
    address public admin;
    euint64 private _total;
    euint64 private _cap;
    mapping(address => euint64) private _salary;
    event SalarySealed(address indexed employee);
    event CapChecked(bool pass);
    constructor() { admin = msg.sender; }
    function sealSalary(address employee, externalEuint64 enc, bytes calldata proof) external {
        require(msg.sender == admin, "admin only");
        euint64 amount = FHE.fromExternal(enc, proof);
        _salary[employee] = amount;
        _total = FHE.add(_total, amount);
        FHE.allowThis(_salary[employee]);
        FHE.allow(_salary[employee], employee); // employee decrypts own payslip
        emit SalarySealed(employee);
    }
    /// 5% raise computed on ciphertext: salary + salary/20
    function applyRaise(address employee) external {
        require(msg.sender == admin, "admin only");
        euint64 raise = FHE.div(_salary[employee], 20);
        _salary[employee] = FHE.add(_salary[employee], raise);
        _total = FHE.add(_total, raise);
        FHE.allowThis(_salary[employee]);
        FHE.allow(_salary[employee], employee);
    }
    function setCap(externalEuint64 enc, bytes calldata proof) external {
        require(msg.sender == admin, "admin only");
        _cap = FHE.fromExternal(enc, proof);
        FHE.allowThis(_cap);
    }
    /// Reveals only pass/fail, never the total.
    function checkCap() external returns (ebool) {
        ebool pass = FHE.le(_total, _cap);
        FHE.allow(pass, msg.sender);
        return pass;
    }
    function myPayslip() external view returns (euint64) { return _salary[msg.sender]; }
}
