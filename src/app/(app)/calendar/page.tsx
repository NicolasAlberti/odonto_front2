"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useEffect, useState, useRef, useMemo, useCallback, ChangeEvent } from "react";
import FullCalendar from "@fullcalendar/react";
import type { EventClickArg, DateSelectArg, EventContentArg, DatesSetArg } from "@fullcalendar/core";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import axios, { AxiosInstance } from "axios";
import Select, { StylesConfig, ControlProps, OptionProps, MultiValue, SingleValue, ActionMeta } from "react-select";
import AsyncCreatableSelect from "react-select/async-creatable";
import { AiOutlineReload, AiOutlinePlus, AiOutlineEdit, AiOutlineDelete, AiOutlineDown } from "react-icons/ai";
import { FiAlertTriangle, FiPlus, FiHome } from "react-icons/fi";
import {
    MdCalendarToday,
    MdOutlineClear,
    MdList,
    MdCancel,
    MdCalendarViewMonth,
    MdOutlineLock,
    MdClose,
    MdCheckCircle,
    MdAssignment,
    MdOutlineVisibility,
    MdPerson,
    MdAccessTime,
    MdSchool,
} from 'react-icons/md';
import Modal from "react-modal";
import debounce from "lodash.debounce";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';


const pad2 = (num: number) => num.toString().padStart(2, "0");

const formatLocalDate = (date: Date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const parseLocalDate = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day);
};

const localDayRange = (date: string) => {
    const start = parseLocalDate(date);
    start.setHours(0, 0, 0, 0);

    const end = parseLocalDate(date);
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

// --- Tipos e Interfaces ---

type PresenceStatus = "present" | "absent" | "FJ" | "Não Validado";

interface EventData {
    id: string;
    title: string;
    start: string;
    end: string;
    description?: string;
    location?: string;
    category?: string;
    pacienteNome?: string;
    prontuario?: string;
    alunoNome?: string;
    alunoRA?: string;
    presenceStatus?: PresenceStatus;
    validatePresence?: boolean;
    dataSolicitada?: string;
    periodo?: string;
    horarioSolicitado?: string;
    patientId?: string;
    matricula?: string;
    clinic?: string;
    alertStatus?: "active" | "inactive";
    createAlert?: boolean;
}

interface DisciplinaOption {
    value: string;
    label: string;
    isDisabled?: boolean;
}

interface PeriodOption {
    value: string;
    label: string;
}

interface LockedDay {
    id: string;
    date: string;
    clinic: string;
}

interface LockedTime {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    clinic: string;
}

interface LockData {
    id: string;
    type: "day" | "time";
    date: string;
    startTime?: string;
    endTime?: string;
    clinic: string;
    status?: string;
}

interface Patient {
    id: string;
    nome: string;
    matricula: string;
}

interface PatientOption {
    value: string;
    label: string;
    patient: Patient;
}

// Props para Componentes Auxiliares
interface InputFieldProps {
    label: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    required?: boolean;
}

interface LockTableProps<T> {
    headers: string[];
    data: T[];
    renderRow: (item: T) => JSX.Element;
    emptyMessage: string;
}


// --- Constantes ---

const disciplinaOptions: DisciplinaOption[] = [
    { value: "ALTA TECNOLOGIA", label: "ALTA TECNOLOGIA" },
    { value: "ALTA COMPLEXIDADE", label: "ALTA COMPLEXIDADE" },
    { value: "BUCOMAXILOFACIAL", label: "BUCOMAXILOFACIAL" },
    { value: "COI 1", label: "COI 1" },
    { value: "COI 2", label: "COI 2" },
    { value: "COI 2 t1", label: "COI 2 t1" },
    { value: "COI 2 t2", label: "COI 2 t2" },
    { value: "COI 3", label: "COI 3" },
    { value: "COI 3 T1", label: "COI 3 T1" },
    { value: "COI 3 T2", label: "COI 3 T2" },
    { value: "CLÍNICA INFANTIL", label: "CLÍNICA INFANTIL" },
    { value: "DIAGNÓSTICO BUCAL", label: "DIAGNÓSTICO BUCAL" },
    { value: "DENTÍSTICA", label: "DENTÍSTICA" },
    { value: "ESTOMATOLOGIA", label: "ESTOMATOLOGIA" },
    { value: "ENDODONTIA", label: "ENDODONTIA" },
    { value: "ESTÉTICA BRANCA E VERMELHA", label: "ESTÉTICA BRANCA E VERMELHA" },
    { value: "GERIATRIA", label: "GERIATRIA" },
    { value: "ODONTOPEDIATRIA", label: "ODONTOPEDIATRIA" },
    { value: "ODONTO HOSPITALAR", label: "ODONTO HOSPITALAR" },
    { value: "ODONTO HOSPITALAR RES", label: "ODONTO HOSPITALAR RES" },
    { value: "ORTODONTIA", label: "ORTODONTIA" },
    { value: "PACIENTES ESPECIAIS", label: "PACIENTES ESPECIAIS" },
    { value: "PERIODONTIA", label: "PERIODONTIA" },
    { value: "REABILITAÇÃO", label: "REABILITAÇÃO" },
    { value: "REABILITAÇÃO 9ºS", label: "REABILITAÇÃO 9ºS" },
    { value: "RADIOLOGIA", label: "RADIOLOGIA" },
    { value: "TRIAGEM", label: "TRIAGEM" },
    
];

const periodOptions: PeriodOption[] = [
    { value: "MATUTINO", label: "Manhã" },
    { value: "VESPERTINO", label: "Tarde" },
    { value: "NOTURNO", label: "Noite" },
];

const disciplinaColors: { [key: string]: string } = {
    "ALTA TECNOLOGIA": "#1E90FF",
    "ALTA COMPLEXIDADE": "#00A878",
    "BUCOMAXILOFACIAL": "#33FFF5",
    "COI 1": "#FFA07A",
    "COI 2": "#20B2AA",
    "COI 2 t1": "#4a237a",
    "COI 2 t2": "#23557a",
    "COI 3": "#FFD700",
    "COI 3 T1": "#70ee60ff",
    "COI 3 T2": "#87e3ffff",
    "ODONTO HOSPITALAR RES": "#fac492ff",
    "CLÍNICA INFANTIL": "#FF69B4",
    "DIAGNÓSTICO BUCAL": "#8A2BE2",
    "DENTÍSTICA": "#FF4500",
    "ESTOMATOLOGIA": "#2E8B57",
    "ENDODONTIA": "#FF6347",
    "ESTÉTICA BRANCA E VERMELHA": "#5031A7",
    "GERIATRIA": "#6A5ACD",
    "ODONTOPEDIATRIA": "#40E0D0",
    "ODONTO HOSPITALAR": "#DA70D6",
    "ORTODONTIA": "#FF8C00",
    "PACIENTES ESPECIAIS": "#FF1493",
    "PERIODONTIA": "#00CED1",
    "REABILITAÇÃO": "#4682B4",
    "REABILITAÇÃO 9ºS": "#753781ff",
    "RADIOLOGIA": "#D2691E",
    "TRIAGEM": "#479b94ff",
};

const customSelectStyles: StylesConfig<any, any> = {
    control: (provided: any, state: ControlProps<any>) => ({
        ...provided,
        minHeight: '42px',
        borderRadius: '0.5rem',
        borderColor: state.isFocused ? '#3b82f6' : '#d1d5db',
        boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : 'none',
        '&:hover': {
            borderColor: '#3b82f6'
        },
        transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
    }),
    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
    menu: (provided: any) => ({
        ...provided,
        zIndex: 9999,
        borderRadius: '0.5rem',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    }),
    option: (provided: any, state: OptionProps<any>) => ({
        ...provided,
        backgroundColor: state.isDisabled
            ? '#f3f4f6'
            : state.isSelected
            ? '#3b82f6'
            : state.isFocused
            ? '#eff6ff'
            : 'white',
        color: state.isDisabled
            ? '#9ca3af'
            : state.isSelected
            ? 'white'
            : '#1f2937',
        cursor: state.isDisabled ? 'not-allowed' : 'default',
        textDecoration: state.isDisabled ? 'line-through' : 'none',
    }),
};

const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
});

