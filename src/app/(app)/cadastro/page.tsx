// src/app/cadastro/page.tsx

"use client";

import React, { useState, useEffect, ChangeEvent } from "react";
import Image from "next/image";
import { format } from "date-fns";
import InformacoesGerais from "@/components/InformacoesGerais";
import Endereco from "@/components/Endereco";
import Modal from "@/components/Modal";
import { saveAs } from "file-saver";

interface Address {
  endereco: string;
  numero: string;
  bairro: string;
  complemento: string;
  cidade: string;
  uf: string;
  cep: string;
}

interface GenerateTermsResponse {
  consent_data_pdf: string | null;
  consent_explained_pdf: string | null;
  minor_age_pdf: string | null;
}

const CadastroPage = () => {
  const [isTitular, setIsTitular] = useState(false);
  const [arcada, setArcada] = useState("Permanente");
  const [status, setStatus] = useState("ATIVO");
  const [consultaBloqueada, setConsultaBloqueada] = useState(false);
  const [dataCadastro, setDataCadastro] = useState("");
  const [dataRetorno, setDataRetorno] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [showObsField, setShowObsField] = useState(false);
  const [nascimento, setNascimento] = useState("");
  const [idade, setIdade] = useState<number | null>(null);
  const [profissao, setProfissao] = useState("");
  const [matricula, setMatricula] = useState("");
  const [ultimaMatricula, setUltimaMatricula] = useState("123456");
  const [estadoCivil, setEstadoCivil] = useState("");
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [rg, setRg] = useState("");
  const [nacionalidade, setNacionalidade] = useState("");
  const [sexo, setSexo] = useState("");
  const [plano, setPlano] = useState("");
  const [tabela, setTabela] = useState("");
  const [anamnese, setAnamnese] = useState("");
  const [disciplina, setDisciplina] = useState("");
  const [turma, setTurma] = useState("");
  const [professor, setProfessor] = useState("");
  const [aluno1, setAluno1] = useState("");
  const [aluno2, setAluno2] = useState("");
  const [email, setEmail] = useState("");
  const [telResidencial, setTelResidencial] = useState("");
  const [telComercial, setTelComercial] = useState("");
  const [celular, setCelular] = useState("");
  const [operadora, setOperadora] = useState("");
  const [observacao, setObservacao] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [hasCompanion, setHasCompanion] = useState(false);
  const [companionName, setCompanionName] = useState("");
  const [companionCPF, setCompanionCPF] = useState("");
  const [companionRG, setCompanionRG] = useState("");
  const [activeTab, setActiveTab] = useState<"gerais" | "endereco">("gerais");
  const [residencial, setResidencial] = useState<Address>({
    endereco: "",
    numero: "",
    bairro: "",
    complemento: "",
    cidade: "",
    uf: "",
    cep: "",
  });
  const [comercial, setComercial] = useState<Address>({
    endereco: "",
    numero: "",
    bairro: "",
    complemento: "",
    cidade: "",
    uf: "",
    cep: "",
  });
  const [showPrePage, setShowPrePage] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [generatedTerms, setGeneratedTerms] = useState<GenerateTermsResponse>({
    consent_data_pdf: null,
    consent_explained_pdf: null,
    minor_age_pdf: null,
  });
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);

  useEffect(() => {
    const today = new Date();
    setDataCadastro(format(today, "yyyy-MM-dd"));

    if (nascimento) {
      const birthDate = new Date(nascimento);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        calculatedAge--;
      }
      setIdade(calculatedAge);
    } else {
      setIdade(null);
    }
  }, [nascimento]);

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatar(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatar(null);
    setAvatarPreview(null);
  };

  const handleBuscarCEP = async (
    cep: string,
    tipo: "residencial" | "comercial"
  ) => {
    const sanitizedCEP = cep.replace(/\D/g, "");
    if (sanitizedCEP.length !== 8) {
      alert("CEP inválido!");
      return;
    }

    try {
      const response = await fetch(
        `https://viacep.com.br/ws/${sanitizedCEP}/json/`
      );
      const data = await response.json();

      if (data.erro) {
        alert("CEP não encontrado!");
        return;
      }

      const addressData = {
        endereco: data.logradouro || "",
        bairro: data.bairro || "",
        cidade: data.localidade || "",
        uf: data.uf || "",
        complemento: data.complemento || "",
      };

      if (tipo === "residencial") {
        setResidencial((prev) => ({ ...prev, ...addressData }));
      } else {
        setComercial((prev) => ({ ...prev, ...addressData }));
      }
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      alert("Erro ao buscar CEP.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let avatarBase64 = "";
    if (avatar) {
      const reader = new FileReader();
      reader.readAsDataURL(avatar);
      await new Promise<void>((resolve, reject) => {
        reader.onload = () => {
          avatarBase64 = reader.result as string;
          resolve();
        };
        reader.onerror = reject;
      });
    }

    const isAddressEmpty = (address: Address) => {
      return (
        !address.endereco &&
        !address.numero &&
        !address.bairro &&
        !address.complemento &&
        !address.cidade &&
        !address.uf &&
        !address.cep
      );
    };

    const formData: any = {
      status,
      dataCadastro,
      observacoes,
      nascimento,
      idade,
      profissao,
      cpf,
      telResidencial: telResidencial || null,
      telComercial: telComercial || null,
      celular: celular || null,
      nome,
      avatar: avatarBase64,
      residencial: isAddressEmpty(residencial) ? null : residencial,
      comercial: isAddressEmpty(comercial) ? null : comercial,
      matricula,
      ultimaMatricula,
      estadoCivil,
      rg,
      nacionalidade,
      sexo,
      plano,
      tabela,
      anamnese,
      disciplina,
      turma,
      professor,
      aluno1,
      aluno2,
      email: email || null,
      operadora: operadora || null,
      observacao,
      hasCompanion,
      companionName: hasCompanion ? companionName : null,
      companionCPF: hasCompanion ? companionCPF : null,
      companionRG: hasCompanion ? companionRG : null,
      responsavel_nome: hasCompanion ? companionName : null,
      responsavel_nascimento: hasCompanion ? companionCPF : null,
    };

    console.log("Form Data:", formData);

    try {
      const response = await fetch("http://10.95.40.75:8000/api/cadastro", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Cadastro realizado com sucesso!");
        setCurrentPatientId(data.id);
        setShowModal(true);
        handleDelete();
      } else {
        console.error("Erro ao realizar o cadastro:", data);
        alert(data.detail || "Erro ao realizar o cadastro.");
      }
    } catch (error: any) {
      console.error("Erro ao enviar o formulário:", error);
      alert("Erro ao enviar o formulário.");
    }
  };

  const handleGenerateTerms = async (selectedTerms: string[]) => {
    if (!currentPatientId) return;

    try {
      const response = await fetch(`http://10.95.40.75:8000/api/generate_terms/${currentPatientId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ terms: selectedTerms }),
      });

      const data: GenerateTermsResponse = await response.json();
      console.log("Resposta do Backend:", data);

      if (response.ok) {
        setGeneratedTerms(data);
        setShowModal(false);
        if (data.consent_data_pdf) {
          downloadPDF(`http://10.95.40.75:8000${data.consent_data_pdf}`, "TERMO_CONSENTIMENTO_TRATAMENTO_DE_DADOS.pdf");
        }
        if (data.consent_explained_pdf) {
          downloadPDF(`http://10.95.40.75:8000${data.consent_explained_pdf}`, "TERMO_CONSENTIMENTO_LIVRE_E_ESCLARECIDO.pdf");
        }
        if (data.minor_age_pdf) {
          downloadPDF(`http://10.95.40.75:8000${data.minor_age_pdf}`, "TERMO_DE_MENOR_DE_IDADE.pdf");
        }
      } else {
        console.error("Erro ao gerar os termos:", data);
        alert(data.detail || "Erro ao gerar os termos.");
      }
    } catch (error: any) {
      console.error("Erro ao gerar os termos:", error);
      alert("Erro ao gerar os termos.");
    }
  };

  const downloadPDF = (url: string, filename: string) => {
    saveAs(url, filename);
  };

  const handleDelete = () => {
    setIsTitular(false);
    setArcada("Permanente");
    setStatus("ATIVO");
    setConsultaBloqueada(false);
    setDataRetorno("");
    setObservacoes("");
    setShowObsField(false);
    setNascimento("");
    setIdade(null);
    setProfissao("");
    setAvatar(null);
    setAvatarPreview(null);
    setResidencial({
      endereco: "",
      numero: "",
      bairro: "",
      complemento: "",
      cidade: "",
      uf: "",
      cep: "",
    });
    setComercial({
      endereco: "",
      numero: "",
      bairro: "",
      complemento: "",
      cidade: "",
      uf: "",
      cep: "",
    });
    setCpf("");
    setTelResidencial("");
    setTelComercial("");
    setCelular("");
    setNome("");
    setMatricula("");
    setUltimaMatricula("123456");
    setEstadoCivil("");
    setRg("");
    setNacionalidade("");
    setSexo("");
    setPlano("");
    setTabela("");
    setAnamnese("");
    setDisciplina("");
    setTurma("");
    setProfessor("");
    setAluno1("");
    setAluno2("");
    setEmail("");
    setOperadora("");
    setObservacao("");
    setHasCompanion(false);
    setCompanionName("");
    setCompanionCPF("");
    setCompanionRG("");
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-r from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      {showPrePage ? (
        <div className="w-full h-full bg-white shadow-2xl rounded-3xl p-8 md:p-16 flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-12 animate-fadeIn">
          <div className="md:w-1/2 flex flex-col items-center md:items-start">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Bem-vindo ao Sistema de Cadastro
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 text-center md:text-left">
              Gerencie as informações dos pacientes de forma eficiente e segura.
              Nosso sistema oferece uma interface intuitiva e funcionalidades
              avançadas para facilitar o seu dia a dia.
            </p>
            <button
              onClick={() => setShowPrePage(false)}
              className="bg-indigo-600 text-white px-8 py-4 rounded-full shadow-lg hover:bg-indigo-700 transition transform hover:scale-105"
            >
              Iniciar Cadastro
            </button>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <Image
              src="/cadastro.png"
              alt="Ilustração do Sistema"
              width={500}
              height={500}
              className="object-contain"
            />
          </div>
        </div>
      ) : (
        <div className="w-full bg-white shadow-2xl rounded-3xl p-6 md:p-12 flex flex-col space-y-6 animate-fadeIn overflow-y-auto relative">
          <button
            onClick={() => setShowPrePage(true)}
            className="absolute top-6 left-6 bg-indigo-600 text-white p-2 rounded-full shadow-lg hover:bg-indigo-700 transition transform hover:scale-110"
            title="Voltar para Pré-Cadastro"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <div className="flex flex-col md:flex-row items-center md:items-center space-y-6 md:space-y-0 md:space-x-12">
            <div className="flex-shrink-0">
              <div className="relative">
                {avatarPreview ? (
                  <Image
                    src={avatarPreview}
                    alt="Avatar do Paciente"
                    width={150}
                    height={150}
                    className="rounded-full object-cover w-36 h-36 shadow-lg"
                  />
                ) : (
                  <div className="w-36 h-36 bg-gray-200 rounded-full flex items-center justify-center shadow-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-20 w-20 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5.121 17.804A13.937 13.937 0 0112 15c2.485 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                )}
                <label
                  htmlFor="avatar"
                  className="absolute bottom-0 right-0 bg-indigo-600 text-white p-3 rounded-full cursor-pointer hover:bg-indigo-700 transition transform hover:scale-110"
                  title="Upload de Avatar"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-4.553a2 2 0 00-2.828-2.828L12 7.172l-4.553-4.553a2 2 0 00-2.828 2.828L9 10m6 0v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6m6 0l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </label>
                <input
                  type="file"
                  id="avatar"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
              {avatarPreview && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="mt-4 text-red-500 hover:underline"
                >
                  Remover Foto
                </button>
              )}
            </div>
            <h2 className="text-4xl font-semibold text-gray-700 text-center md:text-left">
              Cadastro de Paciente
            </h2>
          </div>

          <div className="mb-6">
            <nav className="flex flex-wrap justify-center md:justify-start space-x-4">
              <button
                onClick={() => setActiveTab("gerais")}
                className={`px-6 py-3 rounded-t-lg border-b-4 font-semibold ${
                  activeTab === "gerais"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-indigo-600"
                } transition`}
              >
                Informações Gerais
              </button>
              <button
                onClick={() => setActiveTab("endereco")}
                className={`px-6 py-3 rounded-t-lg border-b-4 font-semibold ${
                  activeTab === "endereco"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-indigo-600"
                } transition`}
              >
                Endereço
              </button>
            </nav>
          </div>

          <div className="flex-grow">
            {activeTab === "gerais" ? (
              <InformacoesGerais
                status={status}
                setStatus={setStatus}
                dataCadastro={dataCadastro}
                observacoes={observacoes}
                setObservacoes={setObservacoes}
                showObsField={showObsField}
                setShowObsField={setShowObsField}
                nascimento={nascimento}
                setNascimento={setNascimento}
                idade={idade}
                profissao={profissao}
                setProfissao={setProfissao}
                estadoCivil={estadoCivil}
                setEstadoCivil={setEstadoCivil}
                nome={nome}
                setNome={setNome}
                cpf={cpf}
                setCpf={setCpf}
                rg={rg}
                setRg={setRg}
                nacionalidade={nacionalidade}
                setNacionalidade={setNacionalidade}
                sexo={sexo}
                setSexo={setSexo}
                telResidencial={telResidencial}
                setTelResidencial={setTelResidencial}
                telComercial={telComercial}
                setTelComercial={setTelComercial}
                celular={celular}
                setCelular={setCelular}
                email={email}
                setEmail={setEmail}
                operadora={operadora}
                setOperadora={setOperadora}
                observacao={observacao}
                setObservacao={setObservacao}
                matricula={matricula}
                setMatricula={setMatricula}
                ultimaMatricula={ultimaMatricula}
                setUltimaMatricula={setUltimaMatricula}
                plano={plano}
                setPlano={setPlano}
                tabela={tabela}
                setTabela={setTabela}
                anamnese={anamnese}
                setAnamnese={setAnamnese}
                disciplina={disciplina}
                setDisciplina={setDisciplina}
                turma={turma}
                setTurma={setTurma}
                professor={professor}
                setProfessor={setProfessor}
                aluno1={aluno1}
                setAluno1={setAluno1}
                aluno2={aluno2}
                setAluno2={setAluno2}
                hasCompanion={hasCompanion}
                setHasCompanion={setHasCompanion}
                companionName={companionName}
                setCompanionName={setCompanionName}
                companionCPF={companionCPF}
                setCompanionCPF={setCompanionCPF}
                companionRG={companionRG}
                setCompanionRG={setCompanionRG}
              />
            ) : (
              <Endereco
                residencial={residencial}
                setResidencial={setResidencial}
                comercial={comercial}
                setComercial={setComercial}
                handleBuscarCEP={handleBuscarCEP}
              />
            )}
          </div>

          {activeTab === "gerais" && (
            <div className="flex flex-col md:flex-row justify-end space-y-4 md:space-y-0 md:space-x-4 mt-8">
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full md:w-auto bg-indigo-600 text-white px-8 py-4 rounded-lg shadow-lg hover:bg-indigo-700 transition transform hover:scale-105"
              >
                Gravar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="w-full md:w-auto bg-red-600 text-white px-8 py-4 rounded-lg shadow-lg hover:bg-red-700 transition transform hover:scale-105"
              >
                Excluir
              </button>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <Modal
          onClose={() => setShowModal(false)}
          onConfirm={handleGenerateTerms}
        />
      )}
    </div>
  );
};

export default CadastroPage;
