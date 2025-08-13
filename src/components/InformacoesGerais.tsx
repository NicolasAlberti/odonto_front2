// src/components/InformacoesGerais.tsx

import React from 'react';
import InputMask from 'react-input-mask';

interface InformacoesGeraisProps {
  // Paciente
  status: string;
  setStatus: (value: string) => void;
  dataCadastro: string;
  observacoes: string;
  setObservacoes: (value: string) => void;
  showObsField: boolean;
  setShowObsField: (value: boolean) => void;

  // Informações Pessoais
  nascimento: string;
  setNascimento: (value: string) => void;
  idade: number | null;
  profissao: string;
  setProfissao: (value: string) => void;
  estadoCivil: string;
  setEstadoCivil: (value: string) => void;
  nome: string;
  setNome: (value: string) => void;
  cpf: string;
  setCpf: (value: string) => void;
  rg: string;
  setRg: (value: string) => void;
  nacionalidade: string;
  setNacionalidade: (value: string) => void;
  sexo: string;
  setSexo: (value: string) => void;

  // Matrícula
  matricula: string;
  setMatricula: (value: string) => void;

  // Contato
  telResidencial: string;
  setTelResidencial: (value: string) => void;
  celular: string; 
  setCelular: (value: string) => void; 

  // Acompanhante
  hasCompanion: boolean;
  setHasCompanion: (value: boolean) => void;
  companionName: string;
  setCompanionName: (value: string) => void;
  companionCPF: string;
  setCompanionCPF: (value: string) => void;
  companionRG: string;
  setCompanionRG: (value: string) => void;
}

