"use client";

import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle, Description } from "@headlessui/react";
import { Download } from "lucide-react";

interface ConsentModalProps {
    onClose: () => void;
    onConfirm: () => Promise<void>;
    dismissLabel?: string;
}

export default function ConsentModal({ onClose, onConfirm, dismissLabel = "Cancelar" }: ConsentModalProps) {
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState("");

    const handleConfirm = async () => {
        setError("");
        setIsGenerating(true);
        try {
            await onConfirm();
        } catch (error) {
            console.error("Erro ao gerar ou baixar o termo:", error);
            setError("Não foi possível gerar ou baixar o termo. Tente novamente.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Dialog open onClose={isGenerating ? () => {} : onClose} className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
            <div className="relative flex min-h-full items-center justify-center p-4">
                <DialogPanel className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8">
                    <DialogTitle className="text-2xl font-bold text-slate-800">Gerar termo de consentimento</DialogTitle>
                    <Description className="mt-2 text-slate-600">
                        Baixe um único PDF com o consentimento livre e esclarecido e o consentimento para tratamento de dados.
                    </Description>
                    {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
                    <div className="mt-6 flex flex-wrap justify-end gap-3">
                        <button type="button" data-autofocus onClick={onClose} disabled={isGenerating} className="rounded-lg bg-slate-100 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50">
                            {dismissLabel}
                        </button>
                        <button type="button" onClick={handleConfirm} disabled={isGenerating} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                            <Download className="h-5 w-5" aria-hidden="true" />
                            {isGenerating ? "Gerando…" : "Gerar e baixar"}
                        </button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
}