const CalendarEventContent = (eventInfo: EventContentArg) => {
    const presenceStatus = eventInfo.event.extendedProps.presenceStatus as PresenceStatus;
    const alertStatus = eventInfo.event.extendedProps.alertStatus;

    const presenceIcons: Record<PresenceStatus, JSX.Element> = {
        present: <MdCheckCircle className="text-green-400" title="Presente" />,
        absent: <MdCancel className="text-red-400" title="Ausente" />,
        FJ: <MdAssignment className="text-purple-400" title="Falta Justificada" />,
        "Não Validado": <AiOutlineReload className="text-yellow-400 animate-spin" title="Não Validado" />,
    };

    return (
        <div className="flex items-center text-xs font-medium text-white p-1 overflow-hidden h-full">
            {presenceStatus && <span className="mr-1.5 flex-shrink-0">{presenceIcons[presenceStatus]}</span>}
            {alertStatus === "active" && <FiAlertTriangle className="text-pink-300 mr-1.5 flex-shrink-0" title="Alerta Ativado" />}
            <span className="truncate">{eventInfo.event.title}</span>
        </div>
    );
};

// Componente principal da página do calendário
const CalendarPage: React.FC = () => {
    // --- STATE MANAGEMENT ---
    const [events, setEvents] = useState<EventData[]>([]);
    const [filteredEvents, setFilteredEvents] = useState<EventData[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false);

    // Filtros
    const [selectedDisciplina, setSelectedDisciplina] = useState<DisciplinaOption | null>(null);
    const today = formatLocalDate(new Date());
    const [selectedDate, setSelectedDate] = useState<string>(today);
    const [selectedPeriod, setSelectedPeriod] = useState<PeriodOption | null>(null);

    // Modais e Formulários
    const [modalIsOpen, setModalIsOpen] = useState<boolean>(false);
    const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [formData, setFormData] = useState<Partial<EventData>>({});
    const [selectedPatientOption, setSelectedPatientOption] = useState<PatientOption | null>(null);
    const [selectKey, setSelectKey] = useState(1);

    // Bloqueios
    const [lockedDays, setLockedDays] = useState<LockedDay[]>([]);
    const [lockedTimes, setLockedTimes] = useState<LockedTime[]>([]);
    const [manageLockOpen, setManageLockOpen] = useState<boolean>(false);
    const [viewLocksModalOpen, setViewLocksModalOpen] = useState<boolean>(false);
    const [newLockedDate, setNewLockedDate] = useState<string>("");
    const [newLockedTimeDate, setNewLockedTimeDate] = useState<string>("");
    const [newLockedTimeStart, setNewLockedTimeStart] = useState<string>("09:00");
    const [newLockedTimeEnd, setNewLockedTimeEnd] = useState<string>("17:00");
    const [selectedClinicsForBlockDay, setSelectedClinicsForBlockDay] = useState<MultiValue<DisciplinaOption> | null>(null);
    const [selectedClinicsForBlockTime, setSelectedClinicsForBlockTime] = useState<MultiValue<DisciplinaOption> | null>(null);
    const [selectedClinicsForBlockPeriod, setSelectedClinicsForBlockPeriod] = useState<MultiValue<DisciplinaOption> | null>(null);
    const [newLockedPeriodStart, setNewLockedPeriodStart] = useState<string>("");
    const [newLockedPeriodEnd, setNewLockedPeriodEnd] = useState<string>("");
    const [blockedClinicsForDate, setBlockedClinicsForDate] = useState<string[]>([]);
    const [locksActiveTab, setLocksActiveTab] = useState<"days" | "times">("days");
    const [lockSearchDate, setLockSearchDate] = useState<string>("");
    const [lockSearchClinic, setLockSearchClinic] = useState<string>("");

    // Visualização
    const [isListView, setIsListView] = useState<boolean>(false);

    const calendarRef = useRef<FullCalendar>(null);

    // --- API & DATA FETCHING ---
    const fetchEvents = useCallback(async (start?: string, end?: string) => {
        setLoading(true);
        setError(null);
        try {
            const params = { start, end };
            const response = await api.get("/api/events", { params });
            setEvents(response.data);
        } catch (err: any) {
            console.error("Erro ao buscar eventos:", err);
            setError(`Falha ao carregar eventos: ${err.message}. Verifique a URL da API e a conexão.`);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchLocks = useCallback(async () => {
        try {
            const response = await api.get("/api/bloqueios");
            const locks = response.data as LockData[];
            const days = locks.filter(lock => lock.type === "day").map(lock => ({ id: lock.id, date: lock.date, clinic: lock.clinic }));
            const times = locks.filter(lock => lock.type === "time").map(lock => ({
                id: lock.id, date: lock.date, startTime: lock.startTime || "", endTime: lock.endTime || "", clinic: lock.clinic,
            }));
            setLockedDays(days);
            setLockedTimes(times);
        } catch (err: any) {
            console.error("Erro ao buscar bloqueios:", err);
            setError(`Falha ao carregar bloqueios: ${err.message}`);
        }
    }, []);
    
    useEffect(() => {
        setIsClient(true);
        Modal.setAppElement('body'); // Important for accessibility
    }, []);

    useEffect(() => {
        const today = new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 2);
        startDate.setHours(0, 0, 0, 0);

        const endDate = new Date(today);
        endDate.setDate(today.getDate() + 3);
        endDate.setHours(0, 0, 0, 0);

        const startStr = startDate.toISOString();
        const endStr = endDate.toISOString();

        fetchEvents(startStr, endStr);
        fetchLocks();
    }, [fetchEvents, fetchLocks]);

    useEffect(() => {
        if (isListView && selectedDate) {
            const { start: startOfDay, end: endOfDay } = localDayRange(selectedDate);

            fetchEvents(startOfDay.toISOString(), endOfDay.toISOString());
        }
    }, [isListView, selectedDate, fetchEvents]);


    const handleDatesSet = (dateInfo: DatesSetArg) => {
        fetchEvents(dateInfo.startStr, dateInfo.endStr);
    };

    const handleRefresh = useCallback(() => {
        let startStr: string;
        let endStr: string;

        if (!isListView && calendarRef.current) {
            const calendarApi = calendarRef.current.getApi();
            const view = calendarApi.view;
            startStr = view.activeStart.toISOString();
            endStr = view.activeEnd.toISOString();
        } else if (isListView && selectedDate) {
            const { start: startOfDay, end: endOfDay } = localDayRange(selectedDate);
            startStr = startOfDay.toISOString();
            endStr = endOfDay.toISOString();
        } else {
            const today = new Date();
            const startDate = new Date(today);
            startDate.setDate(today.getDate() - 2);
            const endDate = new Date(today);
            endDate.setDate(today.getDate() + 3);
            startStr = startDate.toISOString();
            endStr = endDate.toISOString();
        }

        setLoading(true);
        Promise.all([fetchEvents(startStr, endStr), fetchLocks()]).catch(err => {
            console.error("Erro durante a atualização:", err);
        });
    }, [isListView, selectedDate, fetchEvents, fetchLocks]);


    // --- FILTERS & EVENT HANDLING ---
    useEffect(() => {
        let tempEvents = [...events];
        if (selectedDisciplina) {
            tempEvents = tempEvents.filter(event => event.category === selectedDisciplina.value);
        }
        
        if (selectedDate && isListView) {
            tempEvents = tempEvents.filter(event => formatLocalDate(new Date(event.start)) === selectedDate);
        }

        if (selectedPeriod) {
            tempEvents = tempEvents.filter(event => {
                const eventDate = new Date(event.start);
                // Use local hours and minutes for filtering based on user's timezone
                const timeValue = eventDate.getHours() + eventDate.getMinutes() / 60;

                if (selectedPeriod.value === "MATUTINO") {
                    // 07:00 até 12:00
                    return timeValue >= 7 && timeValue <= 12;
                }
                if (selectedPeriod.value === "VESPERTINO") {
                    // 12:30 até 17:00
                    return timeValue >= 12.5 && timeValue <= 17;
                }
                if (selectedPeriod.value === "NOTURNO") {
                    // 17:30 até 22:00
                    return timeValue >= 17.5 && timeValue <= 22;
                }
                return true;
            });
        }
        setFilteredEvents(tempEvents);
    }, [selectedDisciplina, selectedDate, selectedPeriod, events, isListView]);

    useEffect(() => {
        if (!isListView && calendarRef.current && selectedDate) {
            calendarRef.current.getApi().gotoDate(selectedDate);
        }
    }, [selectedDate, isListView]);

    const handleEventClick = useCallback((clickInfo: EventClickArg | EventData) => {
        const eventId = "event" in clickInfo ? clickInfo.event.id : clickInfo.id;
        const event = events.find(evt => evt.id === eventId);
    
        if (event) {
            const startDate = new Date(event.start);
    
            const year = startDate.getFullYear();
            const month = (startDate.getMonth() + 1).toString().padStart(2, '0');
            const day = startDate.getDate().toString().padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
    
            const hours = startDate.getHours().toString().padStart(2, '0');
            const minutes = startDate.getMinutes().toString().padStart(2, '0');
            const formattedTime = `${hours}:${minutes}`;
            
            setSelectedEvent(event);
            setFormData({
                ...event,
                dataSolicitada: formattedDate,
                horarioSolicitado: formattedTime,
                createAlert: event.alertStatus === 'active'
            });
            setIsEditing(true);
            setSelectKey(k => k + 1);
            setModalIsOpen(true);
        }
    }, [events]);

    const handleDateSelect = (selectInfo: DateSelectArg) => {
        const selectedStart = new Date(selectInfo.start);
        const formattedDate = formatLocalDate(selectedStart);
        const formattedTime = selectedStart.toTimeString().split(":").slice(0, 2).join(":");
        setFormData({
            dataSolicitada: formattedDate,
            horarioSolicitado: formattedTime,
            validatePresence: false,
            createAlert: false,
        });
        setIsEditing(false);
        setSelectedPatientOption(null);
        setSelectKey(k => k + 1);
        setModalIsOpen(true);
    };

    const clearFilters = () => {
        setSelectedDisciplina(null);
        setSelectedDate(today);
        setSelectedPeriod(null);
    };

    // --- FORM & CRUD LOGIC ---
    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.dataSolicitada || !formData.horarioSolicitado || !formData.category || !formData.pacienteNome) {
            toast.warn("Por favor, preencha todos os campos obrigatórios.");
            return;
        }
        
        const startString = `${formData.dataSolicitada}T${formData.horarioSolicitado}:00`;
        
        const startDate = new Date(startString);
        const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

        const formatToLocalISO = (date: Date) => {
            const pad = (num: number) => num.toString().padStart(2, '0');
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
        };
        const endString = formatToLocalISO(endDate);

        const newEventData = {
            title: `${formData.pacienteNome} - ${formData.category}`,
            start: startString,
            end: endString,
            description: formData.description || "",
            location: "",
            category: formData.category || "",
            pacienteNome: formData.pacienteNome || "",
            prontuario: "",
            alunoNome: formData.alunoNome || "",
            alunoRA: "",
            presenceStatus: isEditing ? formData.presenceStatus : "Não Validado",
            validatePresence: formData.validatePresence || false,
            dataSolicitada: formData.dataSolicitada || "",
            periodo: formData.periodo || "",
            horarioSolicitado: formData.horarioSolicitado || "",
            patientId: formData.patientId || "",
            matricula: formData.matricula || "",
            clinic: formData.category || "",
            alertStatus: formData.createAlert ? "active" : "inactive",
        };

        if (isDateLocked(formData.dataSolicitada!, formData.category!) || (formData.horarioSolicitado && isTimeLocked(formData.dataSolicitada!, formData.horarioSolicitado!, formData.category!))) {
            toast.error("Esta data ou horário está bloqueado para a clínica selecionada.");
            return;
        }

        setLoading(true);
        try {
            if (isEditing && selectedEvent) {
                await api.put(`/api/events/${selectedEvent.id}`, newEventData);
                toast.success("Evento atualizado com sucesso!");
            } else {
                await api.post("/api/events", newEventData);
                toast.success("Evento criado com sucesso!");
            }
            closeModal();
            handleRefresh();
        } catch (err: any) {
            console.error("Erro ao salvar evento:", err);
            toast.error(err.response?.data?.detail || "Falha ao salvar evento.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteEvent = async () => {
        if (!selectedEvent || !window.confirm("Tem certeza de que deseja excluir este evento?")) return;
        setLoading(true);
        try {
            await api.delete(`/api/events/${selectedEvent.id}`);
            toast.success("Evento excluído com sucesso!");
            closeModal();
            handleRefresh();
        } catch (err: any) {
            console.error("Erro ao excluir evento:", err);
            toast.error(err.response?.data?.detail || "Falha ao excluir evento.");
        } finally {
            setLoading(false);
        }
    };

    const handleValidatePresence = async (eventId: string, status: "present" | "absent" | "FJ") => {
        const eventToUpdate = events.find(e => e.id === eventId);
        if (!eventToUpdate) {
            toast.error("Erro: Evento não encontrado para validar a presença.");
            return;
        }
    
        const { id, ...eventPayload } = eventToUpdate;
        const updatedEventData = {
            ...eventPayload,
            presenceStatus: status,
        };
    
        setLoading(true);
        try {
            await api.put(`/api/events/${eventId}`, updatedEventData);
            toast.success("Presença atualizada com sucesso!");
            closeModal();
            handleRefresh();
        } catch (err: any) {
            console.error("Erro ao validar presença:", err);
            toast.error(err.response?.data?.detail || "Falha ao validar presença.");
        } finally {
            setLoading(false);
        }
    };

    // --- LOCKS LOGIC (UPDATED) ---
    const handleAddLockedDay = async () => {
        if (!newLockedDate || !selectedClinicsForBlockDay || selectedClinicsForBlockDay.length === 0) {
            toast.warn("Selecione uma data e pelo menos uma clínica.");
            return;
        }
        setLoading(true);
        try {
            const blocksToCreate = Array.from(selectedClinicsForBlockDay).map(clinic => ({
                type: "day",
                date: newLockedDate,
                startTime: "00:00",
                endTime: "23:59",
                clinic: clinic.value,
                status: "ativo",
            }));

            await api.post("/api/bloqueios/bulk", blocksToCreate);

            await fetchLocks();
            setNewLockedDate("");
            setSelectedClinicsForBlockDay(null);
            toast.success("Bloqueios de dia adicionados com sucesso!");
        } catch (err) {
            console.error("Erro ao adicionar bloqueio de dia:", err);
            toast.error("Falha ao adicionar bloqueio de dia.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddLockedTime = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLockedTimeDate || !newLockedTimeStart || !newLockedTimeEnd || !selectedClinicsForBlockTime || selectedClinicsForBlockTime.length === 0) {
            toast.warn("Preencha todos os campos para bloquear um horário.");
            return;
        }
        if (newLockedTimeStart >= newLockedTimeEnd) {
            toast.error("O horário de início deve ser anterior ao horário de fim.");
            return;
        }
        setLoading(true);
        try {
            const blocksToCreate = Array.from(selectedClinicsForBlockTime).map(clinic => ({
                type: "time",
                date: newLockedTimeDate,
                startTime: newLockedTimeStart,
                endTime: newLockedTimeEnd,
                clinic: clinic.value,
                status: "ativo",
            }));

            await api.post("/api/bloqueios/bulk", blocksToCreate);

            await fetchLocks();
            setNewLockedTimeDate("");
            setSelectedClinicsForBlockTime(null);
            toast.success("Bloqueios de horário adicionados com sucesso!");
        } catch (err) {
            console.error("Erro ao adicionar bloqueio de horário:", err);
            toast.error("Falha ao adicionar bloqueio de horário.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddLockedPeriod = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLockedPeriodStart || !newLockedPeriodEnd || !selectedClinicsForBlockPeriod || selectedClinicsForBlockPeriod.length === 0) {
            toast.warn("Preencha todos os campos."); return;
        }
        const startDate = parseLocalDate(newLockedPeriodStart);
        const endDate = parseLocalDate(newLockedPeriodEnd);
        if (startDate > endDate) {
            toast.error("Data de início deve ser anterior ou igual à de fim."); return;
        }

        const dates = [];
        let currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            dates.push(formatLocalDate(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }

        setLoading(true);
        try {
            const blocks = dates.flatMap(date =>
                Array.from(selectedClinicsForBlockPeriod).map(clinic => ({
                    type: "day", 
                    date: date, 
                    startTime: "00:00",
                    endTime: "23:59",
                    clinic: clinic.value, 
                    status: "ativo"
                }))
            );
            if (blocks.length > 0) {
                await api.post("/api/bloqueios/bulk", blocks);
            }
            await fetchLocks();
            setNewLockedPeriodStart("");
            setNewLockedPeriodEnd("");
            setSelectedClinicsForBlockPeriod(null);
            toast.success("Bloqueios de período adicionados!");
        } catch (err) {
            console.error("Erro ao adicionar bloqueio de período:", err); toast.error("Falha ao adicionar bloqueio.");
        } finally { setLoading(false); }
    };

    const handleUnlock = async (id: string) => {
        if (!window.confirm("Tem certeza que deseja desbloquear?")) return;
        setLoading(true);
        try {
            await api.delete(`/api/bloqueios/${id}`);
            await fetchLocks();
            toast.success("Bloqueio removido.");
        } catch (err) {
            console.error("Erro ao remover bloqueio:", err); toast.error("Falha ao remover bloqueio.");
        } finally { setLoading(false); }
    };

    const isDateLocked = (date: string, clinic: string) => lockedDays.some(ld => ld.date === date && ld.clinic === clinic);
    const isTimeLocked = (date: string, time: string, clinic: string) => lockedTimes.some(lt => lt.date === date && lt.clinic === clinic && time >= lt.startTime && time < lt.endTime);

    // --- MEMOIZED VALUES & HELPERS ---
    const calendarEvents = useMemo(() => {
        const mainEvents = filteredEvents.map(event => ({
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            backgroundColor: event.alertStatus === "active" ? "#f472b6" : (disciplinaColors[event.category || ""] || "#3b82f6"),
            borderColor: event.alertStatus === "active" ? "#ec4899" : (disciplinaColors[event.category || ""] || "#2563eb"),
            textColor: "#ffffff",
            extendedProps: { ...event, type: 'event' }
        }));

        const backgroundEvents = [
            ...lockedDays.map(ld => ({
                id: `locked-day-${ld.id}`, start: `${ld.date}T00:00:00`, end: `${ld.date}T23:59:59`,
                display: 'background', backgroundColor: 'rgba(239, 68, 68, 0.2)',
                extendedProps: { clinic: ld.clinic, type: 'lock' }
            })),
            ...lockedTimes.map(lt => ({
                id: `locked-time-${lt.id}`, start: `${lt.date}T${lt.startTime}:00`, end: `${lt.date}T${lt.endTime}:00`,
                display: 'background', backgroundColor: 'rgba(107, 114, 128, 0.2)',
                extendedProps: { clinic: lt.clinic, type: 'lock' }
            }))
        ].filter(bgEvent => !selectedDisciplina || bgEvent.extendedProps.clinic === selectedDisciplina.value);

        return [...mainEvents, ...backgroundEvents];
    }, [filteredEvents, lockedDays, lockedTimes, selectedDisciplina]);

    const debouncedLoad = useCallback(
        debounce(async (inputValue: string, callback: (options: PatientOption[]) => void) => {
            if (!inputValue || inputValue.length < 3) {
                callback([]);
                return;
            }
            try {
                const response = await api.get("/api/pacientes/search", { params: { q: inputValue } });
                const options: PatientOption[] = response.data.map((p: Patient) => ({
                    value: p.id,
                    label: `${p.nome} (${p.matricula || 'N/A'})`,
                    patient: { id: p.id, nome: p.nome, matricula: p.matricula }
                }));
                callback(options);
            } catch (error) {
                console.error("Erro ao buscar pacientes:", error);
                callback([]);
            }
        }, 350),
        []
    );

    const loadPatientOptions = (inputValue: string): Promise<PatientOption[]> =>
        new Promise((resolve) => {
            debouncedLoad(inputValue, resolve);
        });

    const handlePatientChange = (
    newValue: SingleValue<PatientOption> | MultiValue<PatientOption>,
    actionMeta: ActionMeta<PatientOption>
) => {
    const option = newValue as SingleValue<PatientOption>;

    setSelectedPatientOption(option);

    if (actionMeta.action === "create-option" && option) {
        setFormData(prev => ({
            ...prev,
            pacienteNome: option.label,
            matricula: "",
            patientId: ""
        }));
    } else if (option) {
        const { patient } = option;
        setFormData(prev => ({
            ...prev,
            pacienteNome: patient.nome,
            matricula: patient.matricula,
            patientId: patient.id
        }));
    } else {
        setFormData(prev => ({
            ...prev,
            pacienteNome: "",
            matricula: "",
            patientId: ""
        }));
    }
};

    useEffect(() => {
        if (modalIsOpen && isEditing && selectedEvent) {
            if (selectedEvent.pacienteNome) {
                setSelectedPatientOption({
                    value: selectedEvent.patientId || "",
                    label: `${selectedEvent.pacienteNome} (${selectedEvent.matricula || ''})`,
                    patient: {
                        id: selectedEvent.patientId || "",
                        nome: selectedEvent.pacienteNome,
                        matricula: selectedEvent.matricula || ""
                    }
                });
            } else {
                setSelectedPatientOption(null);
            }
        }
    }, [modalIsOpen, isEditing, selectedEvent]);
    
    useEffect(() => {
        if (formData.horarioSolicitado) {
            const [hour, minute] = formData.horarioSolicitado.split(':').map(Number);
            const timeValue = hour + minute / 60;
            
            let newPeriod = "";
            if (timeValue >= 7 && timeValue <= 12) {
                newPeriod = "MATUTINO";
            } else if (timeValue >= 12.5 && timeValue <= 17) {
                newPeriod = "VESPERTINO";
            } else if (timeValue >= 17.5 && timeValue <= 22) {
                newPeriod = "NOTURNO";
            }
            
            if (newPeriod && newPeriod !== formData.periodo) {
                setFormData(prev => ({ ...prev, periodo: newPeriod }));
            }
        }
    }, [formData.horarioSolicitado, formData.periodo]);

    const filteredDisciplinaOptions = useMemo(() => disciplinaOptions.map(option => ({
        ...option,
        isDisabled: blockedClinicsForDate.includes(option.value),
    })), [blockedClinicsForDate]);

    useEffect(() => {
        if (formData.dataSolicitada) {
            const blockedByDay = lockedDays.filter(ld => ld.date === formData.dataSolicitada).map(ld => ld.clinic);
            const blockedByTime = lockedTimes.filter(lt => lt.date === formData.dataSolicitada && formData.horarioSolicitado && formData.horarioSolicitado >= lt.startTime && formData.horarioSolicitado < lt.endTime).map(lt => lt.clinic);
            setBlockedClinicsForDate(Array.from(new Set([...blockedByDay, ...blockedByTime])));
        } else {
            setBlockedClinicsForDate([]);
        }
    }, [formData.dataSolicitada, formData.horarioSolicitado, lockedDays, lockedTimes]);

    const closeModal = () => {
        setModalIsOpen(false);
        setSelectedEvent(null);
        setFormData({});
        setIsEditing(false);
        setSelectedPatientOption(null);
    };

    const handleCreateEventFromList = () => {
        setIsEditing(false);
        setSelectedEvent(null);
        setFormData({
            dataSolicitada: selectedDate || today,
            periodo: selectedPeriod ? selectedPeriod.value : "",
            createAlert: false,
            validatePresence: false,
        });
        setSelectedPatientOption(null);
        setSelectKey(k => k + 1);
        setModalIsOpen(true);
    };

    const filteredLockedDays = useMemo(() => lockedDays.filter(ld =>
        (!lockSearchDate || ld.date === lockSearchDate) &&
        (!lockSearchClinic || ld.clinic.toLowerCase().includes(lockSearchClinic.toLowerCase()))
    ), [lockedDays, lockSearchDate, lockSearchClinic]);

    const filteredLockedTimes = useMemo(() => lockedTimes.filter(lt =>
        (!lockSearchDate || lt.date === lockSearchDate) &&
        (!lockSearchClinic || lt.clinic.toLowerCase().includes(lockSearchClinic.toLowerCase()))
    ), [lockedTimes, lockSearchDate, lockSearchClinic]);

    // --- RENDER ---
    return (
        <div className="w-full h-screen bg-gray-100 flex flex-col font-sans">
            <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} />
            {loading && (
                <div className="fixed inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-[10000]">
                    <div className="animate-spin rounded-full h-14 w-14 border-4 border-t-blue-600 border-gray-200"></div>
                </div>
            )}

            <header className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-b border-gray-200">
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <a href="/" className="flex items-center gap-2 p-2.5 text-gray-600 hover:bg-gray-200 rounded-full transition-colors" title="Voltar ao Início">
                                <FiHome className="text-xl" />
                            </a>
                            <div className="h-8 w-px bg-gray-200"></div>
                            <div className="flex items-center gap-3">
                                <MdCalendarToday className="text-3xl text-blue-600" />
                                <h1 className="text-xl font-bold text-gray-800 hidden md:block">
                                    Calendário Clínico
                                </h1>
                            </div>
                        </div>

                        <div className="flex-1 flex justify-center items-center gap-2 max-w-3xl">
                            <div className="flex-1 max-w-xs">
                                <Select
                                    options={disciplinaOptions} value={selectedDisciplina}
                                    onChange={(newValue) => setSelectedDisciplina(newValue as SingleValue<DisciplinaOption>)}
                                    placeholder="Filtrar por Disciplina" styles={customSelectStyles} isClearable
                                />
                            </div>
                            <input
                                type="date" value={selectedDate || ""} onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-auto px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                            <div className="flex-1 max-w-xs">
                                <Select
                                    options={periodOptions}
                                    value={selectedPeriod}
                                    onChange={(newValue) => setSelectedPeriod(newValue as SingleValue<PeriodOption>)}
                                    placeholder="Filtrar por Período" styles={customSelectStyles} isClearable
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button onClick={handleRefresh} className="p-2.5 hover:bg-gray-200 rounded-full text-gray-600 transition-colors" title="Atualizar dados">
                                <AiOutlineReload className="text-xl" />
                            </button>
                            <button onClick={clearFilters} className="p-2.5 hover:bg-gray-200 rounded-full text-gray-600 transition-colors" title="Limpar filtros">
                                <MdOutlineClear className="text-xl" />
                            </button>
                            <button onClick={() => setIsListView(!isListView)} className="p-2.5 hover:bg-gray-200 rounded-full text-gray-600 transition-colors" title={isListView ? "Modo calendário" : "Modo lista"}>
                                {isListView ? <MdCalendarViewMonth className="text-xl" /> : <MdList className="text-xl" />}
                            </button>
                            <button onClick={() => setViewLocksModalOpen(true)} className="p-2.5 hover:bg-gray-200 rounded-full text-gray-600 transition-colors" title="Ver Bloqueios">
                                <MdOutlineVisibility className="text-xl" />
                            </button>
                            <button onClick={() => setManageLockOpen(!manageLockOpen)} className="p-2.5 hover:bg-gray-200 rounded-full text-gray-600 transition-colors" title="Gerenciar bloqueios">
                                <MdOutlineLock className="text-xl" />
                            </button>
                            <button onClick={handleCreateEventFromList} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                <FiPlus />
                                <span className="hidden lg:block">Novo Evento</span>
                            </button>
                        </div>
                    </div>
                </div>
                {manageLockOpen && (
                    <div className="bg-white border-t border-gray-200 p-4">
                        <div className="max-w-screen-2xl mx-auto">
                            <h3 className="text-lg font-semibold text-gray-700 mb-3">Gerenciar Bloqueios</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <h4 className="font-medium text-gray-600">Bloquear Dia Específico</h4>
                                    <Select options={disciplinaOptions} value={selectedClinicsForBlockDay} onChange={(newValue) => setSelectedClinicsForBlockDay(newValue)} isMulti placeholder="Selecione as clínicas..." styles={customSelectStyles} />
                                    <div className="flex gap-2">
                                        <input type="date" value={newLockedDate} onChange={(e) => setNewLockedDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                        <button onClick={handleAddLockedDay} className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition">Bloquear</button>
                                    </div>
                                </div>
                                <form onSubmit={handleAddLockedTime} className="space-y-2">
                                    <h4 className="font-medium text-gray-600">Bloquear Horário Específico</h4>
                                    <Select options={disciplinaOptions} value={selectedClinicsForBlockTime} onChange={(newValue) => setSelectedClinicsForBlockTime(newValue)} isMulti placeholder="Selecione as clínicas..." styles={customSelectStyles} />
                                    <input type="date" value={newLockedTimeDate} onChange={(e) => setNewLockedTimeDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                    <div className="flex gap-2 items-center">
                                        <input type="time" value={newLockedTimeStart} onChange={(e) => setNewLockedTimeStart(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2" />
                                        <span>até</span>
                                        <input type="time" value={newLockedTimeEnd} onChange={(e) => setNewLockedTimeEnd(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2" />
                                        <button type="submit" className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition">Bloquear</button>
                                    </div>
                                </form>
                                <form onSubmit={handleAddLockedPeriod} className="space-y-2">
                                    <h4 className="font-medium text-gray-600">Bloquear Período de Datas</h4>
                                    <Select options={disciplinaOptions} value={selectedClinicsForBlockPeriod} onChange={(newValue) => setSelectedClinicsForBlockPeriod(newValue)} isMulti placeholder="Selecione as clínicas..." styles={customSelectStyles} />
                                    <div className="flex gap-2 items-center">
                                        <input type="date" value={newLockedPeriodStart} onChange={(e) => setNewLockedPeriodStart(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2" placeholder="Início" />
                                        <span>a</span>
                                        <input type="date" value={newLockedPeriodEnd} onChange={(e) => setNewLockedPeriodEnd(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2" placeholder="Fim" />
                                        <button type="submit" className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition">Bloquear</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </header>

            <main className={`flex-1 overflow-auto p-4 lg:p-6 transition-all duration-300 ${manageLockOpen ? 'pt-56' : 'pt-20'}`}>
                {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-md" role="alert"><p className="font-bold">Erro de Comunicação</p><p>{error}</p></div>}
                {isListView ? (
                    <ListView
                        events={filteredEvents}
                        onEventClick={handleEventClick}
                        selectedDate={selectedDate}
                    />
                ) : (
                    <div className="bg-white p-4 rounded-xl shadow-lg h-full">
                        <FullCalendar
                            ref={calendarRef}
                            plugins={[timeGridPlugin, interactionPlugin]}
                            initialView="timeGridWeek"
                            headerToolbar={{ left: "prev,next today", center: "title", right: "timeGridWeek,timeGridDay" }}
                            events={calendarEvents}
                            eventContent={CalendarEventContent}
                            eventClick={handleEventClick}
                            selectable={true}
                            select={handleDateSelect}
                            datesSet={handleDatesSet}
                            locale={ptBrLocale}
                            height="100%"
                            slotMinTime="07:00:00"
                            slotMaxTime="23:00:00"
                            slotEventOverlap={false}
                            slotDuration="00:30:00"
                            slotLabelInterval="01:00"
                            allDaySlot={false}
                            nowIndicator={true}
                            eventDisplay="block"
                        />
                    </div>
                )}
            </main>

            <Modal
                isOpen={modalIsOpen} onRequestClose={closeModal} contentLabel={isEditing ? "Editar Evento" : "Criar Novo Evento"}
                className="max-w-3xl w-full mx-4 md:mx-auto mt-10 bg-white p-8 rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
                overlayClassName="fixed inset-0 bg-black/60 flex justify-center items-start pt-10 z-50"
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-800">{isEditing ? "Editar Evento" : "Criar Novo Evento"}</h2>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors"><MdClose size={28} /></button>
                </div>
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField label="Nome do Aluno" value={formData.alunoNome || ""} onChange={e => setFormData({ ...formData, alunoNome: e.target.value })} />
                        <div>
                            <label className="block mb-2 font-semibold text-gray-700">Nome do Paciente</label>
                            {isClient && (
                                <AsyncCreatableSelect
                                    key={selectKey}
                                    cacheOptions
                                    defaultOptions
                                    loadOptions={loadPatientOptions}
                                    value={selectedPatientOption}
                                    onChange={handlePatientChange} placeholder="Digite para buscar ou criar..." isClearable
                                    styles={customSelectStyles} formatCreateLabel={(inputValue) => `Criar novo paciente: "${inputValue}"`}
                                    menuPortalTarget={document.body}
                                    noOptionsMessage={() => "Nenhum paciente encontrado."}
                                    loadingMessage={() => "Buscando..."}
                                />
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField label="Data Solicitada" type="date" value={formData.dataSolicitada || ""} onChange={e => setFormData({ ...formData, dataSolicitada: e.target.value })} required />
                        <InputField label="Horário Agendado" type="time" value={formData.horarioSolicitado || ""} onChange={e => setFormData({ ...formData, horarioSolicitado: e.target.value })} required />
                    </div>
                    <div className="grid grid-cols-1">
                        <div>
                            <label className="block mb-2 font-semibold text-gray-700">Disciplina</label>
                            {blockedClinicsForDate.length > 0 && <div className="mb-2 text-sm text-red-600 bg-red-100 p-2 rounded-md">Clínicas bloqueadas: {blockedClinicsForDate.join(", ")}</div>}
                            <Select
                                options={filteredDisciplinaOptions} value={disciplinaOptions.find(o => o.value === formData.category) || null}
                                onChange={(newValue) => {
                                const option = newValue as SingleValue<DisciplinaOption>;
                                setFormData({ ...formData, category: option ? option.value : "" });
                            }}
                                                isClearable placeholder="Selecione uma disciplina" styles={customSelectStyles} required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold text-gray-700">Descrição</label>
                        <textarea value={formData.description || ""} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition" rows={3}></textarea>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center">
                            <input type="checkbox" id="createAlert" checked={formData.createAlert || false} onChange={e => setFormData({ ...formData, createAlert: e.target.checked })} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                            <label htmlFor="createAlert" className="ml-2 text-gray-700">Criar Alerta</label>
                        </div>
                        {isEditing && (
                            <div className="flex items-center">
                                <input type="checkbox" id="validatePresence" checked={formData.validatePresence || false} onChange={e => setFormData({ ...formData, validatePresence: e.target.checked })} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                                <label htmlFor="validatePresence" className="ml-2 text-gray-700">Validar Presença</label>
                            </div>
                        )}
                    </div>
                    {isEditing && formData.validatePresence && (
                        <div className="flex justify-center space-x-4 mt-4 p-4 bg-gray-50 rounded-lg">
                            <button type="button" onClick={() => handleValidatePresence(formData.id!, "present")} className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"><MdCheckCircle className="mr-2" /> Presente</button>
                            <button type="button" onClick={() => handleValidatePresence(formData.id!, "absent")} className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"><MdCancel className="mr-2" /> Ausente</button>
                            <button type="button" onClick={() => handleValidatePresence(formData.id!, "FJ")} className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition"><MdAssignment className="mr-2" /> FJ</button>
                        </div>
                    )}
                    <div className="flex justify-end space-x-4 pt-4 border-t">
                        <button type="button" onClick={closeModal} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">Cancelar</button>
                        {isEditing && <button type="button" onClick={handleDeleteEvent} className="flex items-center px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"><AiOutlineDelete className="mr-2" /> Excluir</button>}
                        <button type="submit" className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                            {isEditing ? <AiOutlineEdit className="mr-2" /> : <AiOutlinePlus className="mr-2" />}
                            {isEditing ? "Salvar Alterações" : "Criar Evento"}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={viewLocksModalOpen} onRequestClose={() => setViewLocksModalOpen(false)} contentLabel="Bloqueios Ativos"
                className="max-w-4xl w-full mx-4 md:mx-auto mt-10 bg-white p-6 rounded-2xl shadow-2xl flex flex-col max-h-[80vh]"
                overlayClassName="fixed inset-0 bg-black/60 flex justify-center items-center z-50"
            >
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-gray-800">Bloqueios Ativos</h2>
                    <button onClick={() => setViewLocksModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><MdClose size={24} /></button>
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4 flex-shrink-0">
                    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                        <button onClick={() => setLocksActiveTab("days")} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${locksActiveTab === "days" ? "bg-white shadow text-blue-600" : "text-gray-600 hover:bg-gray-200"}`}>Dias</button>
                        <button onClick={() => setLocksActiveTab("times")} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${locksActiveTab === "times" ? "bg-white shadow text-blue-600" : "text-gray-600 hover:bg-gray-200"}`}>Horários</button>
                    </div>
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-2 w-full md:w-auto">
                        <input type="date" value={lockSearchDate} onChange={e => setLockSearchDate(e.target.value)} className="w-full md:w-auto px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                        <input type="text" placeholder="Filtrar por clínica..." value={lockSearchClinic} onChange={e => setLockSearchClinic(e.target.value)} className="w-full md:w-auto px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto border-t pt-4">
                    {locksActiveTab === 'days' ? (
                        <LockTable headers={["Data", "Clínica", "Ação"]} data={filteredLockedDays} renderRow={(ld) => (
                            <tr key={ld.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 border-b border-gray-200 text-sm">{new Date(ld.date + 'T00:00:00').toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                <td className="px-4 py-3 border-b border-gray-200 text-sm">{ld.clinic}</td>
                                <td className="px-4 py-3 border-b border-gray-200"><button onClick={() => handleUnlock(ld.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Desbloquear</button></td>
                            </tr>
                        )} emptyMessage="Nenhum dia bloqueado encontrado." />
                    ) : (
                        <LockTable headers={["Data", "Clínica", "Início", "Fim", "Ação"]} data={filteredLockedTimes} renderRow={(lt) => (
                            <tr key={lt.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 border-b border-gray-200 text-sm">{new Date(lt.date + 'T00:00:00').toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                <td className="px-4 py-3 border-b border-gray-200 text-sm">{lt.clinic}</td>
                                <td className="px-4 py-3 border-b border-gray-200 text-sm">{lt.startTime}</td>
                                <td className="px-4 py-3 border-b border-gray-200 text-sm">{lt.endTime}</td>
                                <td className="px-4 py-3 border-b border-gray-200"><button onClick={() => handleUnlock(lt.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Desbloquear</button></td>
                            </tr>
                        )} emptyMessage="Nenhum horário bloqueado encontrado." />
                    )}
                </div>
            </Modal>
            <style jsx global>{`
                :root {
                    --fc-border-color: #e5e7eb;
                    --fc-daygrid-event-dot-width: 8px;
                    --fc-list-event-dot-width: 10px;
                    --fc-event-bg-color: #3b82f6;
                    --fc-event-border-color: #2563eb;
                    --fc-event-text-color: #ffffff;
                    --fc-today-bg-color: rgba(59, 130, 246, 0.05);
                    --fc-button-bg-color: #ffffff;
                    --fc-button-text-color: #374151;
                    --fc-button-border-color: #d1d5db;
                    --fc-button-hover-bg-color: #f9fafb;
                    --fc-button-active-bg-color: #f3f4f6;
                }
                .fc {
                    font-family: inherit;
                }
                .fc .fc-toolbar-title {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: #1f2937;
                }
                .fc .fc-button {
                    padding: 0.5rem 1rem;
                    font-size: 0.875rem;
                    text-transform: capitalize;
                    border-radius: 0.5rem;
                    transition: all 0.2s ease-in-out;
                }
                .fc .fc-button-primary:not(:disabled).fc-button-active, .fc .fc-button-primary:not(:disabled):active {
                    background-color: #3b82f6;
                    border-color: #3b82f6;
                    color: white;
                }
                .fc .fc-timegrid-slot {
                    height: 3.5em;
                }
                .fc .fc-event {
                    border-radius: 4px;
                    border-width: 1px;
                    cursor: pointer;
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .fc .fc-event:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                }
                .fc-v-event .fc-event-main {
                    padding: 2px 4px;
                }
                .fc-day-disabled {
                    background: repeating-linear-gradient(45deg, rgba(209, 213, 219, 0.15), rgba(209, 213, 219, 0.15) 10px, transparent 10px, transparent 20px) !important;
                }
            `}</style>
        </div>
    );
};


// --- COMPONENTES AUXILIARES ---

const InputField = ({ label, type = "text", value, onChange, required = false }: InputFieldProps) => (
    <div>
        <label className="block mb-2 font-semibold text-gray-700">{label}</label>
        <input
            type={type} value={value} onChange={onChange} required={required}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
    </div>
);

const LockTable = <T extends { id: string }>({ headers, data, renderRow, emptyMessage }: LockTableProps<T>) => {
    if (data.length === 0) {
        return <p className="text-gray-500 text-center py-4">{emptyMessage}</p>;
    }
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse">
                <thead>
                    <tr className="bg-gray-100">
                        {headers.map(h => <th key={h} className="px-4 py-2 border-b-2 border-gray-200 text-sm font-semibold text-left text-gray-600">{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {data.map(item => renderRow(item))}
                </tbody>
            </table>
        </div>
    );
};

const getPresenceIcon = (status: EventData['presenceStatus'], size: number = 22) => {
    const commonClasses = "flex-shrink-0";
    const icons: Record<PresenceStatus, JSX.Element> = {
        present: <MdCheckCircle className={`text-green-500 ${commonClasses}`} title="Presente" size={size} />,
        absent: <MdCancel className={`text-red-500 ${commonClasses}`} title="Ausente" size={size} />,
        FJ: <MdAssignment className={`text-purple-500 ${commonClasses}`} title="Falta Justificada" size={size} />,
        "Não Validado": <AiOutlineReload className={`text-yellow-500 animate-spin ${commonClasses}`} title="Não Validado" size={size} />,
    };
    if (!status) return icons["Não Validado"];
    return icons[status];
};

const EventRow = React.memo<{ event: EventData; onEventClick: (event: EventData) => void; }>(({ event, onEventClick }) => {
    const categoryColor = disciplinaColors[event.category || ''] || '#3b82f6';
    // --- ALTERADO: Cor da borda e fundo para alertas ---
    const borderColor = event.alertStatus === "active" ? "#ef4444" : categoryColor; // Vermelho mais forte
    const backgroundClass = event.alertStatus === "active" ? "bg-red-100 hover:bg-red-200" : "bg-white hover:bg-gray-50"; // Fundo mais forte

    return (
        <div
            onClick={() => onEventClick(event)}
            className={`${backgroundClass} rounded-lg shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer flex flex-col`}
            style={{ borderLeft: `5px solid ${borderColor}` }}
        >
            <div className="p-4 flex flex-col md:flex-row md:items-center gap-4 flex-1">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                        <MdPerson className="text-blue-600 flex-shrink-0" size={20} />
                        <p className="text-base font-bold text-gray-800 truncate" title={event.pacienteNome}>
                            {event.pacienteNome || 'Paciente não informado'}
                        </p>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
                        <MdAssignment className="text-gray-400 flex-shrink-0" size={20} />
                        <p className="truncate" title={event.category}>
                            {event.category || 'Clínica não informada'}
                        </p>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                        <MdSchool className="text-gray-400 flex-shrink-0" size={20} />
                        <p className="truncate" title={event.alunoNome}>
                            {event.alunoNome || 'Aluno não informado'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto md:border-l md:pl-4">
                    <MdAccessTime size={20} className="text-gray-400 flex-shrink-0" />
                    <p className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                        {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        <span className="font-normal text-gray-500 mx-1">-</span>
                        {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
                
                <div className="flex items-center justify-end gap-4 w-full md:w-auto md:pl-4">
                    {getPresenceIcon(event.presenceStatus)}
                    {event.alertStatus === "active" && (
                        <FiAlertTriangle className="text-pink-500 flex-shrink-0" title="Alerta Ativado" size={22} />
                    )}
                </div>
            </div>
            {/* --- ALTERADO: Estilo da observação --- */}
            {event.description && (
                <div className="border-t bg-gray-50/70 px-4 py-3 text-sm text-gray-800">
                    <strong className="font-extrabold text-gray-900">Observações:</strong> {event.description}
                </div>
            )}
        </div>
    );
});
EventRow.displayName = 'EventRow';

const CategoryAccordion = React.memo<{
    category: string;
    events: EventData[];
    onEventClick: (event: EventData) => void;
    isOpen: boolean;
    onToggle: (category: string) => void;
}>(({ category, events, onEventClick, isOpen, onToggle }) => {
    const categoryColor = disciplinaColors[category] || '#6b7280';

    return (
        <div className="bg-white/60 rounded-xl shadow-sm overflow-hidden">
            <button
                onClick={() => onToggle(category)}
                className="w-full flex items-center justify-between p-4 text-left transition-colors duration-200 hover:bg-gray-50"
            >
                <div className="flex items-center gap-4">
                    <div className="w-2 h-8 rounded-full" style={{ backgroundColor: categoryColor }}></div>
                    <h3 className="text-xl font-bold text-gray-800">{category}</h3>
                    <span className="px-2.5 py-0.5 bg-gray-200 text-gray-700 text-xs font-semibold rounded-full">
                        {events.length}
                    </span>
                </div>
                <AiOutlineDown
                    className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    size={20}
                />
            </button>

            <div
                className={`transition-all duration-500 ease-in-out ${isOpen ? 'grid' : 'hidden'} grid-rows-[1fr]`}
            >
                <div className="overflow-hidden">
                    <div className="p-4 bg-gray-50 space-y-4">
                        {events.map(event => (
                            <EventRow key={event.id} event={event} onEventClick={onEventClick} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
});
CategoryAccordion.displayName = 'CategoryAccordion';

const ListView: React.FC<{
    events: EventData[];
    onEventClick: (event: EventData) => void;
    selectedDate: string;
}> = ({ events, onEventClick, selectedDate }) => {

    const [patientSearchTerm, setPatientSearchTerm] = useState("");

    const filteredEvents = useMemo(() => {
        if (!patientSearchTerm) {
            return events;
        }
        return events.filter(event =>
            event.pacienteNome?.toLowerCase().includes(patientSearchTerm.toLowerCase())
        );
    }, [events, patientSearchTerm]);

    const eventsByCategory = useMemo(() => {
        const grouped = filteredEvents.reduce((acc: { [key: string]: EventData[] }, event) => {
            const category = event.category || "Sem Disciplina";
            if (!acc[category]) acc[category] = [];
            acc[category].push(event);
            return acc;
        }, {});
        for (const category in grouped) {
            grouped[category].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
        }
        return grouped;
    }, [filteredEvents]);

    const categoryOrder = useMemo(() => Object.keys(eventsByCategory).sort(), [eventsByCategory]);
    
    const [openCategory, setOpenCategory] = useState<string | null>(null);

    useEffect(() => {
        if (categoryOrder.length > 0 && (openCategory === null || !categoryOrder.includes(openCategory))) {
            setOpenCategory(categoryOrder[0]);
        } else if (categoryOrder.length === 0) {
            setOpenCategory(null);
        }
    }, [categoryOrder, openCategory]);

    const handleToggleCategory = useCallback((category: string) => {
        setOpenCategory(prev => (prev === category ? null : category));
    }, []);

    return (
        <div className="max-w-screen-xl mx-auto mt-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <h2 className="text-3xl font-bold text-gray-800">
                    Agendamentos para {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: 'long', year: 'numeric' })}
                </h2>
                <div className="w-full md:w-auto md:max-w-xs">
                    <input
                        type="text"
                        value={patientSearchTerm}
                        onChange={(e) => setPatientSearchTerm(e.target.value)}
                        placeholder="Buscar paciente..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                </div>
            </div>

            {categoryOrder.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg shadow-md">
                    <MdCalendarToday size={56} className="mx-auto text-gray-300" />
                    <h3 className="mt-5 text-2xl font-semibold text-gray-700">Nenhum evento encontrado</h3>
                    <p className="mt-2 text-gray-500">
                        {patientSearchTerm ? "Nenhum paciente encontrado com esse nome." : "Não há agendamentos para a data e filtros selecionados."}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {categoryOrder.map(category => (
                        <CategoryAccordion
                            key={category}
                            category={category}
                            events={eventsByCategory[category]}
                            onEventClick={onEventClick}
                            isOpen={openCategory === category}
                            onToggle={handleToggleCategory}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};


export default CalendarPage;