const InformacoesGerais: React.FC<InformacoesGeraisProps> = ({
  // Paciente
  status,
  setStatus,
  dataCadastro,
  observacoes,
  setObservacoes,
  showObsField,
  setShowObsField,

  // Informações Pessoais
  nascimento,
  setNascimento,
  idade,
  profissao,
  setProfissao,
  estadoCivil,
  setEstadoCivil,
  nome,
  setNome,
  cpf,
  setCpf,
  rg,
  setRg,
  nacionalidade,
  setNacionalidade,
  sexo,
  setSexo,

  // Matrícula
  matricula,
  setMatricula,

  // Contato
  telResidencial,
  setTelResidencial,
  celular,
  setCelular,

  // Acompanhante
  hasCompanion,
  setHasCompanion,
  companionName,
  setCompanionName,
  companionCPF,
  setCompanionCPF,
  companionRG,
  setCompanionRG,
}) => {
  return (
    <div>
      {/* Seção Paciente */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-600 mb-4">Paciente</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status */}
          <div>
            <label htmlFor="status" className="block text-gray-700">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ATIVO">ATIVO</option>
              <option value="INATIVO">INATIVO</option>
              <option value="FALECIDO">FALECIDO</option>
              <option value="Na Lista de Espera">Na Lista de Espera</option>
            </select>
          </div>

          {/* Data Cadastro */}
          <div>
            <label htmlFor="dataCadastro" className="block text-gray-700">
              Data Cadastro
            </label>
            <input
              type="date"
              id="dataCadastro"
              value={dataCadastro}
              readOnly
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-100 cursor-not-allowed"
            />
          </div>

          {/* Observações */}
          <div className="md:col-span-2 flex flex-col md:flex-row items-start md:items-end">
            <button
              type="button"
              onClick={() => setShowObsField(!showObsField)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition flex items-center w-full md:w-auto"
            >
              📝 Obs
            </button>
          </div>
          {showObsField && (
            <div className="md:col-span-2 mt-4 md:mt-0">
              <label htmlFor="observacoes" className="block text-gray-700">
                Observações
              </label>
              <textarea
                id="observacoes"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              ></textarea>
            </div>
          )}
        </div>
      </div>

      {/* Seção Informações Pessoais */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-600 mb-4">
          Informações Pessoais
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Matrícula */}
          <div>
            <label htmlFor="matricula" className="block text-gray-700">
              Matrícula
            </label>
            <input
              type="text"
              id="matricula"
              value={matricula}
              onChange={(e) => setMatricula(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Número de Matrícula"
            />
          </div>

          {/* Estado Civil */}
          <div>
            <label htmlFor="estadoCivil" className="block text-gray-700">
              Estado Civil
            </label>
            <select
              id="estadoCivil"
              value={estadoCivil}
              onChange={(e) => setEstadoCivil(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Selecione</option>
              <option value="Solteiro">Solteiro</option>
              <option value="Casado">Casado</option>
              <option value="Divorciado">Divorciado</option>
              <option value="Viúvo">Viúvo</option>
            </select>
          </div>

          {/* Nome */}
          <div className="md:col-span-2">
            <label htmlFor="nome" className="block text-gray-700">
              Nome Completo
            </label>
            <input
              type="text"
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nome Completo"
            />
          </div>

          {/* CPF */}
          <div>
            <label htmlFor="cpf" className="block text-gray-700">
              CPF
            </label>
            <InputMask
              mask="999.999.999-99"
              value={cpf}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCpf(e.target.value)}
            >
              {(inputProps: any) => (
                <input
                  {...inputProps}
                  type="text"
                  id="cpf"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="XXX.XXX.XXX-XX"
                />
              )}
            </InputMask>
          </div>

          {/* RG */}
          <div>
            <label htmlFor="rg" className="block text-gray-700">
              RG
            </label>
            <input
              type="text"
              id="rg"
              value={rg}
              onChange={(e) => setRg(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Número do RG"
            />
          </div>

          {/* Profissão */}
          <div>
            <label htmlFor="profissao" className="block text-gray-700">
              Profissão
            </label>
            <input
              type="text"
              id="profissao"
              value={profissao}
              onChange={(e) => setProfissao(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Profissão"
            />
          </div>

          {/* Nacionalidade */}
          <div>
            <label htmlFor="nacionalidade" className="block text-gray-700">
              Nacionalidade
            </label>
            <input
              type="text"
              id="nacionalidade"
              value={nacionalidade}
              onChange={(e) => setNacionalidade(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nacionalidade"
            />
          </div>

          {/* Sexo */}
          <div>
            <label htmlFor="sexo" className="block text-gray-700">
              Sexo
            </label>
            <select
              id="sexo"
              value={sexo}
              onChange={(e) => setSexo(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Selecione</option>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          {/* Nascimento */}
          <div>
            <label htmlFor="nascimento" className="block text-gray-700">
              Nascimento
            </label>
            <input
              type="date"
              id="nascimento"
              value={nascimento}
              onChange={(e) => setNascimento(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Idade */}
          <div>
            <label htmlFor="idade" className="block text-gray-700">
              Idade
            </label>
            <input
              type="number"
              id="idade"
              value={idade !== null ? idade : ''}
              readOnly
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-100 cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Seção Contato */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-600 mb-4">Contato</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tel Residencial */}
          <div>
            <label htmlFor="telResidencial" className="block text-gray-700">
              Tel Residencial
            </label>
            <InputMask
              mask="(99) 99999-9999"
              value={telResidencial}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTelResidencial(e.target.value)}
            >
              {(inputProps: any) => (
                <input
                  {...inputProps}
                  type="tel"
                  id="telResidencial"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(XX) XXXX-XXXX"
                />
              )}
            </InputMask>
          </div>

          {/* Celular */}
          <div>
            <label htmlFor="celular" className="block text-gray-700">
              Celular
            </label>
            <InputMask
              mask="(99) 99999-9999"
              value={celular}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCelular(e.target.value)}
            >
              {(inputProps: any) => (
                <input
                  {...inputProps}
                  type="tel"
                  id="celular"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(XX) XXXXX-XXXX"
                />
              )}
            </InputMask>
          </div>

          {/* Paciente com Acompanhante */}
          <div className="md:col-span-2">
            <label htmlFor="hasCompanion" className="flex items-center space-x-2 text-gray-700">
              <input
                type="checkbox"
                id="hasCompanion"
                checked={hasCompanion}
                onChange={(e) => setHasCompanion(e.target.checked)}
                className="form-checkbox h-5 w-5 text-blue-600"
              />
              <span>Paciente com Acompanhante</span>
            </label>
          </div>

          {hasCompanion && (
            <>
              {/* Nome do Responsável */}
              <div className="md:col-span-2">
                <label htmlFor="companionName" className="block text-gray-700">
                  Nome do Responsável
                </label>
                <input
                  type="text"
                  id="companionName"
                  value={companionName}
                  onChange={(e) => setCompanionName(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nome do Responsável"
                />
              </div>

              {/* CPF do Responsável */}
              <div>
                <label htmlFor="companionCPF" className="block text-gray-700">
                  CPF do Responsável
                </label>
                <InputMask
                  mask="999.999.999-99"
                  value={companionCPF}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompanionCPF(e.target.value)}
                >
                  {(inputProps: any) => (
                    <input
                      {...inputProps}
                      type="text"
                      id="companionCPF"
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="XXX.XXX.XXX-XX"
                    />
                  )}
                </InputMask>
              </div>

              {/* RG do Responsável */}
              <div>
                <label htmlFor="companionRG" className="block text-gray-700">
                  RG do Responsável
                </label>
                <input
                  type="text"
                  id="companionRG"
                  value={companionRG}
                  onChange={(e) => setCompanionRG(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Número do RG"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Seção Observação */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-600 mb-4">Observação</h3>
        <textarea
          id="observacao"
          value={observacoes} 
          onChange={(e) => setObservacoes(e.target.value)} 
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
          rows={4}
          placeholder="Insira observações adicionais sobre o paciente..."
        ></textarea>
      </div>
    </div>
  );
};

export default InformacoesGerais;
