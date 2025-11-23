import React, { useState } from 'react';
import { Lock, Delete, ArrowRight } from 'lucide-react';
import { PARENT_PIN } from '../constants';

interface PinLockProps {
  onUnlock: () => void;
  onCancel: () => void;
}

const PinLock: React.FC<PinLockProps> = ({ onUnlock, onCancel }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + digit);
      setError(false);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (pin === PARENT_PIN) {
      onUnlock();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/95 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4">
        <div className="flex justify-center mb-6">
          <div className={`p-4 rounded-full ${error ? 'bg-red-100 text-red-500' : 'bg-blue-100 text-blue-600'}`}>
            <Lock size={32} />
          </div>
        </div>
        
        <h2 className="text-center text-xl font-bold text-slate-800 mb-2">Parent Access</h2>
        <p className="text-center text-slate-500 mb-6">Enter your 4-digit PIN</p>

        <div className="flex justify-center gap-4 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-all ${
                i < pin.length ? (error ? 'bg-red-500' : 'bg-blue-600') : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleDigit(num.toString())}
              className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-xl font-semibold text-slate-700 active:scale-95 transition-transform"
            >
              {num}
            </button>
          ))}
          <button
            onClick={onCancel}
            className="h-14 rounded-xl text-slate-500 font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-xl font-semibold text-slate-700 active:scale-95 transition-transform"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="h-14 rounded-xl flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-red-50"
          >
            <Delete size={24} />
          </button>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          disabled={pin.length !== 4}
        >
          Unlock Dashboard <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default PinLock;