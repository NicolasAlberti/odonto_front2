// src/components/Modal.tsx

import React, { useState } from "react";

interface ModalProps {
  onClose: () => void;
  onConfirm: (selectedTerms: string[]) => void;
}

const Modal: React.FC<ModalProps> = ({ onClose, onConfirm }) => {
  const [selectedTerms, setSelectedTerms] = useState<string[]>([]);

  const terms = [
    "Termo de Consentimento de Tratamento de Dados",
    "Termo de Livre Esclarecimento",
    "Termo de Menor de Idade",
  ];

  const handleCheckboxChange = (term: string) => {
    setSelectedTerms((prev) =>
      prev.includes(term) ? prev.filter((t) => t !== term) : [...prev, term]
    );
  };

  const handleConfirm = () => {
    if (selectedTerms.length === 0) {
      alert("Selecione pelo menos um termo para gerar.");
      return;
    }
    onConfirm(selectedTerms);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-11/12 md:w-1/3 relative">
        <h2 className="text-xl font-semibold mb-4">Qual termo você deseja gerar?</h2>
        <form className="space-y-4">
          {terms.map((term) => (
            <div key={term} className="flex items-center">
              <input
                type="checkbox"
                id={term}
                name={term}
                value={term}
                checked={selectedTerms.includes(term)}
                onChange={() => handleCheckboxChange(term)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor={term} className="ml-2 block text-gray-700">
                {term}
              </label>
            </div>
          ))}
        </form>
        <div className="flex justify-end mt-6 space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            Gerar
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
