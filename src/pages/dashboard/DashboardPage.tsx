/**
 * Dashboard Module - Example Implementation
 *
 * Demonstrates best practices for organizing feature modules:
 * - Components organized by feature
 * - Type definitions
 * - API service integration
 * - Custom hooks
 */

import MainLayout from "@/layouts/MainLayout";
import React from "react";

export default function Dashboard() {
  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">Welcome to Dashboard Boilerplate</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Users" value="1,234" change="+12%" changeType="positive" />
          <StatCard title="Revenue" value="$45,678" change="+8%" changeType="positive" />
          <StatCard title="Active Sessions" value="567" change="-3%" changeType="negative" />
          <StatCard title="Conversion Rate" value="3.24%" change="+1.2%" changeType="positive" />
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <FeatureCard
            title="🎨 Pre-built Components"
            description="Comprehensive UI component library with forms, tables, modals, and more."
          />
          <FeatureCard
            title="🔐 Authentication System"
            description="Complete auth flow with JWT tokens, protected routes, and permissions."
          />
          <FeatureCard
            title="📱 Responsive Design"
            description="Mobile-first approach with Tailwind CSS utilities."
          />
          <FeatureCard
            title="🧪 Testing Ready"
            description="Jest and React Testing Library configured and ready to use."
          />
        </div>

        {/* Quick Links */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-4">Quick Start Guide</h2>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>
              ✅ Review the project structure in{' '}
              <code className="bg-blue-100 px-2 py-1 rounded">src/</code>
            </li>
            <li>
              ✅ Explore pre-built components in{' '}
              <code className="bg-blue-100 px-2 py-1 rounded">src/components/ui/</code>
            </li>
            <li>
              ✅ Check authentication setup in{' '}
              <code className="bg-blue-100 px-2 py-1 rounded">src/lib/auth/</code>
            </li>
            <li>
              ✅ Add your pages in <code className="bg-blue-100 px-2 py-1 rounded">src/pages/</code>
            </li>
            <li>
              ✅ Configure API endpoints in{' '}
              <code className="bg-blue-100 px-2 py-1 rounded">.env</code>
            </li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
}

// Sub-components
interface StatCardProps {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
}

function StatCard({ title, value, change, changeType }: StatCardProps) {
  const changeColor = changeType === 'positive' ? 'text-green-600' : 'text-red-600';

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-sm font-medium text-gray-600">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
      <p className={`mt-2 text-sm font-medium ${changeColor}`}>{change} from last month</p>
    </div>
  );
}

interface FeatureCardProps {
  title: string;
  description: string;
}

function FeatureCard({ title, description }: FeatureCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}
