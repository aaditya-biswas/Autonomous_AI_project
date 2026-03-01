import React, { useState } from 'react';
import { PoolMember, PoolAllocationResult } from '../../../core/domain/Pooling';
import { ApiPoolingService } from '../../infrastructure/ApiPoolingService';

const poolingService = new ApiPoolingService();

export const PoolingPage: React.FC = () => {
  const [year, setYear] = useState(2025);
  const [members, setMembers] = useState<PoolMember[]>([
    { shipId: '', cbBefore: 0 },
  ]);
  const [result, setResult] = useState<PoolAllocationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const addMember = () => {
    setMembers([...members, { shipId: '', cbBefore: 0 }]);
  };

  const removeMember = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  const updateMember = (index: number, field: keyof PoolMember, value: string | number) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const poolSum = members.reduce((sum, m) => sum + (m.cbBefore || 0), 0);
  const isValid = poolSum >= 0 && members.every(m => m.shipId && m.cbBefore !== undefined);

  const handleCreatePool = async () => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const poolResult = await poolingService.createPool({
        year,
        members: members.filter(m => m.shipId),
      });

      setResult(poolResult);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create pool');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Pooling (Article 21)</h2>
        <p className="text-gray-600 mb-6">
          Create a compliance pool to share surplus and deficits among ships.
        </p>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Year
          </label>
          <input
            type="number"
            className="w-full md:w-48 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Pool Members</h3>
            <button
              onClick={addMember}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-medium"
            >
              + Add Member
            </button>
          </div>

          {members.map((member, index) => (
            <div key={index} className="flex gap-4 items-start">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ship ID
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={member.shipId}
                  onChange={(e) => updateMember(index, 'shipId', e.target.value)}
                  placeholder="e.g., R001"
                />
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CB Before (gCO₂eq)
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={member.cbBefore}
                  onChange={(e) => updateMember(index, 'cbBefore', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>

              {members.length > 1 && (
                <button
                  onClick={() => removeMember(index)}
                  className="mt-7 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Pool Sum:</span>
            <span className={`text-xl font-bold ${poolSum >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {poolSum.toFixed(2)} gCO₂eq
            </span>
          </div>
          {poolSum < 0 && (
            <p className="text-sm text-red-600 mt-2">
              Pool sum must be non-negative to create a valid pool.
            </p>
          )}
        </div>

        <button
          onClick={handleCreatePool}
          disabled={!isValid || loading}
          className={`w-full px-6 py-3 rounded-md font-medium ${
            isValid && !loading
              ? 'bg-primary-600 text-white hover:bg-primary-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {loading ? 'Creating Pool...' : 'Create Pool'}
        </button>

        {result && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-900 mb-4">
              Pool Created Successfully (ID: {result.poolId})
            </h3>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-green-200">
                <thead className="bg-green-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-green-900 uppercase">
                      Ship ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-green-900 uppercase">
                      CB Before
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-green-900 uppercase">
                      CB After
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-green-900 uppercase">
                      Change
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-green-200">
                  {result.members.map((member, idx) => {
                    const change = member.cbAfter - member.cbBefore;
                    return (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {member.shipId}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {member.cbBefore.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {member.cbAfter.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={change >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {change >= 0 ? '+' : ''}{change.toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-sm text-green-700">
              Pool Sum: <span className="font-semibold">{result.poolSum.toFixed(2)} gCO₂eq</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
