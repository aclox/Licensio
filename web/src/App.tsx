import { useState, useEffect } from 'react'
import { Cl, cvToHex } from '@stacks/transactions'

const DEVNET_RPC = 'http://localhost:20443'; // Clarinet Simnet HTTP API
const SIGNER_URL = 'http://localhost:8788'; // Local signer server

function App() {
  const [activeTab, setActiveTab] = useState<'marketplace' | 'studio' | 'admin'>('marketplace')
  const [error, setError] = useState<string | null>(null)
  const [deployer] = useState<string>('ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM')
  const [buyer] = useState<string>('ST2JHG361ZXG51QTKY2NQCVBPPRRE2KZB1HR05NNC')
  const [txLog, setTxLog] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'music' | 'art' | 'code' | 'writing'>('all')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000])
  
  // Sample IP data for filtering
  const [sampleIPs] = useState([
    {
      id: 1,
      type: 'music',
      title: 'Epic Battle Theme',
      description: 'Orchestral composition perfect for gaming, film, and media projects. Includes commercial rights for 1 year.',
      price: 500,
      duration: '1 year',
      tags: ['Commercial Use'],
      licenses: 3,
      revenue: 1500
    },
    {
      id: 2,
      type: 'code',
      title: 'Smart Contract Template',
      description: 'Reusable smart contract framework for DeFi applications. Includes documentation and testing suite.',
      price: 200,
      duration: 'Unlimited',
      tags: ['Commercial Use'],
      licenses: 8,
      revenue: 1600
    },
    {
      id: 3,
      type: 'art',
      title: 'Digital Art Collection',
      description: 'Unique digital artwork collection with commercial licensing rights. Perfect for branding and marketing.',
      price: 300,
      duration: '2 years',
      tags: ['Commercial Use', 'Exclusive'],
      licenses: 5,
      revenue: 1500
    },
    {
      id: 4,
      type: 'writing',
      title: 'Content Marketing Guide',
      description: 'Comprehensive guide to content marketing strategies. Includes templates and case studies.',
      price: 150,
      duration: 'Unlimited',
      tags: ['Educational', 'Commercial Use'],
      licenses: 12,
      revenue: 1800
    }
  ])
  
  // Filtered IPs based on search and filters
  const filteredIPs = sampleIPs.filter(ip => {
    const matchesSearch = ip.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         ip.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || ip.type === filterType
    const matchesPrice = ip.price <= priceRange[1]
    
    return matchesSearch && matchesType && matchesPrice
  })
  
  // Creator Studio form states
  const [newIP, setNewIP] = useState({
    type: 'music',
    title: '',
    description: '',
    price: ''
  })
  
  const [licenseTemplate, setLicenseTemplate] = useState({
    name: '',
    duration: '',
    terms: ''
  })

  // Set favicon when component mounts
  useEffect(() => {
    const setFavicon = () => {
      // Create canvas element for favicon
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Create gradient background
        const gradient = ctx.createLinearGradient(0, 0, 32, 32);
        gradient.addColorStop(0, '#00ff88');
        gradient.addColorStop(1, '#8b5cf6');
        
        // Draw background circle
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(16, 16, 16, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw white content bars
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillRect(6, 8, 20, 4);
        ctx.fillRect(6, 14, 18, 4);
        ctx.fillRect(6, 20, 14, 4);
        
        // Draw purple license key circle
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.arc(26, 8, 5, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw white cross in license key
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(23, 8);
        ctx.lineTo(29, 8);
        ctx.moveTo(26, 5);
        ctx.lineTo(26, 11);
        ctx.stroke();
        
        // Set as favicon
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = canvas.toDataURL();
        
        // Remove existing favicon links
        const existingLinks = document.querySelectorAll('link[rel="icon"]');
        existingLinks.forEach(link => link.remove());
        
        // Add new favicon
        document.head.appendChild(link);
      }
    };

    // Set favicon immediately
    setFavicon();
    
    // Also set it after a short delay to ensure DOM is ready
    const timer = setTimeout(setFavicon, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const contractId = `${deployer}.ip-licensing-v2`

  // Helper function for API calls with better error handling
  const makeAPICall = async (url: string, options: RequestInit = {}) => {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      throw new Error(`API call failed: ${errorMsg}`);
    }
  };

  if (error) return (
    <div style={{ 
      padding: '2vh', 
      color: 'crimson',
      background: 'rgba(255,0,0,0.1)',
      border: '1px solid crimson',
      borderRadius: '1vh',
      margin: '2vh'
    }}>
      <h3>Error: {error}</h3>
      <p>This might be due to:</p>
      <ul>
        <li>Clarinet Simnet not running (check terminal)</li>
        <li>Contract not deployed (run: clarinet deploy)</li>
        <li>Wrong port configuration</li>
        <li>Network connectivity issues</li>
      </ul>
      <button 
        onClick={() => setError(null)}
        style={{
          padding: '1vh 2vh',
          background: 'crimson',
          color: 'white',
          border: 'none',
          borderRadius: '0.5vh',
          cursor: 'pointer'
        }}
      >
        Dismiss Error
      </button>
    </div>
  )

  return (
    <div style={{ 
      minHeight: '100dvh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      color: '#ffffff',
      fontFamily: 'Inter, system-ui, Arial',
      overflowX: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '0.2vh solid #00ff88',
        padding: '2vh 0',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        width: '100%',
        flexShrink: 0
      }}>
        <div style={{ 
          maxWidth: 'min(95vw, 1200px)', 
          margin: '0 auto', 
          padding: '0 min(2vw, 1.5vh)', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'min(2vh, 1.5vw)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2vw', flexWrap: 'wrap' }}>
            {/* Licensio Logo */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1vw'
            }}>
              <svg 
                width="min(4vw, 2.5rem)" 
                height="min(4vw, 2.5rem)" 
                viewBox="0 0 100 100" 
                style={{ flexShrink: 0 }}
              >
                {/* Outer circle with gradient */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  fill="url(#logoGradient)" 
                  stroke="#00ff88" 
                  strokeWidth="2"
                />
                
                {/* Inner design elements */}
                <path 
                  d="M30 35 L70 35 L70 45 L30 45 Z" 
                  fill="#ffffff" 
                  opacity="0.9"
                />
                <path 
                  d="M30 50 L60 50 L60 60 L30 60 Z" 
                  fill="#ffffff" 
                  opacity="0.9"
                />
                <path 
                  d="M30 65 L50 65 L50 75 L30 75 Z" 
                  fill="#ffffff" 
                  opacity="0.9"
                />
                
                {/* License key icon */}
                <circle 
                  cx="75" 
                  cy="35" 
                  r="8" 
                  fill="#8b5cf6" 
                  stroke="#ffffff" 
                  strokeWidth="1"
                />
                <path 
                  d="M71 35 L79 35 M75 31 L75 39" 
                  stroke="#ffffff" 
                  strokeWidth="2" 
                  strokeLinecap="round"
                />
                
                {/* Gradient definition */}
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#00ff88', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
              </svg>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <h1 style={{ 
                  margin: 0, 
                  fontSize: 'min(4vw, 2rem)', 
                  background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 'bold',
                  whiteSpace: 'nowrap'
                }}>
                  Licensio
                </h1>
                <div style={{
                  fontSize: 'min(1.5vw, 0.7rem)',
                  color: '#8b5cf6',
                  fontWeight: '500',
                  marginTop: '-0.5vh'
                }}>
                  IP Licensing • Blockchain • Innovation
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1vw', flexWrap: 'wrap' }}>
              <button 
                onClick={() => setActiveTab('marketplace')}
                style={{
                  padding: '1vh 2vw',
                  border: activeTab === 'marketplace' ? '0.2vh solid #00ff88' : '0.2vh solid transparent',
                  background: activeTab === 'marketplace' ? 'rgba(0,255,136,0.1)' : 'transparent',
                  color: activeTab === 'marketplace' ? '#00ff88' : '#ffffff',
                  borderRadius: '2vh',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  fontSize: 'min(2.5vw, 14px)',
                  whiteSpace: 'nowrap'
                }}
              >
                🏪 Marketplace
              </button>
              <button 
                onClick={() => setActiveTab('studio')}
                style={{
                  padding: '1vh 2vw',
                  border: activeTab === 'studio' ? '0.2vh solid #8b5cf6' : '0.2vh solid transparent',
                  background: activeTab === 'studio' ? 'rgba(139,92,246,0.1)' : 'transparent',
                  color: activeTab === 'studio' ? '#8b5cf6' : '#ffffff',
                  borderRadius: '2vh',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  fontSize: 'min(2.5vw, 14px)',
                  whiteSpace: 'nowrap'
                }}
              >
                🎨 Creator Studio
              </button>
              <button 
                onClick={() => setActiveTab('admin')}
                style={{
                  padding: '1vh 2vw',
                  border: activeTab === 'admin' ? '0.2vh solid #ff6b6b' : '0.2vh solid transparent',
                  background: activeTab === 'admin' ? 'rgba(255,107,107,0.1)' : 'transparent',
                  color: activeTab === 'admin' ? '#ff6b6b' : '#ffffff',
                  borderRadius: '2vh',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  fontSize: 'min(2.5vw, 14px)',
                  whiteSpace: 'nowrap'
                }}
              >
                ⚙️ Admin
              </button>
            </div>
          </div>
          <div style={{ fontSize: 'min(2vw, 0.9rem)', color: '#888', whiteSpace: 'nowrap' }}>
            Network: Simnet | Block: 60 | API: {DEVNET_RPC.replace('http://localhost:', 'Port:')}
          </div>
        </div>
      </header>

      <main style={{ 
        flex: 1,
        maxWidth: 'min(95vw, 1200px)', 
        margin: '0 auto', 
        padding: 'min(2vh, 1.5vw) min(2vw, 1.5vh)',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        width: '100%'
      }}>
        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ 
              fontSize: 'min(6vw, 2.5rem)', 
              marginBottom: '3vh',
              background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textAlign: 'center',
              lineHeight: '1.2'
            }}>
              Discover & License IP on Licensio
            </h2>
            
            {/* Search and Filters */}
            <div style={{
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '2vh',
              padding: '3vh',
              marginBottom: '4vh',
              border: '0.1vh solid rgba(0,255,136,0.3)',
              flexShrink: 0
            }}>
              <div style={{ 
                display: 'flex', 
                gap: '2vw', 
                marginBottom: '2vh', 
                flexWrap: 'wrap',
                alignItems: 'center'
              }}>
                <input
                  type="text"
                  placeholder="🔍 Search for music, art, code, writing..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    flex: '1 1 300px',
                    minWidth: '250px',
                    padding: '1.5vh 2vw',
                    borderRadius: '2.5vh',
                    border: '0.2vh solid #00ff88',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(3vw, 16px)',
                    boxSizing: 'border-box'
                  }}
                />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  style={{
                    padding: '1.5vh 2vw',
                    borderRadius: '2.5vh',
                    border: '0.2vh solid #8b5cf6',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(3vw, 16px)',
                    minWidth: '150px',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="all">All Types</option>
                  <option value="music">🎵 Music</option>
                  <option value="art">🎨 Art</option>
                  <option value="code">💻 Code</option>
                  <option value="writing">✍️ Writing</option>
                </select>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1vw',
                  flexWrap: 'wrap'
                }}>
                  <span style={{ color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Price:</span>
                  <input
                    type="range"
                    min="0"
                    max="10000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    style={{ 
                      width: 'min(15vw, 100px)',
                      minWidth: '80px'
                    }}
                  />
                  <span style={{ 
                    color: '#8b5cf6', 
                    fontSize: 'min(2.5vw, 14px)',
                    whiteSpace: 'nowrap'
                  }}>${priceRange[1]}</span>
                </div>
              </div>
            </div>

            {/* Dynamic IP Listings */}
            <div style={{ 
              display: 'flex',
              flexDirection: 'row',
              gap: '3vh',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'stretch'
            }}>
              {filteredIPs.length > 0 ? (
                filteredIPs.map((ip) => (
                  <div key={ip.id} style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '2vh',
                    padding: '2.5vh',
                    border: '0.1vh solid rgba(139,92,246,0.3)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer',
                    height: 'fit-content',
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: 'min(50vh, 300px)',
                    flex: '1 1 350px',
                    minWidth: '300px',
                    maxWidth: '450px'
                  }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-0.5vh)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5vh', flexWrap: 'wrap', gap: '1vh' }}>
                      <span style={{ 
                        background: ip.type === 'music' ? '#8b5cf6' : 
                                   ip.type === 'art' ? '#00ff88' : 
                                   ip.type === 'code' ? '#ff6b6b' : '#8b5cf6', 
                        padding: '0.5vh 1.5vh', 
                        borderRadius: '1.5vh', 
                        fontSize: 'min(2.5vw, 12px)' 
                      }}>
                        {ip.type === 'music' ? '🎵 Music' : 
                         ip.type === 'art' ? '🎨 Art' : 
                         ip.type === 'code' ? '💻 Code' : '✍️ Writing'}
                      </span>
                      <span style={{ color: '#00ff88', fontSize: 'min(3vw, 1.2rem)', fontWeight: 'bold' }}>${ip.price}</span>
                    </div>
                    <h3 style={{ margin: '0 0 1vh 0', color: '#ffffff', fontSize: 'min(3.5vw, 1.3rem)' }}>{ip.title}</h3>
                    <p style={{ color: '#ccc', margin: '0 0 1.5vh 0', lineHeight: '1.5', fontSize: 'min(2.5vw, 14px)', flex: '1' }}>
                      {ip.description}
                    </p>
                    <div style={{ display: 'flex', gap: '1vh', marginBottom: '1.5vh', flexWrap: 'wrap' }}>
                      <span style={{ background: 'rgba(0,255,136,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#00ff88' }}>Duration: {ip.duration}</span>
                      {ip.tags.map((tag, index) => (
                        <span key={index} style={{ background: 'rgba(139,92,246,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#8b5cf6' }}>{tag}</span>
                      ))}
                    </div>
                    <button 
                      onClick={() => {
                        setTxLog(prev => prev + `\n[License Request] Attempting to license: ${ip.title} for $${ip.price}`)
                        // In a real app, this would open a license purchase modal
                      }}
                      style={{
                        width: '100%',
                        padding: '1.2vh',
                        background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                        border: 'none',
                        borderRadius: '1.5vh',
                        color: '#000',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'opacity 0.3s ease',
                        fontSize: 'min(2.5vw, 14px)',
                        marginTop: 'auto'
                      }} 
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'} 
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                    >
                      🚀 License Now
                    </button>
                  </div>
                ))
              ) : (
                <div style={{
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '2vh',
                  padding: '4vh',
                  border: '0.1vh solid rgba(139,92,246,0.3)',
                  textAlign: 'center',
                  width: '100%'
                }}>
                  <p style={{ color: '#888', fontSize: 'min(3vw, 1.2rem)' }}>No IP found matching your criteria</p>
                  <p style={{ color: '#666', fontSize: 'min(2.5vw, 1rem)' }}>Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Creator Studio Tab */}
        {activeTab === 'studio' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ 
              fontSize: 'min(6vw, 2.5rem)', 
              marginBottom: '3vh',
              background: 'linear-gradient(45deg, #8b5cf6, #00ff88)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textAlign: 'center',
              lineHeight: '1.2'
            }}>
              Licensio Creator Studio
            </h2>
            
            {/* Creator Studio Layout Container */}
            
            <div style={{ 
              display: 'flex',
              flexDirection: 'column',
              gap: '3vh',
              width: '100%',
              maxWidth: '100%'
            }}>
              <div style={{
                display: 'flex',
                flexDirection: 'row',
                gap: '3vh',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'stretch',
                width: '100%'
              }}>
              {/* Upload New IP */}
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '2vh',
                padding: '3vh',
                border: '0.1vh solid rgba(139,92,246,0.3)',
                height: 'fit-content',
                flex: '1 1 400px',
                minWidth: '300px',
                maxWidth: '500px'
              }}>
                <h3 style={{ color: '#8b5cf6', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>🎨 Upload New IP</h3>
                
                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>IP Type</label>
                  <select 
                    value={newIP.type}
                    onChange={(e) => setNewIP(prev => ({ ...prev, type: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #8b5cf6',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="music">🎵 Music</option>
                    <option value="art">🎨 Art</option>
                    <option value="code">💻 Code</option>
                    <option value="writing">✍️ Writing</option>
                  </select>
                </div>

                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Title</label>
                  <input
                    type="text"
                    placeholder="Enter IP title..."
                    value={newIP.title}
                    onChange={(e) => setNewIP(prev => ({ ...prev, title: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #8b5cf6',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Description</label>
                  <textarea
                    placeholder="Describe your IP..."
                    rows={4}
                    value={newIP.description}
                    onChange={(e) => setNewIP(prev => ({ ...prev, description: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #8b5cf6',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      resize: 'vertical',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Price (STX)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={newIP.price}
                    onChange={(e) => setNewIP(prev => ({ ...prev, price: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #8b5cf6',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <button 
                  onClick={() => {
                    if (!newIP.title || !newIP.description || !newIP.price) {
                      setTxLog(prev => prev + '\n[Error] Please fill in all fields before uploading')
                      return
                    }
                    setTxLog(prev => prev + `\n[Upload IP] Type: ${newIP.type}, Title: ${newIP.title}, Price: ${newIP.price} STX`)
                    // In a real app, this would call the blockchain contract
                    setNewIP({ type: 'music', title: '', description: '', price: '' })
                  }}
                  style={{
                    width: '100%',
                    padding: '1.5vh',
                    background: 'linear-gradient(45deg, #8b5cf6, #00ff88)',
                    border: 'none',
                    borderRadius: '1.5vh',
                    color: '#000',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: 'min(3vw, 16px)'
                  }}
                >
                  🚀 Upload to Blockchain
                </button>
              </div>

              {/* License Templates */}
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '2vh',
                padding: '3vh',
                border: '0.1vh solid rgba(0,255,136,0.3)',
                height: 'fit-content',
                flex: '1 1 400px',
                minWidth: '300px',
                maxWidth: '500px'
              }}>
                <h3 style={{ color: '#00ff88', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>📋 License Templates</h3>
                
                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#8b5cf6', fontSize: 'min(2.5vw, 14px)' }}>Template Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Commercial License"
                    value={licenseTemplate.name}
                    onChange={(e) => setLicenseTemplate(prev => ({ ...prev, name: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #00ff88',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#8b5cf6', fontSize: 'min(2.5vw, 14px)' }}>Duration (blocks)</label>
                  <input
                    type="number"
                    placeholder="144 (1 day)"
                    value={licenseTemplate.duration}
                    onChange={(e) => setLicenseTemplate(prev => ({ ...prev, duration: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #00ff88',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '2vh' }}>
                  <label style={{ display: 'block', marginBottom: '0.8vh', color: '#8b5cf6', fontSize: 'min(2.5vw, 14px)' }}>Terms</label>
                  <textarea
                    placeholder="License terms and conditions..."
                    rows={3}
                    value={licenseTemplate.terms}
                    onChange={(e) => setLicenseTemplate(prev => ({ ...prev, terms: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '1.2vh',
                      borderRadius: '1vh',
                      border: '0.2vh solid #00ff88',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#ffffff',
                      resize: 'vertical',
                      fontSize: 'min(2.5vw, 14px)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <button 
                  onClick={() => {
                    if (!licenseTemplate.name || !licenseTemplate.duration || !licenseTemplate.terms) {
                      setTxLog(prev => prev + '\n[Error] Please fill in all template fields')
                      return
                    }
                    setTxLog(prev => prev + `\n[Create Template] Name: ${licenseTemplate.name}, Duration: ${licenseTemplate.duration} blocks, Terms: ${licenseTemplate.terms}`)
                    // In a real app, this would call the blockchain contract
                    setLicenseTemplate({ name: '', duration: '', terms: '' })
                  }}
                  style={{
                    width: '100%',
                    padding: '1.5vh',
                    background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                    border: 'none',
                    borderRadius: '1.5vh',
                    color: '#000',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: 'min(3vw, 16px)'
                  }}
                >
                  ✨ Create Template
                </button>
              </div>
            </div>
            </div>

            {/* My IP Portfolio */}
            <div style={{ marginTop: '4vh' }}>
              <h3 style={{ color: '#ffffff', marginBottom: '2vh', fontSize: 'min(4.5vw, 1.8rem)' }}>📚 My IP Portfolio</h3>
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '2vh',
                padding: '2.5vh',
                border: '0.1vh solid rgba(139,92,246,0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5vh', flexWrap: 'wrap', gap: '1vh' }}>
                  <span style={{ background: '#8b5cf6', padding: '0.5vh 1.5vh', borderRadius: '1.5vh', fontSize: 'min(2.5vw, 12px)' }}>🎵 Music</span>
                  <span style={{ color: '#00ff88', fontSize: 'min(3vw, 1.2rem)', fontWeight: 'bold' }}>Epic Battle Theme</span>
                </div>
                <p style={{ color: '#ccc', margin: '0 0 1.5vh 0', fontSize: 'min(2.5vw, 14px)' }}>Orchestral composition for gaming and media</p>
                <div style={{ display: 'flex', gap: '1vh', marginBottom: '1.5vh', flexWrap: 'wrap' }}>
                  <span style={{ background: 'rgba(0,255,136,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#00ff88' }}>Price: $500</span>
                  <span style={{ background: 'rgba(139,92,246,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#8b5cf6' }}>Licenses: 3</span>
                  <span style={{ background: 'rgba(255,107,107,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#ff6b6b' }}>Revenue: $1500</span>
                </div>
                <div style={{ display: 'flex', gap: '1vh', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => {
                      setTxLog(prev => prev + '\n[Edit IP] Opening edit form for: Epic Battle Theme')
                      // In a real app, this would open an edit modal
                    }}
                    style={{
                      padding: '0.8vh 1.6vh',
                      background: '#8b5cf6',
                      border: 'none',
                      borderRadius: '1vh',
                      color: '#ffffff',
                      cursor: 'pointer',
                      fontSize: 'min(2.5vw, 13px)'
                    }}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => {
                      setTxLog(prev => prev + '\n[Analytics] Viewing analytics for: Epic Battle Theme - Licenses: 3, Revenue: $1500')
                      // In a real app, this would open analytics dashboard
                    }}
                    style={{
                      padding: '0.8vh 1.6vh',
                      background: '#00ff88',
                      border: 'none',
                      borderRadius: '1vh',
                      color: '#000',
                      cursor: 'pointer',
                      fontSize: 'min(2.5vw, 13px)'
                    }}
                  >
                    View Analytics
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Admin Tab */}
        {activeTab === 'admin' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ 
              fontSize: 'min(6vw, 2.5rem)', 
              marginBottom: '3vh',
              background: 'linear-gradient(45deg, #ff6b6b, #00ff88)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textAlign: 'center',
              lineHeight: '1.2'
            }}>
              Licensio System Administration
            </h2>
            
            <div style={{ 
              display: 'flex',
              flexDirection: 'row',
              gap: '3vh',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'stretch',
              flex: 1,
              width: '100%'
            }}>
              {/* Contract Status */}
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '2vh',
                padding: '3vh',
                border: '0.1vh solid rgba(255,107,107,0.3)',
                height: 'fit-content',
                flex: '1 1 400px',
                minWidth: '300px',
                maxWidth: '500px'
              }}>
                <h3 style={{ color: '#ff6b6b', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>📊 Contract Status</h3>
                
                <div style={{ marginBottom: '1.5vh', fontSize: 'min(2.5vw, 14px)' }}>
                  <span style={{ color: '#00ff88' }}>Network:</span> Simnet
                </div>
                <div style={{ marginBottom: '1.5vh', fontSize: 'min(2.5vw, 14px)' }}>
                  <span style={{ color: '#00ff88' }}>Contract:</span> {contractId}
                </div>
                <div style={{ marginBottom: '1.5vh', fontSize: 'min(2.5vw, 14px)' }}>
                  <span style={{ color: '#00ff88' }}>Deployer:</span> {deployer}
                </div>
                <div style={{ marginBottom: '1.5vh', fontSize: 'min(2.5vw, 14px)' }}>
                  <span style={{ color: '#00ff88' }}>Buyer:</span> {buyer}
                </div>
                
                <div style={{ marginTop: '2vh' }}>
                  <button style={{
                    width: '100%',
                    padding: '1.2vh',
                    background: '#ff6b6b',
                    border: 'none',
                    borderRadius: '1vh',
                    color: '#ffffff',
                    cursor: 'pointer',
                    marginBottom: '1vh',
                    fontSize: 'min(2.5vw, 14px)'
                  }} onClick={async () => {
                    setError(null);
                    try {
                      const r = await fetch(`${SIGNER_URL}/info`);
                      const j = await r.json();
                      setTxLog((prev) => prev + '\n[signer-info] ' + JSON.stringify(j));
                    } catch (e: any) {
                      setError(String(e?.message || e));
                    }
                  }}>
                    🔍 Check Signer Status
                  </button>
                  
                  <button style={{
                    width: '100%',
                    padding: '1.2vh',
                    background: '#8b5cf6',
                    border: 'none',
                    borderRadius: '1vh',
                    color: '#ffffff',
                    cursor: 'pointer',
                    marginBottom: '1vh',
                    fontSize: 'min(2.5vw, 14px)'
                  }} onClick={async () => {
                    setError(null);
                    try {
                      // Test Clarinet Simnet connection
                      const r = await fetch(`${DEVNET_RPC}/v2/info`);
                      const j = await r.json();
                      setTxLog((prev) => prev + '\n[simnet-info] ' + JSON.stringify(j));
                    } catch (e: any) {
                      const errorMsg = e?.message || String(e);
                      setTxLog((prev) => prev + `\n[Error] Simnet connection failed: ${errorMsg}`);
                      setError(`Simnet connection failed: ${errorMsg}`);
                    }
                  }}>
                    🌐 Test Simnet Connection
                  </button>
                  
                  <button style={{
                    width: '100%',
                    padding: '1.2vh',
                    background: '#00ff88',
                    border: 'none',
                    borderRadius: '1vh',
                    color: '#000',
                    cursor: 'pointer',
                    fontSize: 'min(2.5vw, 14px)'
                  }} onClick={async () => {
                    setError(null);
                    try {
                      setTxLog((prev) => prev + '\n[Info] Attempting to check token count...');
                      
                      // First check if contract exists
                      const contractUrl = `${DEVNET_RPC}/v2/contracts/${encodeURIComponent(deployer)}/ip-licensing-v2`;
                      const contractResponse = await fetch(contractUrl);
                      
                      if (!contractResponse.ok) {
                        throw new Error(`Contract not found: ${contractResponse.status} ${contractResponse.statusText}`);
                      }
                      
                      // Now try to call the contract function
                      const callUrl = `${DEVNET_RPC}/v2/contracts/call-read/${encodeURIComponent(deployer)}/ip-licensing-v2/get-last-token-id`;
                      const callResponse = await fetch(callUrl, { 
                        method: 'POST', 
                        headers: { 'Content-Type': 'application/json' }, 
                        body: JSON.stringify({ 
                          sender: buyer, 
                          arguments: [] 
                        }) 
                      });
                      
                      if (!callResponse.ok) {
                        const errorText = await callResponse.text();
                        throw new Error(`Contract call failed: ${callResponse.status} ${callResponse.statusText} - ${errorText}`);
                      }
                      
                      const result = await callResponse.json();
                      setTxLog((prev) => prev + '\n[Success] Token count: ' + JSON.stringify(result));
                    } catch (e: any) {
                      const errorMsg = e?.message || String(e);
                      setTxLog((prev) => prev + `\n[Error] Check Token Count failed: ${errorMsg}`);
                      setError(`Check Token Count failed: ${errorMsg}`);
                    }
                  }}>
                    📈 Check Token Count
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '2vh',
                padding: '3vh',
                border: '0.1vh solid rgba(0,255,136,0.3)',
                height: 'fit-content',
                flex: '1 1 400px',
                minWidth: '300px',
                maxWidth: '500px'
              }}>
                <h3 style={{ color: '#00ff88', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>⚡ Quick Actions</h3>
                
                <button style={{
                  width: '100%',
                  padding: '1.2vh',
                  background: 'linear-gradient(45deg, #8b5cf6, #00ff88)',
                  border: 'none',
                  borderRadius: '1vh',
                  color: '#000',
                  cursor: 'pointer',
                  marginBottom: '1vh',
                  fontSize: 'min(2.5vw, 14px)'
                }} onClick={async () => {
                  setError(null);
                  try {
                    const r = await fetch(`${SIGNER_URL}/register-work`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ uri: 'ipfs://demo-cid' })
                    });
                    const j = await r.json();
                    setTxLog((prev) => prev + '\n[register-work] ' + JSON.stringify(j));
                  } catch (e: any) {
                    setError(String(e?.message || e));
                  }
                }}>
                  🎨 Register Work
                </button>
                
                <button style={{
                  width: '100%',
                  padding: '1.2vh',
                  background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                  border: 'none',
                  borderRadius: '1vh',
                  color: '#000',
                  cursor: 'pointer',
                  marginBottom: '1vh',
                  fontSize: 'min(2.5vw, 14px)'
                }} onClick={async () => {
                  setError(null);
                  try {
                    const r = await fetch(`${SIGNER_URL}/create-template`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ price: 1000, duration: 144, terms: 'weekly use rights' })
                    });
                    const j = await r.json();
                    setTxLog((prev) => prev + '\n[create-template] ' + JSON.stringify(j));
                  } catch (e: any) {
                    setError(String(e?.message || e));
                  }
                }}>
                  📋 Create Template
                </button>
                
                <button style={{
                  width: '100%',
                  padding: '1.2vh',
                  background: 'linear-gradient(45deg, #8b5cf6, #ff6b6b)',
                  border: 'none',
                  borderRadius: '1vh',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: 'min(2.5vw, 14px)'
                }} onClick={async () => {
                  setError(null);
                  try {
                    const r = await fetch(`${SIGNER_URL}/purchase`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ templateId: 1, workId: 1, uri: 'license://u1' })
                    });
                    const j = await r.json();
                    setTxLog((prev) => prev + '\n[purchase] ' + JSON.stringify(j));
                  } catch (e: any) {
                    setError(String(e?.message || e));
                  }
                }}>
                  🛒 Purchase License
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Transaction Log */}
        <div style={{ marginTop: '4vh', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2vh', flexWrap: 'wrap', gap: '1.5vh' }}>
            <h3 style={{ color: '#ffffff', margin: 0, fontSize: 'min(4vw, 1.5rem)' }}>📝 Transaction Log</h3>
            <button 
              onClick={() => setTxLog('')} 
              style={{
                padding: '0.8vh 1.6vh',
                background: '#ff6b6b',
                border: 'none',
                borderRadius: '1vh',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: 'min(2.5vw, 13px)'
              }}
            >
              Clear Log
            </button>
          </div>
          <pre style={{
            background: 'rgba(0,0,0,0.8)',
            borderRadius: '1.5vh',
            padding: '2vh',
            border: '0.1vh solid rgba(0,255,136,0.3)',
            maxHeight: '30vh',
            overflow: 'auto',
            fontSize: 'min(2.5vw, 12px)',
            color: '#00ff88',
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}>
            {txLog || 'Ready. Use the tabs above to interact with the IP licensing system.\n\nFirst fund the buyer: http://localhost:3999/extended/v1/faucets/stx?address=ST3Y1GAFHZVHPE3AH49D9KEY5T3R850H4P7N23J83&amount=5000000'}
          </pre>
        </div>
      </main>
      
      {/* Footer */}
      <footer style={{
        background: 'rgba(0,0,0,0.9)',
        borderTop: '0.2vh solid #8b5cf6',
        padding: '3vh 0',
        marginTop: '4vh',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: 'min(95vw, 1200px)', margin: '0 auto', padding: '0 2vw' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1vw',
            marginBottom: '2vh'
          }}>
            <svg 
              width="2rem" 
              height="2rem" 
              viewBox="0 0 100 100"
            >
              <circle 
                cx="50" 
                cy="50" 
                r="45" 
                fill="url(#footerLogoGradient)" 
                stroke="#00ff88" 
                strokeWidth="2"
              />
              <path 
                d="M30 35 L70 35 L70 45 L30 45 Z" 
                fill="#ffffff" 
                opacity="0.9"
              />
              <path 
                d="M30 50 L60 50 L60 60 L30 60 Z" 
                fill="#ffffff" 
                opacity="0.9"
              />
              <path 
                d="M30 65 L50 65 L50 75 L30 75 Z" 
                fill="#ffffff" 
                opacity="0.9"
              />
              <circle 
                cx="75" 
                cy="35" 
                r="8" 
                fill="#8b5cf6" 
                stroke="#ffffff" 
                strokeWidth="1"
              />
              <path 
                d="M71 35 L79 35 M75 31 L75 39" 
                stroke="#ffffff" 
                strokeWidth="2" 
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="footerLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#00ff88', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
                </linearGradient>
              </defs>
            </svg>
            <span style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Licensio
            </span>
          </div>
          <div style={{
            color: '#888',
            fontSize: '0.9rem',
            marginBottom: '1vh'
          }}>
            Empowering creators with blockchain-powered IP licensing
          </div>
          <div style={{
            color: '#666',
            fontSize: '0.8rem'
          }}>
            © 2024 Licensio. Built on Stacks blockchain with Clarity smart contracts.
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App