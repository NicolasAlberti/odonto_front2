// src/components/Modal.tsx

import React, { useState } from "react";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";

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
    <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md relative shadow-lg">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
          onClick={onClose}
        >
          <FiXCircle size={24} />
        </button>
        <div className="p-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Gerar Termos
          </h2>
          <p className="mb-6 text-gray-600">
            Selecione os termos que você deseja gerar para este paciente:
          </p>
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
                  className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor={term} className="ml-3 block text-gray-700">
                  {term}
                </label>
              </div>
            ))}
          </form>
          <div className="flex justify-end mt-8 space-x-4">
            <button
              onClick={onClose}
              className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none"
            >
              <FiXCircle className="mr-2" /> Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none"
            >
              <FiCheckCircle className="mr-2" /> Gerar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
