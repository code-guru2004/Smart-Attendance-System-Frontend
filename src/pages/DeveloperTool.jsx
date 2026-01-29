import React from 'react'

function DeveloperTool() {
  // Array of tool items for better organization
  const toolItems = [
    {
      name: 'Delete All Attendance',
      href: '/delete-attendance',
      description: 'Permanently remove all attendance records',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      hoverColor: 'hover:bg-red-100',
      icon: '🗑️'
    },
    {
      name: 'Delete Student',
      href: '/admin/delete-student',
      description: 'Remove a student from the system',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      hoverColor: 'hover:bg-amber-100',
      icon: '👨‍🎓'
    },
    {
      name: 'Delete Attendance',
      href: '/admin/delete-attendance',
      description: 'Delete specific attendance records',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      hoverColor: 'hover:bg-blue-100',
      icon: '📊'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="mb-8 md:mb-12 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            Developer Tools
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Administrative tools for system management. Use with caution as these actions are irreversible.
          </p>
          <div className="mt-4 inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg text-sm font-medium">
            ⚠️ Warning: These actions cannot be undone
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {toolItems.map((tool, index) => (
            <a
              key={index}
              href={tool.href}
              className={`
                ${tool.bgColor}
                ${tool.borderColor}
                ${tool.hoverColor}
                block rounded-xl border-2 p-6 transition-all duration-200 
                transform hover:-translate-y-1 hover:shadow-lg
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400
              `}
            >
              <div className="flex items-start space-x-4">
                <div className="text-2xl">{tool.icon}</div>
                <div className="flex-1">
                  <h3 className={`font-bold text-lg mb-2 ${tool.textColor}`}>
                    {tool.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    {tool.description}
                  </p>
                  <div className={`inline-flex items-center ${tool.textColor} font-medium text-sm`}>
                    <span>Access Tool</span>
                    <svg 
                      className="w-4 h-4 ml-2" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M14 5l7 7m0 0l-7 7m7-7H3" 
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-12 bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Usage Guidelines</h2>
          <ul className="space-y-3 text-gray-600">
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                ✓
              </div>
              <span>Ensure you have appropriate permissions before using these tools</span>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                ✓
              </div>
              <span>Always create backups before performing destructive operations</span>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                ✓
              </div>
              <span>Consult with team members when in doubt about using these tools</span>
            </li>
          </ul>
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
}

export default DeveloperTool