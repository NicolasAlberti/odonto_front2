import { saveAs } from "file-saver";

export async function downloadConsentTerm(apiBaseUrl: string, patientId: string): Promise<void> {
    const response = await fetch(`${apiBaseUrl}/api/generate_terms/${encodeURIComponent(patientId)}`, {
        method: "POST",
        headers: { Accept: "application/pdf" },
    });
    if (!response.ok) {
        throw new Error(`Falha ao gerar o termo (${response.status})`);
    }

    const pdf = await response.blob();
    if (pdf.type !== "application/pdf" || pdf.size === 0) {
        throw new Error("A API não retornou um PDF válido");
    }
    saveAs(pdf, "TERMO_CONSENTIMENTO_UNIFICADO.pdf");
}
