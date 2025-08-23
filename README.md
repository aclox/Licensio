# 🎨 Licensio - IP Licensing Platform

> **Empowering creators with blockchain-powered IP licensing on the Stacks blockchain**

Licensio is a decentralized platform that enables creators to tokenize and license their intellectual property using Clarity smart contracts on the Stacks blockchain. From music and art to code and writing, creators can monetize their work through automated, trustless licensing.

## ✨ Features

### 🏪 **Marketplace**
- **Dynamic IP Discovery**: Search and filter intellectual property by type, price, and content
- **Real-time Filtering**: Instant search results with responsive UI
- **License Management**: Streamlined licensing process for buyers

### 🎨 **Creator Studio**
- **IP Upload**: Register new intellectual property on the blockchain
- **License Templates**: Create customizable licensing terms
- **Portfolio Management**: Track your IP assets and licensing revenue

### ⚙️ **Admin Panel**
- **Contract Status**: Monitor blockchain contract health
- **Quick Actions**: Register works, create templates, and purchase licenses
- **Transaction Logging**: Real-time blockchain interaction tracking

### 🔗 **Blockchain Integration**
- **Clarity Smart Contracts**: Built on Stacks blockchain
- **Automated Licensing**: Trustless, automated license execution
- **NFT Standards**: SIP-009 compatible token implementation

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [Clarinet](https://docs.hiro.so/clarinet/getting-started) (latest version)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/licensio.git
   cd licensio
   ```

2. **Install dependencies**
   ```bash
   # Install web dependencies
   cd web
   npm install
   
   # Install server dependencies
   cd ../server
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # In server/.env
   API_URL=http://localhost:20443
   CONTRACT=ip-licensing-v2
   PORT=8788
   DEPLOYER=ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM
   BUYER_PRIV=your_private_key_here
   ```

4. **Deploy smart contracts**
   ```bash
   clarinet console
   # In the console:
   clarinet deploy
   ```

5. **Start the services**
   ```bash
   # Terminal 1: Start Clarinet Simnet
   clarinet console
   
   # Terminal 2: Start signer server
   cd server
   npm run dev
   
   # Terminal 3: Start web frontend
   cd web
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5173` to access Licensio

## 🏗️ Architecture

### **Frontend (React + TypeScript)**
- **Modern UI/UX**: Responsive design with neon green and purple theme
- **State Management**: React hooks for dynamic state
- **Real-time Updates**: Live transaction logging and status updates

### **Backend (Node.js + Express)**
- **Signer Server**: Handles private key management and transaction signing
- **API Integration**: Connects to Stacks blockchain via HTTP API
- **Security**: Environment-based key management

### **Smart Contracts (Clarity)**
- **IP Registration**: Tokenize intellectual property as NFTs
- **License Templates**: Configurable licensing terms
- **Automated Execution**: Trustless license purchase and activation

## 📁 Project Structure

```
licensio/
├── contracts/           # Clarity smart contracts
│   └── ip-licensing-v2.clar
├── web/                # React frontend
│   ├── src/
│   ├── public/
│   └── package.json
├── server/             # Node.js signer server
│   ├── src/
│   └── package.json
├── tests/              # Contract tests
├── Clarinet.toml      # Clarinet configuration
└── README.md
```

## 🔧 Configuration

### **Clarinet Settings**
- **Network**: Simnet (development)
- **Port**: 20443 (HTTP API)
- **Contract**: `ip-licensing-v2`

### **Server Settings**
- **Port**: 8788
- **API**: Connects to Clarinet Simnet
- **Keys**: Environment-based configuration

### **Frontend Settings**
- **Port**: 5173 (Vite dev server)
- **API**: Connects to local signer server
- **Theme**: Neon green (#00ff88) and purple (#8b5cf6)

## 🧪 Testing

### **Smart Contract Tests**
```bash
clarinet test
```

### **Frontend Tests**
```bash
cd web
npm test
```

### **Integration Tests**
```bash
# Test signer server
curl http://localhost:8788/info

# Test Clarinet API
curl http://localhost:20443/v2/info
```

## 🌐 Deployment

### **Local Development**
- Use Clarinet Simnet for development
- Local signer server for transaction signing
- Hot-reload frontend development

### **Production Deployment**
- Deploy to Stacks Testnet or Mainnet
- Use secure key management
- Configure production API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Hiro](https://www.hiro.so/) for Stacks blockchain infrastructure
- [Clarinet](https://docs.hiro.so/clarinet/) for development tools
- [Clarity](https://docs.stacks.co/write-smart-contracts/overview) smart contract language

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/licensio/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/licensio/discussions)
- **Documentation**: [Project Wiki](https://github.com/yourusername/licensio/wiki)

---

**Built with ❤️ on the Stacks blockchain**

*Empowering creators, one license at a time.*
