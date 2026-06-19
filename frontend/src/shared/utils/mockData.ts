// Static sample data for development and testing

export const mockProjects = [
  {
    id: '1',
    name: 'Downtown Office Complex',
    code: 'DOC-2024',
    location: 'Cairo, Egypt',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Residential Tower A',
    code: 'RTA-2024',
    location: 'Alexandria, Egypt',
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-02-01T10:00:00Z',
  },
  {
    id: '3',
    name: 'Shopping Mall Renovation',
    code: 'SMR-2024',
    location: 'Giza, Egypt',
    created_at: '2024-03-01T10:00:00Z',
    updated_at: '2024-03-01T10:00:00Z',
  },
];

export const mockTrades = [
  {
    id: '1',
    name: 'Concrete Works',
    category: 'Construction',
    description: 'All concrete related construction work',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'Steel Works',
    category: 'Construction',
    description: 'Structural steel and reinforcement',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '3',
    name: 'Electrical Works',
    category: 'MEP',
    description: 'Electrical installations and wiring',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '4',
    name: 'Plumbing Works',
    category: 'MEP',
    description: 'Water supply and drainage systems',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
];

export const mockTradeItems = [
  // Concrete Works
  {
    id: '1',
    trade_id: '1',
    name: 'Ready Mix Concrete C25',
    unit: 'm³',
    description: 'Standard concrete grade C25',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '2',
    trade_id: '1',
    name: 'Concrete Pumping',
    unit: 'm³',
    description: 'Concrete pumping service',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  // Steel Works
  {
    id: '3',
    trade_id: '2',
    name: 'Steel Reinforcement',
    unit: 'ton',
    description: 'Steel bars for reinforcement',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '4',
    trade_id: '2',
    name: 'Structural Steel Beams',
    unit: 'ton',
    description: 'I-beam structural steel',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  // Electrical Works
  {
    id: '5',
    trade_id: '3',
    name: 'Electrical Cable 2.5mm',
    unit: 'm',
    description: '2.5mm electrical cable',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '6',
    trade_id: '3',
    name: 'Circuit Breaker 20A',
    unit: 'piece',
    description: '20 amp circuit breaker',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
];

export const mockSubcontractors = [
  {
    id: '1',
    company_name: 'Elite Construction Co.',
    representative_name: 'Ahmed Mohamed',
    contact_person: 'Ahmed Mohamed',
    phone: '+20 10 1234 5678',
    email: 'ahmed@elite-construction.com',
    address: '123 Construction St, Cairo',
    commercial_registration: 'CR-12345',
    tax_card_no: 'TC-98765',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '2',
    company_name: 'Modern Steel Works',
    representative_name: 'Sarah Hassan',
    contact_person: 'Sarah Hassan',
    phone: '+20 10 9876 5432',
    email: 'sarah@modernsteel.com',
    address: '456 Industrial Ave, Alexandria',
    commercial_registration: 'CR-67890',
    tax_card_no: 'TC-54321',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '3',
    company_name: 'Power Electric Solutions',
    representative_name: 'Omar Ali',
    contact_person: 'Omar Ali',
    phone: '+20 10 5555 1234',
    email: 'omar@powerelectric.com',
    address: '789 Electric Blvd, Giza',
    commercial_registration: 'CR-11111',
    tax_card_no: 'TC-22222',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
];

export const mockSubcontracts = [
  {
    id: '1',
    contract_number: 'SC-2024-001',
    project_id: '1',
    subcontractor_id: '1',
    status: 'active',
    total_value: 250000.00,
    start_date: '2024-02-01',
    end_date: '2024-08-01',
    description: 'Concrete works for foundation and structure',
    pdf_url: null,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    contract_number: 'SC-2024-002',
    project_id: '1',
    subcontractor_id: '2',
    status: 'active',
    total_value: 180000.00,
    start_date: '2024-03-01',
    end_date: '2024-09-01',
    description: 'Steel reinforcement and structural work',
    pdf_url: null,
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-02-01T10:00:00Z',
  },
  {
    id: '3',
    contract_number: 'SC-2024-003',
    project_id: '2',
    subcontractor_id: '3',
    status: 'pending',
    total_value: 120000.00,
    start_date: '2024-04-01',
    end_date: '2024-10-01',
    description: 'Electrical installations for residential tower',
    pdf_url: null,
    created_at: '2024-03-01T10:00:00Z',
    updated_at: '2024-03-01T10:00:00Z',
  },
];

export const mockSubcontractTradeItems = [
  // Contract 1 - Concrete works
  {
    id: '1',
    subcontract_id: '1',
    trade_item_id: '1',
    quantity: 500,
    unit_price: 400.00,
    total_price: 200000.00,
    wastage_percentage: 5,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    subcontract_id: '1',
    trade_item_id: '2',
    quantity: 500,
    unit_price: 100.00,
    total_price: 50000.00,
    wastage_percentage: 0,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  // Contract 2 - Steel works
  {
    id: '3',
    subcontract_id: '2',
    trade_item_id: '3',
    quantity: 50,
    unit_price: 2800.00,
    total_price: 140000.00,
    wastage_percentage: 10,
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-02-01T10:00:00Z',
  },
  {
    id: '4',
    subcontract_id: '2',
    trade_item_id: '4',
    quantity: 20,
    unit_price: 2000.00,
    total_price: 40000.00,
    wastage_percentage: 5,
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-02-01T10:00:00Z',
  },
];

export const mockResponsibilities = [
  {
    id: '1',
    name: 'Material Supply',
    description: 'Supply all required materials',
    category: 'Materials',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'Labor Provision',
    description: 'Provide skilled labor force',
    category: 'Labor',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '3',
    name: 'Quality Control',
    description: 'Ensure quality standards compliance',
    category: 'Quality',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '4',
    name: 'Safety Management',
    description: 'Implement safety protocols',
    category: 'Safety',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
];

export const mockUsers = [
  {
    id: '1',
    email: 'admin@company.com',
    full_name: 'System Administrator',
    role: 'admin',
    company: 'Construction Co.',
    phone: '+20 10 1111 1111',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
  {
    id: '2',
    email: 'manager@company.com',
    full_name: 'Project Manager',
    role: 'manager',
    company: 'Construction Co.',
    phone: '+20 10 2222 2222',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-01T10:00:00Z',
  },
];

// Reports mock data
export const generateMockReportData = (months: string[], quarters: string[]) => {
  const mockData = [];
  
  // Generate data for each month
  months.forEach((month, monthIndex) => {
    quarters.forEach((quarter, quarterIndex) => {
      mockData.push({
        id: `report-${monthIndex}-${quarterIndex}`,
        month,
        quarter,
        project: mockProjects[monthIndex % mockProjects.length].name,
        subcontractor: mockSubcontractors[quarterIndex % mockSubcontractors.length].company_name,
        contract_value: Math.floor(Math.random() * 300000) + 100000,
        completed_percentage: Math.floor(Math.random() * 100),
        paid_amount: Math.floor(Math.random() * 200000) + 50000,
        remaining_amount: Math.floor(Math.random() * 100000) + 20000,
        trade: mockTrades[monthIndex % mockTrades.length].name,
        status: ['completed', 'in_progress', 'pending'][Math.floor(Math.random() * 3)],
        created_at: `2024-${String(monthIndex + 1).padStart(2, '0')}-15T10:00:00Z`,
      });
    });
  });
  
  return mockData;
};

// Check if we should use mock data (when API is not available)
export const shouldUseMockData = async (): Promise<boolean> => {
  try {
    // Try to ping the API with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return !response.ok;
  } catch (error) {
    // API not available, use mock data
    return true;
  }
};