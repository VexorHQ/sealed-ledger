# Sealed Ledger
Confidential payroll for DAOs — audit payroll without publishing everyone's salary.
BNB Chain Privacy Hackathon · Zama Confidential Onchain Finance track ($10,000) · deadline 15 Jan 2027 23:59 UTC.
Demo: role views (member/admin/employee/auditor), encrypted salaries, 5% raise on ciphertext, budget-cap pass/fail, audit log export. Browser demo encrypts locally; production contract `contracts/SealedPayroll.sol` uses Zama FHE euint64 on BSC testnet (chain 97). Settlement via ERC-7984 confidential token.
Privacy boundary: amounts encrypted; wallets/timing public.
