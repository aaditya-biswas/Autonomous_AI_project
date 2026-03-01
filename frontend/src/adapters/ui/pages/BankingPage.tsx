import React, { useState, useEffect } from 'react';
import { ComplianceBalance } from '../../../core/domain/Compliance';
import { ApiComplianceService } from '../../infrastructure/ApiComplianceService';

const complianceService = new ApiComplianceService();

export const BankingPage: React.FC = () => {
  const [shipId, setShipId] = useState('R001');
  const [year, setYear] = useState(2025);
  const [balance, setBalance] = useState<ComplianceBalance | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchBalance();
  }, [shipId, year]);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await complianceService.getComplianceBalance(shipId, year);
      setBalance(data);
    } catch (err) {
      setError('Failed to fetch compliance balance');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBankSurplus = async () => {
    try {
      setError(null);
      setSuccess(null);
      const result = await complianceService.bankSurplus({
        shipId,
        year,
        amount: parseFloat(amount),
      });
      
      if (result.success) {
        setSuccess(result.message);
        setAmount('');
        fetchBalance();
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to bank surplus');
    }
  };

  const handleApplyBanked = async () => {
    try {
      setError(null);
      setSuccess(null);
      const result = await complianceService.applyBanked({
        shipId,
        year,
        amount: parseFloat(amount),
      });
      
      if (result.success) {
        setSuccess(result.message);
        setAmount('');
        fetchBalance();
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to apply banked surplus');
    }
  };

  const canBank = balance && balance.cbBefore > 0;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Banking (Article 20)</h2>
        <p className="text-gray-600 mb-6">
          Bank positive compliance balance for future use or apply banked surplus to deficits.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ship ID
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={shipId}
              onChange={(e) => setShipId(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year
            </label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : balance ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-blue-900 mb-1">CB Before</div>
                <div className="text-2xl font-bold text-blue-600">
                  {balance.cbBefore.toFixed(2)} gCO₂eq
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-green-900 mb-1">Applied</div>
                <div className="text-2xl font-bold text-green-600">
                  {balance.applied.toFixed(2)} gCO₂eq
                </div>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-purple-900 mb-1">CB After</div>
                <div className="text-2xl font-bold text-purple-600">
                  {balance.cbAfter.toFixed(2)} gCO₂eq
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Banking Operations</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (gCO₂eq)
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleBankSurplus}
                  disabled={!canBank || !amount}
                  className={`px-6 py-2 rounded-md font-medium ${
                    canBank && amount
                      ? 'bg-primary-600 text-white hover:bg-primary-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Bank Surplus
                </button>

                <button
                  onClick={handleApplyBanked}
                  disabled={!amount}
                  className={`px-6 py-2 rounded-md font-medium ${
                    amount
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Apply Banked
                </button>
              </div>

              {!canBank && (
                <p className="mt-4 text-sm text-gray-500">
                  Banking is only available when CB is positive.
                </p>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
