import React from 'react';
// This import will work correctly after you create the declaration file mentioned below.
import InputMask from 'react-input-mask';

// Interface defining the structure for an address object
interface Address {
  endereco: string;
  numero: string;
  bairro: string;
  complemento: string;
  cidade: string;
  uf: string;
  cep: string;
}

// Interface for the props of the Endereco component
interface EnderecoProps {
  residencial: Address;
  setResidencial: (value: Address) => void;
  comercial: Address;
  setComercial: (value: Address) => void;
  handleBuscarCEP: (cep: string, tipo: 'residencial' | 'comercial') => void;
}

const Endereco: React.FC<EnderecoProps> = ({
  residencial,
  setResidencial,
  comercial,
  setComercial,
  handleBuscarCEP,
}) => {
  // List of Brazilian states for the select dropdown
  const ufs = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", 
    "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", 
    "SC", "SP", "SE", "TO"
  ];

  return (
    <div className="min-h-screen w-full flex flex-col bg-gray-100 p-4">
      <div className="flex-grow w-full bg-white shadow-lg rounded-lg p-6 flex flex-col">
        
        {/* --- Residential Address Section --- */}
        <div className="mb-6 w-full">
          <h3 className="text-2xl font-semibold text-gray-700 mb-6">
            Endereço Residencial
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {/* Street Address */}
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col">
              <label htmlFor="residencialEndereco" className="block text-gray-700">Endereço</label>
              <input
                type="text"
                id="residencialEndereco"
                value={residencial.endereco}
                onChange={(e) => setResidencial({ ...residencial, endereco: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Rua, Avenida, etc."
              />
            </div>

            {/* Number */}
            <div className="flex flex-col">
              <label htmlFor="residencialNumero" className="block text-gray-700">Número</label>
              <input
                type="text"
                id="residencialNumero"
                value={residencial.numero}
                onChange={(e) => setResidencial({ ...residencial, numero: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Número"
              />
            </div>

            {/* Neighborhood */}
            <div className="flex flex-col">
              <label htmlFor="residencialBairro" className="block text-gray-700">Bairro</label>
              <input
                type="text"
                id="residencialBairro"
                value={residencial.bairro}
                onChange={(e) => setResidencial({ ...residencial, bairro: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bairro"
              />
            </div>

            {/* Complement */}
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col">
              <label htmlFor="residencialComplemento" className="block text-gray-700">Complemento</label>
              <input
                type="text"
                id="residencialComplemento"
                value={residencial.complemento}
                onChange={(e) => setResidencial({ ...residencial, complemento: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bloco, Apartamento, etc."
              />
            </div>

            {/* City */}
            <div className="flex flex-col">
              <label htmlFor="residencialCidade" className="block text-gray-700">Cidade</label>
              <input
                type="text"
                id="residencialCidade"
                value={residencial.cidade}
                onChange={(e) => setResidencial({ ...residencial, cidade: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Cidade"
              />
            </div>

            {/* State (UF) */}
            <div className="flex flex-col">
              <label htmlFor="residencialUF" className="block text-gray-700">UF</label>
              <select
                id="residencialUF"
                value={residencial.uf}
                onChange={(e) => setResidencial({ ...residencial, uf: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Selecione</option>
                {ufs.map(uf => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            </div>

            {/* ZIP Code (CEP) */}
            <div className="flex flex-col md:flex-row items-start md:items-end">
              <div className="w-full flex flex-col">
                <label htmlFor="residencialCEP" className="block text-gray-700">CEP</label>
                <InputMask
                  mask="99999-999"
                  value={residencial.cep}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResidencial({ ...residencial, cep: e.target.value })}
                >
                  {(inputProps: React.InputHTMLAttributes<HTMLInputElement>) => (
                    <input
                      {...inputProps}
                      type="text"
                      id="residencialCEP"
                      className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="XXXXX-XXX"
                    />
                  )}
                </InputMask>
              </div>
              <button
                type="button"
                onClick={() => handleBuscarCEP(residencial.cep, 'residencial')}
                className="mt-4 md:mt-0 md:ml-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition w-full md:w-auto"
              >
                Buscar
              </button>
            </div>
          </div>
        </div>

        {/* --- Commercial Address Section --- */}
        <div className="mb-6 w-full">
          <h3 className="text-2xl font-semibold text-gray-700 mb-6">
            Endereço Comercial
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {/* Street Address */}
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col">
              <label htmlFor="comercialEndereco" className="block text-gray-700">Endereço</label>
              <input
                type="text"
                id="comercialEndereco"
                value={comercial.endereco}
                onChange={(e) => setComercial({ ...comercial, endereco: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Rua, Avenida, etc."
              />
            </div>

            {/* Number */}
            <div className="flex flex-col">
              <label htmlFor="comercialNumero" className="block text-gray-700">Número</label>
              <input
                type="text"
                id="comercialNumero"
                value={comercial.numero}
                onChange={(e) => setComercial({ ...comercial, numero: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Número"
              />
            </div>

            {/* Neighborhood */}
            <div className="flex flex-col">
              <label htmlFor="comercialBairro" className="block text-gray-700">Bairro</label>
              <input
                type="text"
                id="comercialBairro"
                value={comercial.bairro}
                onChange={(e) => setComercial({ ...comercial, bairro: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bairro"
              />
            </div>

            {/* Complement */}
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col">
              <label htmlFor="comercialComplemento" className="block text-gray-700">Complemento</label>
              <input
                type="text"
                id="comercialComplemento"
                value={comercial.complemento}
                onChange={(e) => setComercial({ ...comercial, complemento: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bloco, Apartamento, etc."
              />
            </div>

            {/* City */}
            <div className="flex flex-col">
              <label htmlFor="comercialCidade" className="block text-gray-700">Cidade</label>
              <input
                type="text"
                id="comercialCidade"
                value={comercial.cidade}
                onChange={(e) => setComercial({ ...comercial, cidade: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Cidade"
              />
            </div>

            {/* State (UF) */}
            <div className="flex flex-col">
              <label htmlFor="comercialUF" className="block text-gray-700">UF</label>
              <select
                id="comercialUF"
                value={comercial.uf}
                onChange={(e) => setComercial({ ...comercial, uf: e.target.value })}
                className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Selecione</option>
                {ufs.map(uf => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            </div>

            {/* ZIP Code (CEP) */}
            <div className="flex flex-col md:flex-row items-start md:items-end">
              <div className="w-full flex flex-col">
                <label htmlFor="comercialCEP" className="block text-gray-700">CEP</label>
                <InputMask
                  mask="99999-999"
                  value={comercial.cep}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setComercial({ ...comercial, cep: e.target.value })}
                >
                  {(inputProps: React.InputHTMLAttributes<HTMLInputElement>) => (
                    <input
                      {...inputProps}
                      type="text"
                      id="comercialCEP"
                      className="mt-1 flex-grow w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="XXXXX-XXX"
                    />
                  )}
                </InputMask>
              </div>
              <button
                type="button"
                onClick={() => handleBuscarCEP(comercial.cep, 'comercial')}
                className="mt-4 md:mt-0 md:ml-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition w-full md:w-auto"
              >
                Buscar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Endereco;
