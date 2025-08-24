# Licensio - Unified IP Licensing Smart Contract

A comprehensive Clarity smart contract for intellectual property licensing and wallet management on the Stacks blockchain.

## 🎯 Overview

Licensio is a unified smart contract that enables creators to register, license, and monetize their intellectual property while providing integrated wallet management functionality. Built entirely in Clarity for the Stacks blockchain, it offers a trustless, decentralized solution for IP protection and licensing.

## ✨ Features

### 🏦 Wallet Management
- **Create & Manage Wallets**: Full STX wallet lifecycle management
- **Token Operations**: Deposit, withdraw, and transfer STX tokens
- **Security Controls**: Multi-level security settings and event logging
- **Transaction History**: Complete audit trail of all wallet activities

### 📜 IP Licensing System
- **Work Registration**: Register any type of intellectual property on-chain
- **License Templates**: Create flexible licensing terms with custom pricing
- **Automated Licensing**: Trustless license purchase and activation
- **Content Protection**: Network-aware IP protection (mainnet/testnet)
- **License Management**: Full lifecycle management including revocation

### 🔒 Security & Access Control
- **Role-Based Access**: Creator and buyer role management
- **Authorization Checks**: Comprehensive permission validation
- **Emergency Controls**: Contract pause functionality for critical situations
- **Data Integrity**: Input validation and error handling

## 🏗️ Smart Contract Architecture
- contract identifier: STMQE0VXGW53TD21WVR3PVV8AYNG8DSZ3FHBY3YG.licensio-unified
- contract screenshot: <img width="1439" height="760" alt="image" src="https://github.com/user-attachments/assets/6af23f0e-642a-4f4c-8416-60066246ca9b" />

### Core Data Structures
```clarity
;; Wallet Management
(define-map wallet-data principal (tuple ...))
(define-map transaction-history principal (list ...))
(define-map security-events principal (list ...))

;; IP Licensing
(define-map ip-works uint (tuple ...))
(define-map license-templates uint (tuple ...))
(define-map licenses uint (tuple ...))
```

### Key Functions

#### Wallet Operations
- `create-wallet` - Initialize new STX wallet
- `deposit-stx` - Add STX to wallet balance
- `withdraw-stx` - Remove STX from wallet
- `transfer-stx` - Send STX between wallets
- `update-security-level` - Modify wallet security settings

#### IP Licensing Operations
- `register-work` - Register new intellectual property
- `create-template` - Define licensing terms and pricing
- `purchase-license` - Buy license with STX payment
- `revoke-license` - Deactivate existing license
- `get-ip-work` - Retrieve work details

#### Utility Functions
- `get-contract-stats` - View platform statistics
- `emergency-pause` - Emergency contract controls
- `wallet-exists` - Check wallet status

## 🎮 Supported Work Types

- **`code`** - Software, algorithms, and code libraries
- **`design`** - Graphics, UI/UX designs, and visual assets  
- **`template`** - Reusable templates and frameworks
- **`asset`** - Digital assets and media files

## 💰 Economic Model

### Transaction Fees
- **Minimum STX Amount**: 1 STX (1,000,000 microSTX)
- **License Pricing**: Creator-defined pricing in STX
- **Network Support**: Mainnet (real STX) and Testnet (test STX)

### Security Levels
- **Level 1**: Basic security (default)
- **Level 2**: Enhanced protection
- **Level 3**: Maximum security controls

## 🔧 Error Codes

| Code | Constant | Description |
|------|----------|-------------|
| u1001 | `ERR-WALLET-EXISTS` | Wallet already exists for user |
| u1002 | `ERR-WALLET-NOT-FOUND` | Wallet not found |
| u1003 | `ERR-INSUFFICIENT-BALANCE` | Insufficient STX balance |
| u1004 | `ERR-INVALID-AMOUNT` | Invalid transaction amount |
| u1005 | `ERR-UNAUTHORIZED` | Access denied |
| u1006 | `ERR-INVALID-SECURITY-LEVEL` | Invalid security level |
| u1007 | `ERR-WORK-NOT-FOUND` | IP work not found |
| u1008 | `ERR-TEMPLATE-NOT-FOUND` | License template not found |
| u1009 | `ERR-LICENSE-NOT-FOUND` | License not found |
| u1011 | `ERR-INVALID-WORK-TYPE` | Invalid work type |
| u1012 | `ERR-MAX-WORKS-REACHED` | Maximum works limit reached |

## 🚀 Getting Started

### Prerequisites
- [Clarinet](https://docs.hiro.so/stacks/clarinet) installed
- Basic understanding of Clarity and Stacks blockchain

### Quick Start
```bash
# Clone the repository
git clone https://github.com/yourusername/licensio.git
cd licensio

# Verify contract syntax
clarinet check

# Run tests
clarinet test

# Start local blockchain
clarinet console
```

### Contract Deployment
```bash
# Deploy to simnet (local testing)
clarinet deploy --network=simnet

# Deploy to testnet
clarinet deploy --network=testnet

# Deploy to mainnet
clarinet deploy --network=mainnet
```

## 🧪 Testing

The project includes comprehensive test coverage across three test suites:

### Core Functionality Tests (`licensio-unified.test.ts`)
- Wallet creation, deposits, withdrawals, transfers
- IP work registration and management
- License template creation and management
- License purchasing and revocation
- Access control and authorization

### Edge Cases & Error Handling (`licensio-edge-cases.test.ts`)
- Boundary condition testing
- Invalid input validation
- Security and access control edge cases
- Error recovery scenarios

### Integration Testing (`licensio-integration.test.ts`)
- Complete creator workflows
- End-to-end buyer journeys
- Multi-user marketplace scenarios
- Network-specific functionality

## 📊 Contract Statistics

The contract provides real-time statistics:
- Total registered works
- Total license templates
- Total active licenses
- Platform usage metrics

## 🌐 Network Compatibility

- **Stacks Mainnet**: Production deployment with real STX
- **Stacks Testnet**: Testing environment with test STX
- **Simnet**: Local development environment

## 🔐 Security Considerations

- All functions include proper authorization checks
- Input validation prevents malicious data
- Emergency pause functionality for critical situations
- Comprehensive error handling and recovery

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🛠️ Built With

- **Clarity** - Smart contract language for Stacks blockchain
- **Clarinet** - Development environment and testing framework
- **Stacks Blockchain** - Bitcoin-anchored blockchain for smart contracts

## 📞 Support

For questions and support:
- [Stacks Documentation](https://docs.stacks.co/)
- [Clarity Language Reference](https://docs.stacks.co/write-smart-contracts/overview)
- [Clarinet Documentation](https://docs.hiro.so/stacks/clarinet)

---

**Empowering creators with decentralized IP licensing on Bitcoin's foundation.**
