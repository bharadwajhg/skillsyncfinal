
export enum UserRole {
  BUSINESS = 'BUSINESS',
  FREELANCER = 'FREELANCER',
  GUEST = 'GUEST',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  verified?: boolean; // For Trust
  walletBalance?: number; // For Financial Engine
  escrowBalance?: number; // For Financial Security
  skills?: string[]; // For AI Matching
  experienceYears?: number; // For Skill Score
}

export interface Task {
  id: string;
  title: string;
  assignee: string;
  status: 'Todo' | 'In Progress' | 'Review' | 'Done';
  dueDate: string;
  estimatedHours: number;
  loggedHours: number;
  priority: 'Low' | 'Medium' | 'High';
}

export interface RecommendedFreelancer {
  id: string;
  name: string;
  skills: string[];
  role: string;
  matchScore: number;
}

export interface Project {
  id: string;
  title: string;
  status: 'Planning' | 'In Progress' | 'Review' | 'Completed';
  progress: number;
  budget: number;
  spent: number;
  description: string;
  startDate?: string;
  deadline?: string;
  tasks?: Task[];
  ownerId?: string; // Business ID
  freelancerIds?: string[]; // Freelancer IDs
  recommendedSquad?: RecommendedFreelancer[]; // AI Suggested Team
  requiredTeamSize?: number; // Total number of positions to fill
}

export interface License {
  id: string;
  name: string;
  provider: string;
  price: number;
  period: 'Monthly' | 'Yearly' | 'One-time';
  icon: string;
  active: boolean;
  category?: string; // For Store Filtering
}

export interface Transaction {
  id: string;
  licenseName: string; // Used as Description/Title
  amount: number;
  gst: number;
  total: number;
  date: string;
  status: 'Success' | 'Failed';
  invoiceId: string;
  type?: 'Credit' | 'Debit'; // New field for P2P payments
  relatedUserId?: string; // ID of the person paid/received from
}

export interface LogItem {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface GroundingChunk {
  web?: { uri: string; title: string };
  maps?: { 
    uri: string; 
    title: string;
    placeAnswerSources?: { reviewSnippets: { content: string }[] }[]
  };
}

export interface TeamRecommendation {
  role: string;
  count: number;
  avgCost: string;
  skills: string[];
}

export interface ProjectScope {
  projectTitle: string;
  executiveSummary: string;
  estimatedBudget: string;
  estimatedDuration: string;
  recommendedTechStack: string[];
  phases: {
    phaseName: string;
    duration: string;
    keyDeliverables: string[];
  }[];
  teamStructure: TeamRecommendation[];
}

export interface Job {
  id: string;
  title: string;
  client: string;
  clientId: string;
  description: string;
  budget: string;
  budgetVal: number;
  type: 'Project' | 'Fixed' | 'Hourly';
  tags: string[];
  postedDate: string;
  postedTime: number; // timestamp for sorting
  color: string;
  applicants: string[];
  projectId?: string; // Link to specific project
}

export interface Application {
  id: string;
  jobId: string;
  freelancerId: string;
  freelancerName: string;
  date: string;
  status: 'Applied' | 'Shortlisted' | 'Rejected' | 'Hired';
  interviewLink?: string;
  interviewDate?: string;
  upiId?: string; // Payment details collected during application
  coverLetter?: string; // Pitch to the client
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: number;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  projectId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  avatar: string;
  attachment?: {
    type: 'image' | 'file';
    url: string;
    name: string;
    size: string;
  };
}
