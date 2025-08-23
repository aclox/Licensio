import { useState, useEffect } from 'react'
// import { Cl, cvToHex } from '@stacks/transactions'
import Auth from './components/Auth'
import AccountSettings from './components/AccountSettings'
import ReviewSystem from './components/ReviewSystem'
import CreatorProfile from './components/CreatorProfile'
import { demoCreators, demoCreatorWorks, demoReviews, getWorksByCreator, getReviewsByProduct, getCreatorByWork } from './data/demoData'

const DEVNET_RPC = 'http://localhost:20443'; // Clarinet Simnet HTTP API
const SIGNER_URL = 'http://localhost:8788'; // Local signer server

function App() {
  const [activeTab, setActiveTab] = useState<'marketplace' | 'studio' | 'admin' | 'account'>('marketplace')
  const [error, setError] = useState<string | null>(null)
  const [deployer] = useState<string>('ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM')
  const [buyer] = useState<string>('ST2JHG361ZXG51QTKY2NQCVBPPRRE2KZB1HR05NNC')
  const [txLog, setTxLog] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'music' | 'art' | 'code' | 'writing'>('all')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000])
  
  // Sample IP data for filtering - now mutable so new IPs can be added
  const [sampleIPs, setSampleIPs] = useState<Array<{
    id: number
    type: string
    title: string
    description: string
    price: number
    duration: string
    tags: string[]
    licenses: number
    revenue: number
    creatorId?: string
    creatorName?: string
    creatorUsername?: string
    creatorAvatar?: string
    creatorBio?: string
  }>>([
    {
      id: 1,
      type: 'music',
      title: 'Epic Adventure Soundtrack',
      description: 'Full orchestral soundtrack perfect for games, films, and dramatic content. Includes 15 tracks with commercial rights for 1 year.',
      price: 399,
      duration: '1 year',
      tags: ['Commercial Use', 'Orchestral'],
      licenses: 23,
      revenue: 9177
    },
    {
      id: 2,
      type: 'code',
      title: 'E-commerce Platform Template',
      description: 'Complete e-commerce platform built with React, Node.js, and MongoDB. Production-ready code with documentation.',
      price: 599,
      duration: 'Unlimited',
      tags: ['Commercial Use', 'Full Stack'],
      licenses: 14,
      revenue: 8386
    },
    {
      id: 3,
      type: 'art',
      title: 'Modern Brand Identity Kit',
      description: 'Complete brand identity package including logo, color palette, typography, and brand guidelines.',
      price: 299,
      duration: '2 years',
      tags: ['Commercial Use', 'Branding'],
      licenses: 12,
      revenue: 3588
    },
    {
      id: 4,
      type: 'writing',
      title: 'Marketing Copy Templates',
      description: 'Collection of 25 proven marketing copy templates for various industries and campaigns.',
      price: 79,
      duration: 'Unlimited',
      tags: ['Educational', 'Commercial Use'],
      licenses: 16,
      revenue: 1264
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
    price: '',
    creatorName: '',
    creatorUsername: '',
    creatorAvatar: '🎨',
    creatorBio: ''
  })
  
  const [licenseTemplate, setLicenseTemplate] = useState({
    name: '',
    duration: '',
    terms: ''
  })

  // Success message state
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Licensing state
  const [licensingIP, setLicensingIP] = useState<any>(null)
  const [licenseModalOpen, setLicenseModalOpen] = useState(false)
  const [transactionStatus, setTransactionStatus] = useState<'idle' | 'pending' | 'success' | 'failed'>('idle')
  const [transactionHash, setTransactionHash] = useState<string | null>(null)

  // License Templates state
  const [licenseTemplates, setLicenseTemplates] = useState<Array<{
    id: number
    name: string
    duration: string
    terms: string
    creator: string
    usageCount: number
    createdAt: Date
  }>>([
    {
      id: 1,
      name: 'Commercial License',
      duration: '1008',
      terms: 'Full commercial use rights for 1 week. Can be used in commercial projects, advertising, and for-profit applications. Attribution required.',
      creator: deployer,
      usageCount: 2,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
    },
    {
      id: 2,
      name: 'Educational Use',
      duration: '4320',
      terms: 'Educational and non-profit use only. Can be used in schools, universities, and educational content. No commercial use allowed.',
      creator: deployer,
      usageCount: 5,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) // 14 days ago
    },
    {
      id: 3,
      name: 'Personal License',
      duration: '144',
      terms: 'Personal use only for 1 day. Cannot be used in commercial projects or shared publicly. For individual learning and testing.',
      creator: deployer,
      usageCount: 8,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
    }
  ])
  
  const [templateModalOpen, setTemplateModalOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<any>(null)
  const [templateModalMode, setTemplateModalMode] = useState<'create' | 'edit' | 'view'>('create')

  // Authentication state
  const [user, setUser] = useState<any>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  
  // Review system state
  const [, setReviews] = useState(demoReviews)
  const [localDemoWorks, setLocalDemoWorks] = useState(demoCreatorWorks)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [showReviews, setShowReviews] = useState(false)
  const [selectedCreator, setSelectedCreator] = useState<any>(null)
  const [showCreatorProfile, setShowCreatorProfile] = useState(false)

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

  // Initialize demo users if none exist
  useEffect(() => {
    const savedUsers = localStorage.getItem('licensio_users');
    if (!savedUsers || JSON.parse(savedUsers).length === 0) {
      const demoUsers = [
        {
          id: 'demo_user_1',
          email: 'demo@licensio.com',
          username: 'demo_user',
          isEmailVerified: true,
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
          lastLogin: new Date()
        }
      ];
      localStorage.setItem('licensio_users', JSON.stringify(demoUsers));
    }
  }, []);

  const contractId = `${deployer}.ip-licensing-v2`

  // Helper function for API calls with better error handling
  // const makeAPICall = async (url: string, options: RequestInit = {}) => {
  //   try {
  //     const response = await fetch(url, {
  //       ...options,
  //       headers: {
  //       'Content-Type': 'application/json',
  //       ...options.headers
  //     }
  //   });
  //   
  //   if (!response.status}: ${response.statusText}`);
  //   }
  //   
  //   return await response.json();
  // } catch (error: any) {
  //   const errorMsg = error?.message || String(error);
  //   throw new Error(`API call failed: ${errorMsg}`);
  // }
  // };

  // Function to handle IP licensing
  const handleLicenseIP = async (ip: any) => {
    setLicensingIP(ip);
    setLicenseModalOpen(true);
    setTransactionStatus('idle');
    setTransactionHash(null);
  };

  // Function to execute the license transaction
  const executeLicenseTransaction = async () => {
    if (!licensingIP) return;

    setTransactionStatus('pending');
    setTxLog(prev => prev + `\n[License Transaction] Starting transaction for: ${licensingIP.title}`);

    try {
      // Simulate blockchain transaction with realistic timing
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay

      // Simulate transaction success (90% success rate)
      const isSuccess = Math.random() > 0.1;
      
      if (isSuccess) {
        // Generate fake transaction hash
        const fakeHash = '0x' + Math.random().toString(16).substr(2, 64);
        
        setTransactionStatus('success');
        setTransactionHash(fakeHash);
        
        // Update IP data to show it's been licensed
        setSampleIPs(prev => prev.map(item => 
          item.id === licensingIP.id 
            ? { ...item, licenses: item.licenses + 1, revenue: item.revenue + item.price }
            : item
        ));
        
        // Update template usage count if a template was selected
        if (licensingIP.selectedTemplate) {
          setLicenseTemplates(prev => prev.map(template => 
            template.id === licensingIP.selectedTemplate.id 
              ? { ...template, usageCount: template.usageCount + 1 }
              : template
          ));
        }
        
        setTxLog(prev => prev + `\n[Success] License purchased for: ${licensingIP.title}`);
        setTxLog(prev => prev + `\n[Transaction Hash] ${fakeHash}`);
        
        // Show success message
        setSuccessMessage(`🎉 Successfully licensed "${licensingIP.title}"!`);
        setTimeout(() => setSuccessMessage(null), 5000);
        
      } else {
        // Simulate transaction failure
        setTransactionStatus('failed');
        setTxLog(prev => prev + `\n[Error] License transaction failed for: ${licensingIP.title}`);
        setTxLog(prev => prev + `\n[Reason] Insufficient funds or network error`);
      }
      
    } catch (error) {
      setTransactionStatus('failed');
      setTxLog(prev => prev + `\n[Error] License transaction failed: ${error}`);
    }
  };

  // Function to close license modal
  const closeLicenseModal = () => {
    setLicenseModalOpen(false);
    setLicensingIP(null);
    setTransactionStatus('idle');
    setTransactionHash(null);
  };

  // Template management functions
  const createLicenseTemplate = () => {
    if (!licenseTemplate.name || !licenseTemplate.duration || !licenseTemplate.terms) {
      setTxLog(prev => prev + '\n[Error] Please fill in all template fields');
      return;
    }

    const newTemplate = {
      id: licenseTemplates.length + 1,
      name: licenseTemplate.name,
      duration: licenseTemplate.duration,
      terms: licenseTemplate.terms,
      creator: deployer,
      usageCount: 0,
      createdAt: new Date()
    };

    setLicenseTemplates(prev => [...prev, newTemplate]);
    setTxLog(prev => prev + `\n[Success] License template created: ${licenseTemplate.name}`);
    
    // Reset form
    setLicenseTemplate({ name: '', duration: '', terms: '' });
    
    // Show success message
    setSuccessMessage(`📋 License template "${licenseTemplate.name}" created successfully!`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const editLicenseTemplate = (template: any) => {
    setEditingTemplate(template);
    setLicenseTemplate({
      name: template.name,
      duration: template.duration,
      terms: template.terms
    });
    setTemplateModalMode('edit');
    setTemplateModalOpen(true);
  };

  const updateLicenseTemplate = () => {
    if (!editingTemplate || !licenseTemplate.name || !licenseTemplate.duration || !licenseTemplate.terms) {
      setTxLog(prev => prev + '\n[Error] Please fill in all template fields');
      return;
    }

    setLicenseTemplates(prev => prev.map(template => 
      template.id === editingTemplate.id 
        ? { ...template, name: licenseTemplate.name, duration: licenseTemplate.duration, terms: licenseTemplate.terms }
        : template
    ));

    setTxLog(prev => prev + `\n[Success] License template updated: ${licenseTemplate.name}`);
    
    // Reset form and close modal
    setLicenseTemplate({ name: '', duration: '', terms: '' });
    setEditingTemplate(null);
    setTemplateModalOpen(false);
    setTemplateModalMode('create');
    
    // Show success message
    setSuccessMessage(`📝 License template "${licenseTemplate.name}" updated successfully!`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const deleteLicenseTemplate = (templateId: number) => {
    const template = licenseTemplates.find(t => t.id === templateId);
    if (template) {
      setLicenseTemplates(prev => prev.filter(t => t.id !== templateId));
      setTxLog(prev => prev + `\n[Success] License template deleted: ${template.name}`);
      
      // Show success message
      setSuccessMessage(`🗑️ License template "${template.name}" deleted successfully!`);
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  const viewLicenseTemplate = (template: any) => {
    setEditingTemplate(template);
    setTemplateModalMode('view');
    setTemplateModalOpen(true);
  };

  const closeTemplateModal = () => {
    setTemplateModalOpen(false);
    setEditingTemplate(null);
    setTemplateModalMode('create');
    setLicenseTemplate({ name: '', duration: '', terms: '' });
  };

  const openCreateTemplateModal = () => {
    setTemplateModalMode('create');
    setTemplateModalOpen(true);
    setLicenseTemplate({ name: '', duration: '', terms: '' });
  };

  // Authentication functions
  const handleAuthSuccess = (authenticatedUser: any) => {
    setUser(authenticatedUser);
    setIsAuthenticated(true);
  };

  const handleSignOut = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('licensio_user');
    setActiveTab('marketplace');
  };

  const handleUserUpdate = (updatedUser: any) => {
    setUser(updatedUser);
  };
  
  // Review system functions
  const handleReviewSubmit = (review: any) => {
    const newReview = {
      ...review,
      id: `review_${Date.now()}`,
      date: new Date(),
      helpful: 0,
      verified: true
    };
    setReviews(prev => [...prev, newReview]);
    setTxLog(prev => prev + `\n[Review] New review submitted for ${selectedProduct?.title}`);
  };
  
  const handleShowReviews = (product: any) => {
    setSelectedProduct(product);
    setShowReviews(true);
  };
  
  const handleShowCreatorProfile = (creator: any) => {
    setSelectedCreator(creator);
    setShowCreatorProfile(true);
  };
  
  const handleWorkClick = (workId: string) => {
    const work = demoCreatorWorks.find(w => w.id === workId);
    if (work) {
      setSelectedProduct(work);
      setShowReviews(true);
    }
  };
  
  const handleContactCreator = (creatorId: string) => {
    const creator = demoCreators.find(c => c.id === creatorId);
    if (creator) {
      setTxLog(prev => prev + `\n[Contact] Contacting creator: ${creator.displayName} (@${creator.username})`);
      // In a real app, this would open a contact form or messaging system
    }
  };

  // Show authentication page if not authenticated
  if (!isAuthenticated) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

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
                          <button 
                            onClick={() => setActiveTab('account')}
                            style={{
                              padding: '1vh 2vw',
                              border: activeTab === 'account' ? '0.2vh solid #00ff88' : '0.2vh solid transparent',
                              background: activeTab === 'account' ? 'rgba(0,255,136,0.1)' : 'transparent',
                              color: activeTab === 'account' ? '#00ff88' : '#ffffff',
                              borderRadius: '2vh',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              fontSize: 'min(2.5vw, 14px)',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            👤 {user?.username || 'Account'}
                          </button>
            </div>
          </div>
          <div style={{ fontSize: 'min(2vw, 0.9rem)', color: '#888', whiteSpace: 'nowrap' }}>
            Network: Simnet | Block: 60 | API: {DEVNET_RPC.replace('http://localhost:', 'Port:')} | User: {user?.username}
          </div>
        </div>
                        </header>

                  {/* Success Message */}
                  {successMessage && (
                    <div style={{
                      background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                      color: '#000',
                      padding: '2vh',
                      textAlign: 'center',
                      fontSize: 'min(3vw, 1.1rem)',
                      fontWeight: 'bold',
                      borderRadius: '0 0 2vh 2vh',
                      margin: '0 auto',
                      maxWidth: 'min(95vw, 1200px)',
                      boxShadow: '0 4px 20px rgba(0,255,136,0.3)',
                      animation: 'slideDown 0.5s ease-out'
                    }}>
                      {successMessage}
                    </div>
                  )}
            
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
                          marginBottom: '1vh',
                          background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          textAlign: 'center',
                          lineHeight: '1.2'
                        }}>
                          Welcome back, {user?.username}! 👋
                        </h2>
                        <h3 style={{ 
                          fontSize: 'min(4vw, 1.8rem)', 
                          marginBottom: '1vh',
                          background: 'linear-gradient(45deg, #8b5cf6, #00ff88)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          textAlign: 'center',
                          lineHeight: '1.2'
                        }}>
                          Discover & License IP on Licensio
                        </h3>
                        <p style={{ 
                          textAlign: 'center', 
                          color: '#888', 
                          fontSize: 'min(2.5vw, 1rem)', 
                          marginBottom: '3vh' 
                        }}>
                          {filteredIPs.length} IP{filteredIPs.length !== 1 ? 's' : ''} available • {sampleIPs.length} total in marketplace
                        </p>
            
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

            {/* Featured Creators Section */}
            <div style={{ marginBottom: '4vh' }}>
              <h3 style={{ 
                color: '#ffffff', 
                marginBottom: '2vh', 
                fontSize: 'min(4vw, 1.8rem)',
                textAlign: 'center'
              }}>
                🌟 Featured Creators
              </h3>
              <div style={{ 
                display: 'flex',
                gap: '2vh',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}>
                {demoCreators.slice(0, 3).map((creator) => (
                  <div
                    key={creator.id}
                    onClick={() => handleShowCreatorProfile(creator)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      borderRadius: '1.5vh',
                      padding: '2vh',
                      border: '0.1vh solid rgba(139,92,246,0.3)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      minWidth: '25vh',
                      textAlign: 'center',
                      // Hover effects would be handled with CSS in a real app
                    }}
                  >
                    <div style={{
                      width: '8vh',
                      height: '8vh',
                      borderRadius: '50%',
                      background: `linear-gradient(45deg, #00ff88, #8b5cf6)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 'min(4vw, 20px)',
                      fontWeight: 'bold',
                      color: '#000',
                      margin: '0 auto 1vh auto'
                    }}>
                      {creator.avatar}
                    </div>
                    <h4 style={{ color: '#ffffff', margin: '0 0 0.5vh 0', fontSize: 'min(3vw, 14px)' }}>
                      {creator.displayName}
                    </h4>
                    <p style={{ color: '#8b5cf6', margin: '0 0 0.5vh 0', fontSize: 'min(2vw, 10px)' }}>
                      @{creator.username}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5vh', marginBottom: '0.5vh' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          style={{
                            fontSize: 'min(2vw, 10px)',
                            color: star <= creator.averageRating ? '#00ff88' : '#666'
                          }}
                        >
                          ★
                        </span>
                      ))}
                      <span style={{ color: '#ccc', fontSize: 'min(1.5vw, 8px)' }}>
                        {creator.averageRating.toFixed(1)}
                      </span>
                    </div>
                    <div style={{ color: '#666', fontSize: 'min(1.5vw, 8px)' }}>
                      {creator.totalSales} sales • {creator.totalReviews} reviews
                    </div>
                    {creator.verified && (
                      <div style={{ color: '#00ff88', fontSize: 'min(1.5vw, 8px)', marginTop: '0.5vh' }}>
                        ✓ Verified Creator
                      </div>
                    )}
                  </div>
                ))}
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
                filteredIPs.map((ip) => {
                  // Find corresponding demo work for ratings and creator info
                  const demoWork = localDemoWorks.find(work => 
                    work.title.toLowerCase().includes(ip.title.toLowerCase()) ||
                    ip.title.toLowerCase().includes(work.title.toLowerCase())
                  );
                  
                  // Get creator info for this work
                  let creator = null;
                  if (demoWork) {
                    creator = getCreatorByWork(demoWork.id);
                  } else if (ip.creatorId && ip.creatorName) {
                    // For new IPs with embedded creator info, create a creator object
                    creator = {
                      id: ip.creatorId,
                      username: ip.creatorUsername || ip.creatorName.toLowerCase().replace(/\s+/g, '_'),
                      displayName: ip.creatorName,
                      avatar: ip.creatorAvatar || '🎨',
                      bio: ip.creatorBio || 'Creative professional passionate about quality IP creation.',
                      joinDate: new Date(),
                      totalSales: 0,
                      totalRevenue: 0,
                      averageRating: 5.0,
                      totalReviews: 0,
                      verified: false,
                      specialties: [ip.type.charAt(0).toUpperCase() + ip.type.slice(1)],
                      socialLinks: {}
                    };
                  }
                  
                  return (
                    <div key={ip.id} className="marketplace-card" style={{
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
                    }}>
                      {/* Product Header with Type and Price */}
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
                      
                      {/* Product Title */}
                      <h3 style={{ margin: '0 0 1vh 0', color: '#ffffff', fontSize: 'min(3.5vw, 1.3rem)' }}>{ip.title}</h3>
                      
                      {/* Creator Info Section */}
                      {creator && (
                        <div style={{ 
                          background: 'rgba(139,92,246,0.1)', 
                          borderRadius: '1vh', 
                          padding: '1.5vh', 
                          marginBottom: '1.5vh',
                          border: '0.1vh solid rgba(139,92,246,0.3)'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1vh', marginBottom: '0.8vh' }}>
                            <div style={{
                              width: '3vh',
                              height: '3vh',
                              borderRadius: '50%',
                              background: `linear-gradient(45deg, #00ff88, #8b5cf6)`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 'min(2vw, 10px)',
                              fontWeight: 'bold',
                              color: '#000'
                            }}>
                              {creator.avatar}
                            </div>
                            <div>
                              <div style={{ color: '#ffffff', fontSize: 'min(2.5vw, 12px)', fontWeight: 'bold' }}>
                                {creator.displayName}
                              </div>
                              <div style={{ color: '#8b5cf6', fontSize: 'min(2vw, 10px)' }}>
                                @{creator.username}
                              </div>
                            </div>
                            {creator.verified && (
                              <span style={{ color: '#00ff88', fontSize: 'min(1.5vw, 8px)' }}>
                                ✓ Verified
                              </span>
                            )}
                          </div>
                          
                          {/* Creator Stats */}
                          <div style={{ display: 'flex', gap: '2vh', fontSize: 'min(1.8vw, 9px)', color: '#ccc' }}>
                            <span>{creator.totalSales} sales</span>
                            <span>{creator.totalRevenue > 1000 ? `$${(creator.totalRevenue/1000).toFixed(1)}k` : `$${creator.totalRevenue}`} revenue</span>
                            <span>{creator.averageRating.toFixed(1)}★ avg rating</span>
                          </div>
                        </div>
                      )}
                      
                      {/* Rating Display */}
                      {demoWork && (
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '1vh', 
                          marginBottom: '1vh',
                          background: 'rgba(0,255,136,0.1)',
                          padding: '1vh',
                          borderRadius: '0.8vh',
                          border: '0.1vh solid rgba(0,255,136,0.3)'
                        }}>
                          <div style={{ display: 'flex', gap: '0.2vh' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                style={{
                                  fontSize: 'min(2.5vw, 12px)',
                                  color: star <= demoWork.rating ? '#00ff88' : '#666'
                                }}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span style={{ color: '#00ff88', fontSize: 'min(2vw, 10px)', fontWeight: 'bold' }}>
                            {demoWork.rating.toFixed(1)} ({demoWork.totalReviews} reviews)
                          </span>
                        </div>
                      )}
                      
                      {/* Product Description */}
                      <p style={{ color: '#ccc', margin: '0 0 1.5vh 0', lineHeight: '1.5', fontSize: 'min(2.5vw, 14px)', flex: '1' }}>
                        {ip.description}
                      </p>
                      
                      {/* Product Tags */}
                      <div style={{ display: 'flex', gap: '1vh', marginBottom: '1.5vh', flexWrap: 'wrap' }}>
                        <span style={{ background: 'rgba(0,255,136,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#00ff88' }}>Duration: {ip.duration}</span>
                        {ip.tags.map((tag, index) => (
                          <span key={index} style={{ background: 'rgba(139,92,246,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#8b5cf6' }}>{tag}</span>
                        ))}
                      </div>
                      
                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: '1vh', marginBottom: '1vh' }}>
                        <button 
                          onClick={() => handleLicenseIP(ip)}
                          style={{
                            flex: 1,
                            padding: '1.2vh',
                            background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                            border: 'none',
                            borderRadius: '1.5vh',
                            color: '#000',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'opacity 0.3s ease',
                            fontSize: 'min(2.5vw, 14px)'
                          }} 
                          onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'} 
                          onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                        >
                          🚀 License Now
                        </button>
                        
                        {demoWork && (
                          <button 
                            onClick={() => handleShowReviews(demoWork)}
                            style={{
                              padding: '1.2vh',
                              background: 'rgba(139,92,246,0.2)',
                              border: '0.1vh solid rgba(139,92,246,0.5)',
                              borderRadius: '1.5vh',
                              color: '#8b5cf6',
                              cursor: 'pointer',
                              fontSize: 'min(2.5vw, 14px)'
                            }}
                          >
                            ⭐ Reviews
                          </button>
                        )}
                      </div>
                      
                      {/* Creator Profile Link */}
                      {creator && (
                        <div style={{ textAlign: 'center', marginTop: 'auto' }}>
                          <button
                            onClick={() => handleShowCreatorProfile(creator)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#8b5cf6',
                              cursor: 'pointer',
                              fontSize: 'min(2vw, 10px)',
                              textDecoration: 'underline',
                              padding: '0.5vh',
                              width: '100%'
                            }}
                          >
                            👤 View Full Creator Profile & Portfolio
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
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

                {/* Creator Information Section */}
                <div style={{ 
                  background: 'rgba(139,92,246,0.1)', 
                  borderRadius: '1vh', 
                  padding: '2vh', 
                  marginBottom: '2vh',
                  border: '0.1vh solid rgba(139,92,246,0.3)'
                }}>
                  <h4 style={{ color: '#8b5cf6', marginBottom: '1.5vh', fontSize: 'min(3vw, 1.1rem)' }}>👤 Creator Information</h4>
                  
                  <div style={{ marginBottom: '1.5vh' }}>
                    <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Creator Name</label>
                    <input
                      type="text"
                      placeholder="Your display name..."
                      value={newIP.creatorName || ''}
                      onChange={(e) => setNewIP(prev => ({ ...prev, creatorName: e.target.value }))}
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

                  <div style={{ marginBottom: '1.5vh' }}>
                    <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Creator Username</label>
                    <input
                      type="text"
                      placeholder="Your username..."
                      value={newIP.creatorUsername || ''}
                      onChange={(e) => setNewIP(prev => ({ ...prev, creatorUsername: e.target.value }))}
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

                  <div style={{ marginBottom: '1.5vh' }}>
                    <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Creator Avatar (Emoji)</label>
                    <input
                      type="text"
                      placeholder="🎨 (emoji character)"
                      value={newIP.creatorAvatar || ''}
                      onChange={(e) => setNewIP(prev => ({ ...prev, creatorAvatar: e.target.value }))}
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

                  <div style={{ marginBottom: '1.5vh' }}>
                    <label style={{ display: 'block', marginBottom: '0.8vh', color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Creator Bio</label>
                    <textarea
                      placeholder="Brief description about yourself..."
                      rows={2}
                      value={newIP.creatorBio || ''}
                      onChange={(e) => setNewIP(prev => ({ ...prev, creatorBio: e.target.value }))}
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
                </div>

                <button 
                  onClick={() => {
                    if (!newIP.title || !newIP.description || !newIP.price || !newIP.creatorName || !newIP.creatorUsername) {
                      setTxLog(prev => prev + '\n[Error] Please fill in all required fields including creator information before uploading')
                      return
                    }
                    
                    // Create new IP object with creator info
                    const newIPObject = {
                      id: sampleIPs.length + 1,
                      type: newIP.type as 'music' | 'art' | 'code' | 'writing',
                      title: newIP.title,
                      description: newIP.description,
                      price: parseInt(newIP.price),
                      duration: 'Unlimited',
                      tags: ['Commercial Use'],
                      licenses: 0,
                      revenue: 0,
                      // Add creator information
                      creatorId: `creator_${Date.now()}`,
                      creatorName: newIP.creatorName,
                      creatorUsername: newIP.creatorUsername,
                      creatorAvatar: newIP.creatorAvatar || '🎨',
                      creatorBio: newIP.creatorBio || 'Creative professional passionate about quality IP creation.'
                    }
                    
                    // Create demo work entry for this new IP (so it shows ratings)
                    const newDemoWork = {
                      id: `work_${Date.now()}`,
                      creatorId: newIPObject.creatorId,
                      title: newIP.title,
                      type: newIP.type,
                      description: newIP.description,
                      price: parseInt(newIP.price),
                      rating: 5.0, // New IPs start with perfect rating
                      totalReviews: 0,
                      thumbnail: '🆕', // Default thumbnail for new works
                      tags: ['New', 'Commercial Use']
                    }
                    
                    // Add to marketplace
                    setSampleIPs(prev => [...prev, newIPObject])
                    
                    // Add to demo works (so it shows creator info and ratings)
                    setLocalDemoWorks(prev => [...prev, newDemoWork])
                    
                    // Log the action
                    setTxLog(prev => prev + `\n[Success] New IP uploaded: ${newIP.title} (${newIP.type}) by ${newIP.creatorName} for ${newIP.price} STX`)
                    
                    // Reset form
                    setNewIP({ 
                      type: 'music', 
                      title: '', 
                      description: '', 
                      price: '',
                      creatorName: '',
                      creatorUsername: '',
                      creatorAvatar: '🎨',
                      creatorBio: ''
                    })
                    
                    // Show success message
                    setTxLog(prev => prev + '\n[Info] New IP is now available in the marketplace with creator profile!')
                    
                    // Show temporary success notification
                    setSuccessMessage(`🎉 "${newIP.title}" by ${newIP.creatorName} successfully uploaded to marketplace!`)
                    setTimeout(() => setSuccessMessage(null), 5000) // Hide after 5 seconds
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
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2vh' }}>
                              <h3 style={{ color: '#00ff88', margin: 0, fontSize: 'min(4vw, 1.5rem)' }}>📋 License Templates</h3>
                              <button
                                onClick={openCreateTemplateModal}
                                style={{
                                  padding: '0.8vh 1.5vh',
                                  background: '#00ff88',
                                  border: 'none',
                                  borderRadius: '1vh',
                                  color: '#000',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  fontSize: 'min(2.5vw, 12px)'
                                }}
                              >
                                ➕ New Template
                              </button>
                            </div>

                            {/* Templates List */}
                            {licenseTemplates.length > 0 ? (
                              <div style={{ marginBottom: '2vh' }}>
                                <h4 style={{ color: '#ffffff', marginBottom: '1vh', fontSize: 'min(3vw, 1.1rem)' }}>
                                  Your Templates ({licenseTemplates.length})
                                </h4>
                                {licenseTemplates.map((template) => (
                                  <div key={template.id} style={{
                                    background: 'rgba(0,0,0,0.3)',
                                    borderRadius: '1vh',
                                    padding: '1.5vh',
                                    marginBottom: '1vh',
                                    border: '0.1vh solid rgba(0,255,136,0.2)'
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5vh' }}>
                                      <span style={{ color: '#00ff88', fontWeight: 'bold', fontSize: 'min(2.5vw, 13px)' }}>
                                        {template.name}
                                      </span>
                                      <span style={{ 
                                        background: 'rgba(139,92,246,0.2)', 
                                        padding: '0.3vh 0.8vh', 
                                        borderRadius: '0.8vh', 
                                        fontSize: 'min(2vw, 10px)',
                                        color: '#8b5cf6'
                                      }}>
                                        {template.usageCount} uses
                                      </span>
                                    </div>
                                    <p style={{ color: '#ccc', margin: '0 0 0.5vh 0', fontSize: 'min(2vw, 11px)' }}>
                                      Duration: {template.duration} blocks
                                    </p>
                                    <div style={{ display: 'flex', gap: '0.5vh', flexWrap: 'wrap' }}>
                                      <button
                                        onClick={() => viewLicenseTemplate(template)}
                                        style={{
                                          padding: '0.5vh 1vh',
                                          background: '#8b5cf6',
                                          border: 'none',
                                          borderRadius: '0.5vh',
                                          color: '#ffffff',
                                          cursor: 'pointer',
                                          fontSize: 'min(2vw, 10px)'
                                        }}
                                      >
                                        👁️ View
                                      </button>
                                      <button
                                        onClick={() => editLicenseTemplate(template)}
                                        style={{
                                          padding: '0.5vh 1vh',
                                          background: '#00ff88',
                                          border: 'none',
                                          borderRadius: '0.5vh',
                                          color: '#000',
                                          cursor: 'pointer',
                                          fontSize: 'min(2vw, 10px)'
                                        }}
                                      >
                                        ✏️ Edit
                                      </button>
                                      <button
                                        onClick={() => deleteLicenseTemplate(template.id)}
                                        style={{
                                          padding: '0.5vh 1vh',
                                          background: '#ff6b6b',
                                          border: 'none',
                                          borderRadius: '0.5vh',
                                          color: '#ffffff',
                                          cursor: 'pointer',
                                          fontSize: 'min(2vw, 10px)'
                                        }}
                                      >
                                        🗑️ Delete
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div style={{
                                background: 'rgba(0,0,0,0.3)',
                                borderRadius: '1vh',
                                padding: '2vh',
                                textAlign: 'center',
                                marginBottom: '2vh'
                              }}>
                                <p style={{ color: '#888', fontSize: 'min(2.5vw, 1rem)', margin: '0 0 1vh 0' }}>
                                  No license templates created yet
                                </p>
                                <p style={{ color: '#666', fontSize: 'min(2vw, 0.9rem)', margin: 0 }}>
                                  Create your first template to get started!
                                </p>
                              </div>
                            )}

                            <div style={{ fontSize: 'min(2vw, 11px)', color: '#666', textAlign: 'center' }}>
                              Templates are stored locally and can be used for licensing
                            </div>
                          </div>
            </div>
            </div>

                                    {/* My IP Portfolio */}
                        <div style={{ marginTop: '4vh' }}>
                          <h3 style={{ color: '#ffffff', marginBottom: '2vh', fontSize: 'min(4.5vw, 1.8rem)' }}>📚 My IP Portfolio</h3>
                          
                          {/* Show uploaded IPs dynamically */}
                          {sampleIPs.filter(ip => ip.id > 4).length > 0 ? (
                            sampleIPs.filter(ip => ip.id > 4).map((ip) => (
                              <div key={ip.id} style={{
                                background: 'rgba(255,255,255,0.05)',
                                borderRadius: '2vh',
                                padding: '2.5vh',
                                border: '0.1vh solid rgba(139,92,246,0.3)',
                                marginBottom: '2vh'
                              }}>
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
                                  <span style={{ color: '#00ff88', fontSize: 'min(3vw, 1.2rem)', fontWeight: 'bold' }}>{ip.title}</span>
                                </div>
                                <p style={{ color: '#ccc', margin: '0 0 1.5vh 0', fontSize: 'min(2.5vw, 14px)' }}>{ip.description}</p>
                                <div style={{ display: 'flex', gap: '1vh', marginBottom: '1.5vh', flexWrap: 'wrap' }}>
                                  <span style={{ background: 'rgba(0,255,136,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#00ff88' }}>Price: ${ip.price}</span>
                                  <span style={{ background: 'rgba(139,92,246,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#8b5cf6' }}>Licenses: {ip.licenses}</span>
                                  <span style={{ background: 'rgba(255,107,107,0.2)', padding: '0.3vh 1vh', borderRadius: '1vh', fontSize: 'min(2.5vw, 12px)', color: '#ff6b6b' }}>Revenue: ${ip.revenue}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '1vh', flexWrap: 'wrap' }}>
                                  <button 
                                    onClick={() => {
                                      setTxLog(prev => prev + `\n[Edit IP] Opening edit form for: ${ip.title}`)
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
                                      setTxLog(prev => prev + `\n[Analytics] Viewing analytics for: ${ip.title} - Licenses: ${ip.licenses}, Revenue: $${ip.revenue}`)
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
                                  <button 
                                    onClick={() => {
                                      // Remove IP from marketplace
                                      setSampleIPs(prev => prev.filter(item => item.id !== ip.id))
                                      setTxLog(prev => prev + `\n[Remove IP] Removed ${ip.title} from marketplace`)
                                    }}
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
                                    Remove
                                  </button>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div style={{
                              background: 'rgba(255,255,255,0.05)',
                              borderRadius: '2vh',
                              padding: '2.5vh',
                              border: '0.1vh solid rgba(139,92,246,0.3)',
                              textAlign: 'center'
                            }}>
                              <p style={{ color: '#888', fontSize: 'min(3vw, 1.2rem)' }}>No IPs uploaded yet</p>
                              <p style={{ color: '#666', fontSize: 'min(2.5vw, 1rem)' }}>Upload your first IP using the form above!</p>
                            </div>
                          )}
                        </div>
          </div>
        )}

        {/* Admin Tab */}
        {activeTab === 'admin' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ 
              fontSize: 'min(6vw, 2.5rem)', 
              marginBottom: '2vh',
              background: 'linear-gradient(45deg, #ff6b6b, #00ff88)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textAlign: 'center',
              lineHeight: '1.2'
            }}>
              Licensio System Administration
            </h2>
            
            {/* System Status Instructions */}
            <div style={{
              background: 'rgba(0,255,136,0.1)',
              borderRadius: '1.5vh',
              padding: '2vh',
              marginBottom: '3vh',
              border: '0.1vh solid rgba(0,255,136,0.3)',
              textAlign: 'center'
            }}>
              <h4 style={{ color: '#00ff88', margin: '0 0 1vh 0', fontSize: 'min(3vw, 1.1rem)' }}>
                🚀 System Status Check
              </h4>
              <p style={{ color: '#ccc', margin: '0 0 1vh 0', fontSize: 'min(2.5vw, 13px)' }}>
                Use the buttons below to check system health and perform blockchain operations
              </p>
              <div style={{ 
                display: 'flex', 
                gap: '1vh', 
                justifyContent: 'center', 
                flexWrap: 'wrap',
                fontSize: 'min(2vw, 11px)'
              }}>
                <span style={{ color: '#00ff88' }}>✅ Check Signer Status</span>
                <span style={{ color: '#8b5cf6' }}>🌐 Test Simnet Connection</span>
                <span style={{ color: '#ff6b6b' }}>📈 Check Token Count</span>
              </div>
            </div>
            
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
                    setTxLog((prev) => prev + '\n[Info] Checking signer server status...');
                    
                    try {
                      const controller = new AbortController();
                      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
                      
                      const r = await fetch(`${SIGNER_URL}/info`, { 
                        signal: controller.signal 
                      });
                      
                      clearTimeout(timeoutId);
                      
                      if (!r.ok) {
                        throw new Error(`HTTP ${r.status}: ${r.statusText}`);
                      }
                      
                      const j = await r.json();
                      setTxLog((prev) => prev + '\n[Success] Signer server is running: ' + JSON.stringify(j));
                    } catch (e: any) {
                      const errorMsg = e?.message || String(e);
                      if (errorMsg.includes('abort')) {
                        setTxLog((prev) => prev + '\n[Error] Signer server connection timeout - server may not be running');
                        setError('Signer server connection timeout. Please start the server with: cd server && npm run dev');
                      } else if (errorMsg.includes('fetch')) {
                        setTxLog((prev) => prev + '\n[Error] Cannot connect to signer server - server is not running');
                        setError('Signer server is not running. Please start it with: cd server && npm run dev');
                      } else {
                        setTxLog((prev) => prev + '\n[Error] Signer server error: ' + errorMsg);
                        setError('Signer server error: ' + errorMsg);
                      }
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
                    setTxLog((prev) => prev + '\n[Info] Testing Clarinet Simnet connection...');
                    
                    try {
                      const controller = new AbortController();
                      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
                      
                      const r = await fetch(`${DEVNET_RPC}/v2/info`, { 
                        signal: controller.signal 
                      });
                      
                      clearTimeout(timeoutId);
                      
                      if (!r.ok) {
                        throw new Error(`HTTP ${r.status}: ${r.statusText}`);
                      }
                      
                      const j = await r.json();
                      setTxLog((prev) => prev + '\n[Success] Simnet connection successful: ' + JSON.stringify(j));
                    } catch (e: any) {
                      const errorMsg = e?.message || String(e);
                      if (errorMsg.includes('abort')) {
                        setTxLog((prev) => prev + '\n[Error] Simnet connection timeout - Clarinet may not be running');
                        setError('Simnet connection timeout. Please start Clarinet with: clarinet console');
                      } else if (errorMsg.includes('fetch')) {
                        setTxLog((prev) => prev + '\n[Error] Cannot connect to Simnet - Clarinet is not running');
                        setError('Clarinet Simnet is not running. Please start it with: clarinet console');
                      } else {
                        setTxLog((prev) => prev + `\n[Error] Simnet connection failed: ${errorMsg}`);
                        setError(`Simnet connection failed: ${errorMsg}`);
                      }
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
                  setTxLog((prev) => prev + '\n[Info] Attempting to register work via signer server...');
                  
                  try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout for blockchain tx
                    
                    const r = await fetch(`${SIGNER_URL}/register-work`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ uri: 'ipfs://demo-cid' }),
                      signal: controller.signal
                    });
                    
                    clearTimeout(timeoutId);
                    
                    if (!r.ok) {
                      const errorText = await r.text();
                      throw new Error(`HTTP ${r.status}: ${r.statusText} - ${errorText}`);
                    }
                    
                    const j = await r.json();
                    setTxLog((prev) => prev + '\n[Success] Work registered successfully: ' + JSON.stringify(j));
                    
                    // Show success message
                    setSuccessMessage('🎨 Work registered successfully on blockchain!');
                    setTimeout(() => setSuccessMessage(null), 5000);
                    
                  } catch (e: any) {
                    const errorMsg = e?.message || String(e);
                    if (errorMsg.includes('abort')) {
                      setTxLog((prev) => prev + '\n[Error] Work registration timeout - check signer server and network');
                      setError('Work registration timeout. Please check signer server and network connection.');
                    } else if (errorMsg.includes('fetch')) {
                      setTxLog((prev) => prev + '\n[Error] Cannot connect to signer server - server is not running');
                      setError('Signer server is not running. Please start it with: cd server && npm run dev');
                    } else {
                      setTxLog((prev) => prev + '\n[Error] Work registration failed: ' + errorMsg);
                      setError('Work registration failed: ' + errorMsg);
                    }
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
                  setTxLog((prev) => prev + '\n[Info] Attempting to create license template via signer server...');
                  
                  try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout for blockchain tx
                    
                    const r = await fetch(`${SIGNER_URL}/create-template`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ price: 1000, duration: 144, terms: 'weekly use rights' }),
                      signal: controller.signal
                    });
                    
                    clearTimeout(timeoutId);
                    
                    if (!r.ok) {
                      const errorText = await r.text();
                      throw new Error(`HTTP ${r.status}: ${r.statusText} - ${errorText}`);
                    }
                    
                    const j = await r.json();
                    setTxLog((prev) => prev + '\n[Success] License template created successfully: ' + JSON.stringify(j));
                    
                    // Show success message
                    setSuccessMessage('📋 License template created successfully on blockchain!');
                    setTimeout(() => setSuccessMessage(null), 5000);
                    
                  } catch (e: any) {
                    const errorMsg = e?.message || String(e);
                    if (errorMsg.includes('abort')) {
                      setTxLog((prev) => prev + '\n[Error] Template creation timeout - check signer server and network');
                      setError('Template creation timeout. Please check signer server and network connection.');
                    } else if (errorMsg.includes('fetch')) {
                      setTxLog((prev) => prev + '\n[Error] Cannot connect to signer server - server is not running');
                      setError('Signer server is not running. Please start it with: cd server && npm run dev');
                    } else {
                      setTxLog((prev) => prev + '\n[Error] Template creation failed: ' + errorMsg);
                      setError('Template creation failed: ' + errorMsg);
                    }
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
                  setTxLog((prev) => prev + '\n[Info] Attempting to purchase license via signer server...');
                  
                  try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout for blockchain tx
                    
                    const r = await fetch(`${SIGNER_URL}/purchase`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ templateId: 1, workId: 1, uri: 'license://u1' }),
                      signal: controller.signal
                    });
                    
                    clearTimeout(timeoutId);
                    
                    if (!r.ok) {
                      const errorText = await r.text();
                      throw new Error(`HTTP ${r.status}: ${r.statusText} - ${errorText}`);
                    }
                    
                    const j = await r.json();
                    setTxLog((prev) => prev + '\n[Success] License purchased successfully: ' + JSON.stringify(j));
                    
                    // Show success message
                    setSuccessMessage('🛒 License purchased successfully on blockchain!');
                    setTimeout(() => setSuccessMessage(null), 5000);
                    
                  } catch (e: any) {
                    const errorMsg = e?.message || String(e);
                    if (errorMsg.includes('abort')) {
                      setTxLog((prev) => prev + '\n[Error] License purchase timeout - check signer server and network');
                      setError('License purchase timeout. Please check signer server and network connection.');
                    } else if (errorMsg.includes('fetch')) {
                      setTxLog((prev) => prev + '\n[Error] Cannot connect to signer server - server is not running');
                      setError('Signer server is not running. Please start it with: cd server && npm run dev');
                    } else {
                      setTxLog((prev) => prev + '\n[Error] License purchase failed: ' + errorMsg);
                      setError('License purchase failed: ' + errorMsg);
                    }
                  }
                }}>
                  🛒 Purchase License
                </button>
              </div>
              
              {/* Troubleshooting Guide */}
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
                <h3 style={{ color: '#8b5cf6', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>🔧 Troubleshooting</h3>
                
                <div style={{ marginBottom: '2vh' }}>
                  <h4 style={{ color: '#00ff88', marginBottom: '1vh', fontSize: 'min(3vw, 1.1rem)' }}>Common Issues & Solutions</h4>
                  
                  <div style={{ marginBottom: '1.5vh' }}>
                    <span style={{ color: '#ff6b6b', fontWeight: 'bold' }}>❌ Signer Server Not Running:</span>
                    <p style={{ color: '#ccc', margin: '0.5vh 0 0 0', fontSize: 'min(2.5vw, 12px)' }}>
                      Run: <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2vh 0.5vh', borderRadius: '0.3vh' }}>cd server && npm run dev</code>
                    </p>
                  </div>
                  
                  <div style={{ marginBottom: '1.5vh' }}>
                    <span style={{ color: '#ff6b6b', fontWeight: 'bold' }}>❌ Clarinet Not Running:</span>
                    <p style={{ color: '#ccc', margin: '0.5vh 0 0 0', fontSize: 'min(2.5vw, 12px)' }}>
                      Run: <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2vh 0.5vh', borderRadius: '0.3vh' }}>clarinet console</code>
                    </p>
                  </div>
                  
                  <div style={{ marginBottom: '1.5vh' }}>
                    <span style={{ color: '#ff6b6b', fontWeight: 'bold' }}>❌ Contract Not Deployed:</span>
                    <p style={{ color: '#ccc', margin: '0.5vh 0 0 0', fontSize: 'min(2.5vw, 12px)' }}>
                      Run: <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2vh 0.5vh', borderRadius: '0.3vh' }}>clarinet deploy</code>
                    </p>
                  </div>
                </div>
                
                <div style={{ fontSize: 'min(2vw, 11px)', color: '#666', textAlign: 'center' }}>
                  💡 Check the transaction log below for detailed error messages and status updates
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Account Settings Tab */}
        {activeTab === 'account' && (
          <AccountSettings 
            user={user}
            onUserUpdate={handleUserUpdate}
            onSignOut={handleSignOut}
          />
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

                  {/* License Template Modal */}
                  {templateModalOpen && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.8)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      zIndex: 1000,
                      padding: '2vh'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
                        borderRadius: '2vh',
                        padding: '4vh',
                        maxWidth: 'min(90vw, 600px)',
                        width: '100%',
                        border: '0.2vh solid #00ff88',
                        position: 'relative'
                      }}>
                        {/* Close button */}
                        <button
                          onClick={closeTemplateModal}
                          style={{
                            position: 'absolute',
                            top: '2vh',
                            right: '2vh',
                            background: 'none',
                            border: 'none',
                            color: '#888',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            padding: '0.5vh'
                          }}
                        >
                          ✕
                        </button>

                        <h3 style={{
                          color: '#00ff88',
                          fontSize: 'min(4vw, 1.5rem)',
                          marginBottom: '2vh',
                          textAlign: 'center'
                        }}>
                          {templateModalMode === 'create' && '📋 Create New License Template'}
                          {templateModalMode === 'edit' && '✏️ Edit License Template'}
                          {templateModalMode === 'view' && '👁️ View License Template'}
                        </h3>

                        {/* Template Form */}
                        {(templateModalMode === 'create' || templateModalMode === 'edit') && (
                          <div style={{ marginBottom: '3vh' }}>
                            <div style={{ marginBottom: '2vh' }}>
                              <label style={{ display: 'block', marginBottom: '0.8vh', color: '#8b5cf6', fontSize: 'min(2.5vw, 14px)' }}>
                                Template Name
                              </label>
                              <input
                                type="text"
                                placeholder="e.g., Commercial License, Educational Use, Personal License"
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
                              <label style={{ display: 'block', marginBottom: '0.8vh', color: '#8b5cf6', fontSize: 'min(2.5vw, 14px)' }}>
                                Duration (blocks)
                              </label>
                              <input
                                type="number"
                                placeholder="144 (1 day), 1008 (1 week), 4320 (1 month)"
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
                              <div style={{ fontSize: 'min(2vw, 11px)', color: '#666', marginTop: '0.5vh' }}>
                                💡 144 blocks ≈ 1 day, 1008 blocks ≈ 1 week, 4320 blocks ≈ 1 month
                              </div>
                            </div>

                            <div style={{ marginBottom: '2vh' }}>
                              <label style={{ display: 'block', marginBottom: '0.8vh', color: '#8b5cf6', fontSize: 'min(2.5vw, 14px)' }}>
                                License Terms & Conditions
                              </label>
                              <textarea
                                placeholder="Describe the terms, restrictions, and conditions for this license type..."
                                rows={4}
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
                              onClick={templateModalMode === 'create' ? createLicenseTemplate : updateLicenseTemplate}
                              style={{
                                width: '100%',
                                padding: '1.5vh',
                                background: templateModalMode === 'create' 
                                  ? 'linear-gradient(45deg, #00ff88, #8b5cf6)' 
                                  : 'linear-gradient(45deg, #8b5cf6, #00ff88)',
                                border: 'none',
                                borderRadius: '1.5vh',
                                color: '#000',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: 'min(3vw, 16px)'
                              }}
                            >
                              {templateModalMode === 'create' ? '✨ Create Template' : '💾 Update Template'}
                            </button>
                          </div>
                        )}

                        {/* Template View */}
                        {templateModalMode === 'view' && editingTemplate && (
                          <div style={{ marginBottom: '3vh' }}>
                            <div style={{
                              background: 'rgba(255,255,255,0.05)',
                              borderRadius: '1.5vh',
                              padding: '2vh',
                              marginBottom: '2vh'
                            }}>
                              <h4 style={{ color: '#ffffff', marginBottom: '1vh', fontSize: 'min(3.5vw, 1.3rem)' }}>
                                {editingTemplate.name}
                              </h4>
                              
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1vh' }}>
                                <span style={{ color: '#00ff88', fontWeight: 'bold' }}>
                                  Duration: {editingTemplate.duration} blocks
                                </span>
                                <span style={{ 
                                  background: 'rgba(139,92,246,0.2)', 
                                  padding: '0.5vh 1vh', 
                                  borderRadius: '1vh', 
                                  fontSize: 'min(2.5vw, 12px)',
                                  color: '#8b5cf6'
                                }}>
                                  {editingTemplate.usageCount} uses
                                </span>
                              </div>
                              
                              <div style={{ marginBottom: '1vh' }}>
                                <span style={{ color: '#8b5cf6', fontSize: 'min(2.5vw, 12px)' }}>Terms:</span>
                                <p style={{ color: '#ccc', margin: '0.5vh 0 0 0', lineHeight: '1.4' }}>
                                  {editingTemplate.terms}
                                </p>
                              </div>
                              
                              <div style={{ fontSize: 'min(2vw, 11px)', color: '#666' }}>
                                Created: {editingTemplate.createdAt.toLocaleDateString()}
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1vh' }}>
                              <button
                                onClick={() => editLicenseTemplate(editingTemplate)}
                                style={{
                                  flex: 1,
                                  padding: '1.2vh',
                                  background: '#00ff88',
                                  border: 'none',
                                  borderRadius: '1vh',
                                  color: '#000',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  fontSize: 'min(2.5vw, 14px)'
                                }}
                              >
                                ✏️ Edit Template
                              </button>
                              <button
                                onClick={() => deleteLicenseTemplate(editingTemplate.id)}
                                style={{
                                  flex: 1,
                                  padding: '1.2vh',
                                  background: '#ff6b6b',
                                  border: 'none',
                                  borderRadius: '1vh',
                                  color: '#ffffff',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  fontSize: 'min(2.5vw, 14px)'
                                }}
                              >
                                🗑️ Delete Template
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* License Modal */}
                  {licenseModalOpen && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.8)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      zIndex: 1000,
                      padding: '2vh'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
                        borderRadius: '2vh',
                        padding: '4vh',
                        maxWidth: 'min(90vw, 500px)',
                        width: '100%',
                        border: '0.2vh solid #00ff88',
                        position: 'relative'
                      }}>
                        {/* Close button */}
                        <button
                          onClick={closeLicenseModal}
                          style={{
                            position: 'absolute',
                            top: '2vh',
                            right: '2vh',
                            background: 'none',
                            border: 'none',
                            color: '#888',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            padding: '0.5vh'
                          }}
                        >
                          ✕
                        </button>

                        <h3 style={{
                          color: '#00ff88',
                          fontSize: 'min(4vw, 1.5rem)',
                          marginBottom: '2vh',
                          textAlign: 'center'
                        }}>
                          🚀 License IP
                        </h3>

                        {licensingIP && (
                          <div style={{ marginBottom: '3vh' }}>
                            <div style={{
                              background: 'rgba(255,255,255,0.05)',
                              borderRadius: '1.5vh',
                              padding: '2vh',
                              marginBottom: '2vh'
                            }}>
                              <h4 style={{ color: '#ffffff', marginBottom: '1vh' }}>{licensingIP.title}</h4>
                              <p style={{ color: '#ccc', fontSize: 'min(2.5vw, 14px)', marginBottom: '1vh' }}>{licensingIP.description}</p>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: '#00ff88', fontWeight: 'bold' }}>Price: ${licensingIP.price} STX</span>
                                <span style={{ 
                                  background: licensingIP.type === 'music' ? '#8b5cf6' : 
                                             licensingIP.type === 'art' ? '#00ff88' : 
                                             licensingIP.type === 'code' ? '#ff6b6b' : '#8b5cf6', 
                                  padding: '0.5vh 1vh', 
                                  borderRadius: '1vh', 
                                  fontSize: 'min(2.5vw, 12px)' 
                                }}>
                                  {licensingIP.type === 'music' ? '🎵 Music' : 
                                   licensingIP.type === 'art' ? '🎨 Art' : 
                                   licensingIP.type === 'code' ? '💻 Code' : '✍️ Writing'}
                                </span>
                              </div>
                            </div>

                            {/* License Template Selection */}
                            {licenseTemplates.length > 0 && (
                              <div style={{ marginBottom: '2vh' }}>
                                <label style={{ 
                                  display: 'block', 
                                  marginBottom: '0.8vh', 
                                  color: '#8b5cf6', 
                                  fontSize: 'min(2.5vw, 14px)' 
                                }}>
                                  📋 Select License Template (Optional)
                                </label>
                                <select
                                  onChange={(e) => {
                                    const selectedId = parseInt(e.target.value);
                                    const template = licenseTemplates.find(t => t.id === selectedId);
                                    setLicensingIP((prev: any) => ({ ...prev, selectedTemplate: template }));
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '1vh',
                                    borderRadius: '0.8vh',
                                    border: '0.2vh solid #8b5cf6',
                                    background: 'rgba(0,0,0,0.7)',
                                    color: '#ffffff',
                                    fontSize: 'min(2.5vw, 13px)',
                                    boxSizing: 'border-box'
                                  }}
                                >
                                  <option value="">No template (Standard license)</option>
                                  {licenseTemplates.map((template) => (
                                    <option key={template.id} value={template.id}>
                                      {template.name} - {template.duration} blocks
                                    </option>
                                  ))}
                                </select>
                                {licensingIP.selectedTemplate && (
                                  <div style={{
                                    background: 'rgba(139,92,246,0.1)',
                                    borderRadius: '0.8vh',
                                    padding: '1vh',
                                    marginTop: '1vh',
                                    border: '0.1vh solid rgba(139,92,246,0.3)'
                                  }}>
                                    <p style={{ color: '#8b5cf6', margin: '0 0 0.5vh 0', fontSize: 'min(2vw, 11px)' }}>
                                      <strong>Selected Template:</strong> {licensingIP.selectedTemplate.name}
                                    </p>
                                    <p style={{ color: '#ccc', margin: '0 0 0.5vh 0', fontSize: 'min(2vw, 11px)' }}>
                                      Duration: {licensingIP.selectedTemplate.duration} blocks
                                    </p>
                                    <p style={{ color: '#ccc', margin: 0, fontSize: 'min(2vw, 11px)' }}>
                                      Terms: {licensingIP.selectedTemplate.terms}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Transaction Status */}
                            {transactionStatus === 'idle' && (
                              <div style={{ textAlign: 'center' }}>
                                <p style={{ color: '#888', marginBottom: '2vh' }}>
                                  Click "Purchase License" to complete your transaction
                                </p>
                                <button
                                  onClick={executeLicenseTransaction}
                                  style={{
                                    padding: '1.5vh 3vh',
                                    background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                                    border: 'none',
                                    borderRadius: '1.5vh',
                                    color: '#000',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontSize: 'min(3vw, 16px)',
                                    width: '100%'
                                  }}
                                >
                                  💳 Purchase License
                                </button>
                              </div>
                            )}

                            {transactionStatus === 'pending' && (
                              <div style={{ textAlign: 'center' }}>
                                <div style={{
                                  width: '4vh',
                                  height: '4vh',
                                  border: '0.3vh solid #00ff88',
                                  borderTop: '0.3vh solid transparent',
                                  borderRadius: '50%',
                                  animation: 'spin 1s linear infinite',
                                  margin: '0 auto 2vh auto'
                                }}></div>
                                <p style={{ color: '#00ff88', marginBottom: '1vh' }}>
                                  Processing transaction...
                                </p>
                                <p style={{ color: '#888', fontSize: 'min(2.5vw, 14px)' }}>
                                  Please wait while we confirm your purchase on the blockchain
                                </p>
                              </div>
                            )}

                            {transactionStatus === 'success' && (
                              <div style={{ textAlign: 'center' }}>
                                <div style={{
                                  width: '6vh',
                                  height: '6vh',
                                  background: '#00ff88',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  margin: '0 auto 2vh auto',
                                  fontSize: '2rem'
                                }}>
                                  ✅
                                </div>
                                <h4 style={{ color: '#00ff88', marginBottom: '1vh' }}>
                                  License Purchased Successfully!
                                </h4>
                                <p style={{ color: '#ccc', marginBottom: '2vh' }}>
                                  You now have the rights to use this IP according to the license terms.
                                </p>
                                {transactionHash && (
                                  <div style={{
                                    background: 'rgba(0,255,136,0.1)',
                                    borderRadius: '1vh',
                                    padding: '1vh',
                                    marginBottom: '2vh',
                                    wordBreak: 'break-all'
                                  }}>
                                    <p style={{ color: '#00ff88', fontSize: 'min(2.5vw, 12px)', margin: '0 0 0.5vh 0' }}>
                                      Transaction Hash:
                                    </p>
                                    <p style={{ color: '#ccc', fontSize: 'min(2.5vw, 11px)', margin: 0 }}>
                                      {transactionHash}
                                    </p>
                                  </div>
                                )}
                                <button
                                  onClick={closeLicenseModal}
                                  style={{
                                    padding: '1.5vh 3vh',
                                    background: '#8b5cf6',
                                    border: 'none',
                                    borderRadius: '1.5vh',
                                    color: '#ffffff',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontSize: 'min(3vw, 16px)',
                                    width: '100%'
                                  }}
                                >
                                  🎉 Close
                                </button>
                              </div>
                            )}

                            {transactionStatus === 'failed' && (
                              <div style={{ textAlign: 'center' }}>
                                <div style={{
                                  width: '6vh',
                                  height: '6vh',
                                  background: '#ff6b6b',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  margin: '0 auto 2vh auto',
                                  fontSize: '2rem'
                                }}>
                                  ❌
                                </div>
                                <h4 style={{ color: '#ff6b6b', marginBottom: '1vh' }}>
                                  Transaction Failed
                                </h4>
                                <p style={{ color: '#ccc', marginBottom: '2vh' }}>
                                  Your license purchase could not be completed. Please try again.
                                </p>
                                <div style={{ display: 'flex', gap: '1vh' }}>
                                  <button
                                    onClick={executeLicenseTransaction}
                                    style={{
                                      padding: '1.5vh 3vh',
                                      background: '#00ff88',
                                      border: 'none',
                                      borderRadius: '1.5vh',
                                      color: '#000',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      fontSize: 'min(3vw, 16px)',
                                      flex: 1
                                    }}
                                  >
                                    🔄 Retry
                                  </button>
                                  <button
                                    onClick={closeLicenseModal}
                                    style={{
                                      padding: '1.5vh 3vh',
                                      background: '#ff6b6b',
                                      border: 'none',
                                      borderRadius: '1.5vh',
                                      color: '#ffffff',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      fontSize: 'min(3vw, 16px)',
                                      flex: 1
                                    }}
                                  >
                                    ❌ Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Review System Modal */}
                  {showReviews && selectedProduct && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.8)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      zIndex: 1000,
                      padding: '2vh'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
                        borderRadius: '2vh',
                        padding: '3vh',
                        maxWidth: 'min(95vw, 800px)',
                        width: '100%',
                        maxHeight: '90vh',
                        border: '0.2vh solid #8b5cf6',
                        position: 'relative',
                        overflow: 'auto'
                      }}>
                        {/* Close button */}
                        <button
                          onClick={() => setShowReviews(false)}
                          style={{
                            position: 'absolute',
                            top: '2vh',
                            right: '2vh',
                            background: 'none',
                            border: 'none',
                            color: '#888',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            padding: '0.5vh',
                            zIndex: 1
                          }}
                        >
                          ✕
                        </button>

                        <ReviewSystem
                          productId={selectedProduct.id}
                          productName={selectedProduct.title}
                          onReviewSubmit={handleReviewSubmit}
                          reviews={getReviewsByProduct(selectedProduct.id)}
                          canReview={true}
                        />
                      </div>
                    </div>
                  )}

                  {/* Creator Profile Modal */}
                  {showCreatorProfile && selectedCreator && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.8)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      zIndex: 1000,
                      padding: '2vh'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
                        borderRadius: '2vh',
                        padding: '3vh',
                        maxWidth: 'min(95vw, 900px)',
                        width: '100%',
                        maxHeight: '90vh',
                        border: '0.2vh solid #00ff88',
                        position: 'relative',
                        overflow: 'auto'
                      }}>
                        {/* Close button */}
                        <button
                          onClick={() => setShowCreatorProfile(false)}
                          style={{
                            position: 'absolute',
                            top: '2vh',
                            right: '2vh',
                            background: 'none',
                            border: 'none',
                            color: '#888',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            padding: '0.5vh',
                            zIndex: 1
                          }}
                        >
                          ✕
                        </button>

                        <CreatorProfile
                          creator={selectedCreator}
                          works={getWorksByCreator(selectedCreator.id)}
                          onWorkClick={handleWorkClick}
                          onContactCreator={handleContactCreator}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            }

export default App