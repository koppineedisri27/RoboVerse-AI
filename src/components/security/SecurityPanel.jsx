import React, { useState } from 'react';
import { Shield, Key, Lock, FileText, CheckCircle2, UserCheck } from 'lucide-react';
import { Roles } from '../../constants/permissions';

export function SecurityPanel({ securityManager }) {
  const [role, setRole] = useState(securityManager?.getCurrentRole() || Roles.ADMIN);
  const [auditLogs] = useState([
    { id: 1, action: 'PUBLISH_TOPIC', user: 'Admin User', status: 'Allowed', timestamp: '10:42:15' },
    { id: 2, action: 'EMERGENCY_STOP', user: 'Operator User', status: 'Allowed', timestamp: '10:38:00' },
    { id: 3, action: 'MODIFY_SETTINGS', user: 'Viewer User', status: 'Blocked (RBAC)', timestamp: '10:12:44' },
  ]);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    if (securityManager) securityManager.setRole('current-uid', newRole);
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6 text-white">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="font-mono font-bold text-lg text-cyan-300 flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-400" /> Security & Role-Based Access Control (RBAC)
        </h3>
        <span className="text-xs font-mono bg-emerald-950 text-emerald-400 px-3 py-1 rounded-full border border-emerald-800">
          Firebase JWT Active
        </span>
      </div>

      {/* Role Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[Roles.ADMIN, Roles.OPERATOR, Roles.VIEWER].map(r => (
          <button
            key={r}
            onClick={() => handleRoleChange(r)}
            className={`p-4 rounded-xl border font-mono text-xs flex flex-col items-start gap-1 transition-all ${
              role === r
                ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-900/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="font-bold text-sm">{r} Role</span>
            <span className="text-[11px] text-slate-400">
              {r === Roles.ADMIN ? 'Full system control & plugin management' : r === Roles.OPERATOR ? 'Can execute missions & trigger E-Stop' : 'Read-only telemetry & log viewing'}
            </span>
          </button>
        ))}
      </div>

      {/* Audit Log Table */}
      <div className="space-y-3">
        <h4 className="font-mono text-xs font-bold text-slate-300 flex items-center gap-2">
          <FileText className="w-4 h-4 text-purple-400" /> Security Audit Log & Command Validation
        </h4>
        <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">Action</th>
                <th className="p-3">User</th>
                <th className="p-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {auditLogs.map(log => (
                <tr key={log.id}>
                  <td className="p-3 text-slate-500">{log.timestamp}</td>
                  <td className="p-3 font-semibold text-cyan-300">{log.action}</td>
                  <td className="p-3">{log.user}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${log.status.includes('Allowed') ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
