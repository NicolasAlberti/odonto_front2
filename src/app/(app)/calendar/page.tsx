"use client";

import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
import FullCalendar, { EventClickArg, DateSelectArg } from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import axios, { AxiosInstance } from "axios";
import Select from "react-select";
import AsyncCreatableSelect from "react-select/async-creatable";
import { AiOutlineReload, AiOutlinePlus, AiOutlineEdit } from "react-icons/ai";
import { MdCheckCircle, MdCancel, MdAssignment } from "react-icons/md";
import { FiAlertTriangle } from "react-icons/fi";
import Modal from "react-modal";
import debounce from "lodash.debounce";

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
  presenceStatus?: "present" | "absent" | "FJ" | "Não Validado";
  validatePresence?: boolean;
  dataSolicitada?: string;
  periodo?: string;
  horarioSolicitado?: string;
  patientId?: string;
  matricula?: string;
  clinic?: string;
  alertStatus?: "active" | "inactive";
}

interface DisciplinaOption {
  value: string;
  label: string;
  isDisabled?: boolean;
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

interface PatientSearchResult {
  id: string;
  nome: string;
  matricula: string;
  clinic?: string;
}

const disciplinaOptions: DisciplinaOption[] = [
  { value: "ALTA TECNOLOGIA", label: "ALTA TECNOLOGIA" },
  { value: "ALTA COMPLEXIDADE", label: "ALTA COMPLEXIDADE" },
  { value: "BUCOMAXILOFACIAL", label: "BUCOMAXILOFACIAL" },
  { value: "COI 1", label: "COI 1" },
  { value: "COI 2", label: "COI 2" },
  { value: "COI 3", label: "COI 3" },
  { value: "CLÍNICA INFANTIL", label: "CLÍNICA INFANTIL" },
  { value: "DIAGNÓSTICO BUCAL", label: "DIAGNÓSTICO BUCAL" },
  { value: "DENTÍSTICA", label: "DENTÍSTICA" },
  { value: "ESTOMATOLOGIA", label: "ESTOMATOLOGIA" },
  { value: "ENDODONTIA", label: "ENDODONTIA" },
  { value: "ESTÉTICA BRANCA E VERMELHA", label: "ESTÉTICA BRANCA E VERMELHA" },
  { value: "GERIATRIA", label: "GERIATRIA" },
  { value: "ODONTOPEDIATRIA", label: "ODONTOPEDIATRIA" },
  { value: "ODONTO HOSPITALAR", label: "ODONTO HOSPITALAR" },
  { value: "ORTODONTIA", label: "ORTODONTIA" },
  { value: "PACIENTES ESPECIAIS", label: "PACIENTES ESPECIAIS" },
  { value: "PERIODONTIA", label: "PERIODONTIA" },
  { value: "REABILITAÇÃO", label: "REABILITAÇÃO" },
  { value: "RADIOLOGIA", label: "RADIOLOGIA" },
];

const disciplinaColors: { [key: string]: string } = {
  "ALTA TECNOLOGIA": "#1E90FF",
  "ALTA COMPLEXIDADE": "#00A878",
  "BUCOMAXILOFACIAL": "#33FFF5",
  "COI 1": "#FFA07A",
  "COI 2": "#20B2AA",
  "COI 3": "#FFD700",
  "CLÍNICA INFANTIL": "#FF69B4",
  "DIAGNÓSTICO BUCAL": "#8A2BE2",
  "DENTÍSTICA": "#FF4500",
  "ESTOMATOLOGIA": "#2E8B57",
  "ENDODONTIA": "#FF6347",
  "ESTÉTICA BRANCA E VERMELHA": "#5031A7",
  GERIATRIA: "#6A5ACD",
  ODONTOPEDIATRIA: "#40E0D0",
  "ODONTO HOSPITALAR": "#DA70D6",
  ORTODONTIA: "#FF8C00",
  "PACIENTES ESPECIAIS": "#FF1493",
  PERIODONTIA: "#00CED1",
  REABILITAÇÃO: "#4682B4",
  RADIOLOGIA: "#D2691E",
};

const customStyles = {};

const api: AxiosInstance = axios.create({
  baseURL: "http://10.95.40.75:8000",
  timeout: 5000,
});

const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<EventData[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDisciplina, setSelectedDisciplina] = useState<DisciplinaOption | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<{ value: string; label: string } | null>(null);
  const [modalIsOpen, setModalIsOpen] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<EventData>>({});
  const [originalFormData, setOriginalFormData] = useState<Partial<EventData>>({});
  const calendarRef = useRef<FullCalendar>(null);
  const [lockedDays, setLockedDays] = useState<LockedDay[]>([]);
  const [lockedTimes, setLockedTimes] = useState<LockedTime[]>([]);
  const [manageLockOpen, setManageLockOpen] = useState<boolean>(false);
  const [viewLocksModalOpen, setViewLocksModalOpen] = useState<boolean>(false);
  const [newLockedDate, setNewLockedDate] = useState<string>("");
  const [newLockedTimeDate, setNewLockedTimeDate] = useState<string>("");
  const [newLockedTimeStart, setNewLockedTimeStart] = useState<string>("09:00");
  const [newLockedTimeEnd, setNewLockedTimeEnd] = useState<string>("17:00");
  const [selectedClinicsForBlockDay, setSelectedClinicsForBlockDay] = useState<DisciplinaOption[] | null>(null);
  const [selectedClinicsForBlockTime, setSelectedClinicsForBlockTime] = useState<DisciplinaOption[] | null>(null);
  const [selectedClinicsForBlockPeriod, setSelectedClinicsForBlockPeriod] = useState<DisciplinaOption[] | null>(null);
  const [newLockedPeriodStart, setNewLockedPeriodStart] = useState<string>("");
  const [newLockedPeriodEnd, setNewLockedPeriodEnd] = useState<string>("");
  const [selectedPatientOption, setSelectedPatientOption] = useState<{
    value: string;
    label: string;
    clinic?: string;
    matricula?: string;
  } | null>(null);
  const [isListView, setIsListView] = useState<boolean>(false);
  const [blockedClinicsForDate, setBlockedClinicsForDate] = useState<string[]>([]);
  const [locksActiveTab, setLocksActiveTab] = useState<"days" | "times">("days");
  const [lockSearchDate, setLockSearchDate] = useState<string>("");
  const [lockSearchClinic, setLockSearchClinic] = useState<string>("");

  const filteredDisciplinaOptions = disciplinaOptions.map((option) => ({
    ...option,
    isDisabled: blockedClinicsForDate.includes(option.value),
  }));

  const fetchEvents = useCallback(async () => {
    try {
      const response = await api.get("/api/events");
      const fetchedEvents: EventData[] = response.data;
      setEvents(fetchedEvents);
      setFilteredEvents(fetchedEvents);
    } catch (err: any) {
      console.error("Erro ao buscar eventos:", err);
      setError("Falha ao carregar eventos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const fetchLocks = useCallback(async () => {
    try {
      const response = await api.get("/api/bloqueios");
      const locks = response.data as LockData[];
      const days = locks
        .filter((lock) => lock.type === "day")
        .map((lock) => ({ id: lock.id, date: lock.date, clinic: lock.clinic }));
      const times = locks
        .filter((lock) => lock.type === "time")
        .map((lock) => ({
          id: lock.id,
          date: lock.date,
          startTime: lock.startTime || "",
          endTime: lock.endTime || "",
          clinic: lock.clinic,
        }));
      setLockedDays(days);
      setLockedTimes(times);
    } catch (err: any) {
      console.error("Erro ao buscar bloqueios:", err);
      setError("Falha ao carregar bloqueios.");
    }
  }, []);

  useEffect(() => {
    fetchLocks();
  }, [fetchLocks]);

  useEffect(() => {
    let tempEvents = [...events];
    if (selectedDisciplina) {
      tempEvents = tempEvents.filter((event) => event.category === selectedDisciplina.value);
    }
    if (selectedDate) {
      const selectedStart = new Date(selectedDate + "T00:00:00");
      const selectedEnd = new Date(selectedDate + "T23:59:59");
      tempEvents = tempEvents.filter((event) => {
        const eventStart = new Date(event.start);
        return eventStart >= selectedStart && eventStart <= selectedEnd;
      });
      if (calendarRef.current) {
        calendarRef.current.getApi().gotoDate(selectedStart);
      }
    }
    if (selectedPeriod) {
      tempEvents = tempEvents.filter((event) => {
        const eventStart = new Date(event.start);
        const hour = eventStart.getHours();
        if (selectedPeriod.value === "MATUTINO") {
          return hour >= 7 && hour < 13;
        } else if (selectedPeriod.value === "VESPERTINO") {
          return hour >= 13 && hour < 18;
        } else if (selectedPeriod.value === "NOTURNO") {
          return hour >= 18 && hour < 23;
        }
        return true;
      });
    }
    setFilteredEvents(tempEvents);
  }, [selectedDisciplina, selectedDate, selectedPeriod, events]);

  const handleEventClick = (clickInfo: EventClickArg | EventData) => {
    let event: EventData | undefined;
    if ("event" in clickInfo) {
      event = events.find((evt) => evt.id === clickInfo.event.id);
    } else {
      event = clickInfo;
    }
    if (event) {
      setSelectedEvent(event);
      setFormData(event);
      setOriginalFormData(event);
      setIsEditing(true);
      setModalIsOpen(true);
      if (event.patientId) {
        setSelectedPatientOption({
          value: event.patientId,
          label: event.pacienteNome || "",
          clinic: event.clinic,
          matricula: event.matricula || "",
        });
      } else {
        setSelectedPatientOption({
          value: event.patientId || "",
          label: event.pacienteNome || "",
          clinic: event.clinic || "",
          matricula: event.matricula || "",
        });
      }
    }
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    const selectedStart = new Date(selectInfo.start);
    const formattedDate = selectedStart.toISOString().split("T")[0];
    const formattedTime = selectedStart.toTimeString().split(":").slice(0, 2).join(":");
    setFormData({
      dataSolicitada: formattedDate,
      horarioSolicitado: formattedTime,
      validatePresence: false,
      createAlert: false,
    });
    setOriginalFormData({});
    setIsEditing(false);
    setSelectedPatientOption(null);
    setModalIsOpen(true);
  };

  const clearFilters = () => {
    setSelectedDisciplina(null);
    setSelectedDate(null);
    setSelectedPeriod(null);
    if (calendarRef.current) {
      calendarRef.current.getApi().today();
    }
  };

  const handleValidatePresence = async (
    eventId: string,
    status: "present" | "absent" | "FJ"
  ) => {
    try {
      const response = await api.put(`/api/events/${eventId}`, {
        presenceStatus: status,
      });
      if (response.status === 200) {
        setEvents((prevEvents) =>
          prevEvents.map((evt) => (evt.id === eventId ? { ...evt, presenceStatus: status } : evt))
        );
        setModalIsOpen(false);
        setSelectedEvent(null);
        setFormData({});
        setOriginalFormData({});
        setIsEditing(false);
      }
    } catch (err: any) {
      console.error("Erro ao validar presença:", err);
      alert(err.response?.data?.error || "Falha ao validar presença. Tente novamente.");
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent) return;
    const confirmDelete = window.confirm("Tem certeza de que deseja excluir este evento?");
    if (!confirmDelete) return;
    try {
      const response = await api.delete(`/api/events/${selectedEvent.id}`);
      if (response.status === 200) {
        setEvents((prevEvents) => prevEvents.filter((evt) => evt.id !== selectedEvent.id));
        setModalIsOpen(false);
        setSelectedEvent(null);
        setFormData({});
        setOriginalFormData({});
        setIsEditing(false);
      }
    } catch (err: any) {
      console.error("Erro ao excluir evento:", err);
      alert(err.response?.data?.error || "Falha ao excluir evento. Tente novamente.");
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.dataSolicitada || !formData.horarioSolicitado || !formData.category || !formData.pacienteNome) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    const startDateTime = `${formData.dataSolicitada}T${formData.horarioSolicitado}:00`;
    const endDate = new Date(startDateTime);
    endDate.setHours(endDate.getHours() + 1);
    const endHours = endDate.getHours().toString().padStart(2, "0");
    const endMinutes = endDate.getMinutes().toString().padStart(2, "0");
    const endDateTimeFormatted = `${formData.dataSolicitada}T${endHours}:${endMinutes}:00`;
    const newEventData = {
      title: `${formData.pacienteNome} - ${formData.category}`,
      start: startDateTime,
      end: endDateTimeFormatted,
      description: formData.description || "",
      location: "",
      category: formData.category || "",
      pacienteNome: formData.pacienteNome || "",
      prontuario: "",
      alunoNome: formData.alunoNome || "",
      alunoRA: "",
      presenceStatus: "Não Validado",
      validatePresence: formData.validatePresence || false,
      dataSolicitada: formData.dataSolicitada || "",
      periodo: formData.periodo || "",
      horarioSolicitado: formData.horarioSolicitado || "",
      patientId: formData.patientId || "",
      matricula: formData.matricula || "",
      clinic: formData.category || "",
      alertStatus: formData.createAlert ? (formData.alertStatus || "active") : undefined,
    };
    if (isDateLocked(formData.dataSolicitada!, formData.category!)) {
      alert("Esta data está bloqueada para a clínica selecionada.");
      return;
    }
    if (
      formData.horarioSolicitado &&
      isTimeLocked(formData.dataSolicitada!, formData.horarioSolicitado!, formData.category!)
    ) {
      alert("Este horário está bloqueado para a clínica selecionada.");
      return;
    }
    try {
      if (isEditing && selectedEvent) {
        const response = await api.put(`/api/events/${selectedEvent.id}`, newEventData);
        if (response.status === 200) {
          setEvents((prevEvents) =>
            prevEvents.map((evt) => (evt.id === selectedEvent.id ? { ...evt, ...newEventData } : evt))
          );
        }
      } else {
        const response = await api.post("/api/events", newEventData);
        if (response.status === 200) {
          const newEvent: EventData = response.data;
          setEvents((prevEvents) => [...prevEvents, newEvent]);
        }
      }
      setModalIsOpen(false);
      setSelectedEvent(null);
      setFormData({});
      setOriginalFormData({});
      setIsEditing(false);
      setSelectedPatientOption(null);
    } catch (err: any) {
      console.error("Erro ao salvar evento:", err);
      alert(err.response?.data?.error || "Falha ao salvar evento. Tente novamente.");
    }
  };

  const handleAddLockedDay = async () => {
    if (!newLockedDate || !selectedClinicsForBlockDay || selectedClinicsForBlockDay.length === 0) {
      alert("Selecione uma data e pelo menos uma clínica para bloquear.");
      return;
    }
    try {
      for (const clinic of selectedClinicsForBlockDay) {
        if (lockedDays.some((ld) => ld.date === newLockedDate && ld.clinic === clinic.value)) {
          alert(`A data ${newLockedDate} já está bloqueada para a clínica ${clinic.label}.`);
          continue;
        }
        await api.post("/api/bloqueios", {
          type: "day",
          date: newLockedDate,
          clinic: clinic.value,
        });
      }
      await fetchLocks();
      setNewLockedDate("");
      setSelectedClinicsForBlockDay(null);
      alert("Bloqueios de dias adicionados com sucesso!");
    } catch (err: any) {
      console.error("Erro ao adicionar bloqueio de data:", err);
      alert("Falha ao adicionar bloqueio. Tente novamente.");
    }
  };

  const handleAddLockedTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newLockedTimeDate ||
      !newLockedTimeStart ||
      !newLockedTimeEnd ||
      !selectedClinicsForBlockTime ||
      selectedClinicsForBlockTime.length === 0
    ) {
      alert("Preencha todos os campos para bloquear o horário.");
      return;
    }
    if (newLockedTimeStart >= newLockedTimeEnd) {
      alert("O horário de início deve ser anterior ao horário de fim.");
      return;
    }
    try {
      for (const clinic of selectedClinicsForBlockTime) {
        if (
          lockedTimes.some(
            (lt) =>
              lt.date === newLockedTimeDate &&
              lt.startTime === newLockedTimeStart &&
              lt.endTime === newLockedTimeEnd &&
              lt.clinic === clinic.value
          )
        ) {
          alert(
            `O horário ${newLockedTimeStart} - ${newLockedTimeEnd} já está bloqueado para a clínica ${clinic.label} na data ${newLockedTimeDate}.`
          );
          continue;
        }
        await api.post("/api/bloqueios", {
          type: "time",
          date: newLockedTimeDate,
          startTime: newLockedTimeStart,
          endTime: newLockedTimeEnd,
          clinic: clinic.value,
        });
      }
      await fetchLocks();
      setNewLockedTimeDate("");
      setNewLockedTimeStart("09:00");
      setNewLockedTimeEnd("17:00");
      setSelectedClinicsForBlockTime(null);
      alert("Bloqueios de horários adicionados com sucesso!");
    } catch (err: any) {
      console.error("Erro ao adicionar bloqueio de horário:", err);
      alert("Falha ao adicionar bloqueio. Tente novamente.");
    }
  };

  const handleAddLockedPeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLockedPeriodStart || !newLockedPeriodEnd || !selectedClinicsForBlockPeriod || selectedClinicsForBlockPeriod.length === 0) {
      alert("Selecione as datas de início e fim e pelo menos uma clínica para bloquear.");
      return;
    }
    const startDate = new Date(newLockedPeriodStart);
    const endDate = new Date(newLockedPeriodEnd);
    if (startDate > endDate) {
      alert("A data de início deve ser anterior ou igual à data de fim.");
      return;
    }
    const dates = [];
    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      dates.push(currentDate.toISOString().split("T")[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    try {
      const blocks = [];
      for (const date of dates) {
        for (const clinic of selectedClinicsForBlockPeriod) {
          if (lockedDays.some((ld) => ld.date === date && ld.clinic === clinic.value)) {
            continue;
          }
          blocks.push({
            type: "day",
            date: date,
            clinic: clinic.value,
          });
        }
      }
      if (blocks.length === 0) {
        alert("As datas selecionadas já estão bloqueadas para as clínicas selecionadas.");
        return;
      }
      const response = await api.post("/api/bloqueios/bulk", { blocks });
      if (response.status === 200) {
        await fetchLocks();
        setNewLockedPeriodStart("");
        setNewLockedPeriodEnd("");
        setSelectedClinicsForBlockPeriod(null);
        alert("Bloqueios de período de datas adicionados com sucesso!");
      } else {
        alert("Falha ao adicionar bloqueio. Tente novamente.");
      }
    } catch (err: any) {
      console.error("Erro ao adicionar bloqueio de período de datas:", err);
      alert("Falha ao adicionar bloqueio. Tente novamente.");
    }
  };

  const handleUnlockDay = async (id: string) => {
    try {
      const response = await api.delete(`/api/bloqueios/${id}`);
      if (response.status === 200) {
        await fetchLocks();
      }
    } catch (err: any) {
      console.error("Erro ao remover bloqueio de data:", err);
      alert("Falha ao remover bloqueio. Tente novamente.");
    }
  };

  const handleUnlockTime = async (id: string) => {
    try {
      const response = await api.delete(`/api/bloqueios/${id}`);
      if (response.status === 200) {
        await fetchLocks();
      }
    } catch (err: any) {
      console.error("Erro ao remover bloqueio de horário:", err);
      alert("Falha ao remover bloqueio. Tente novamente.");
    }
  };

  const isDateLocked = (date: string, clinic: string) =>
    lockedDays.some((ld) => ld.date === date && ld.clinic === clinic);

  const isTimeLocked = (date: string, time: string, clinic: string) => {
    const times = lockedTimes.filter((lt) => lt.date === date && lt.clinic === clinic);
    return times.some((lt) => time >= lt.startTime && time < lt.endTime);
  };

  const renderEventContent = (eventInfo: any) => {
    const { presenceStatus, alertStatus } = eventInfo.event.extendedProps;
    let presenceIcon;
    if (presenceStatus === "present") {
      presenceIcon = <MdCheckCircle className="text-green-500" title="Presente" size={12} />;
    } else if (presenceStatus === "absent") {
      presenceIcon = <MdCancel className="text-red-500" title="Ausente" size={12} />;
    } else if (presenceStatus === "FJ") {
      presenceIcon = <MdAssignment className="text-purple-500" title="Falta Justificada" size={12} />;
    } else if (presenceStatus === "Não Validado") {
      presenceIcon = (
        <AiOutlineReload className="text-yellow-500 animate-spin" title="Não Validado" size={12} />
      );
    }
    let alertIcon;
    if (alertStatus === "active") {
      alertIcon = <FiAlertTriangle className="text-pink-500 ml-1" title="Alerta Ativado" size={12} />;
    }
    return (
      <div className="flex items-center">
        {presenceIcon && <span className="mr-1">{presenceIcon}</span>}
        {alertIcon && <span className="mr-1">{alertIcon}</span>}
        <span className="font-semibold truncate">{eventInfo.event.title}</span>
      </div>
    );
  };

  const generateBlockedEvents = () => {
    const blockedEvents: any[] = [];
    lockedDays.forEach((ld) => {
      blockedEvents.push({
        id: `locked-day-${ld.date}-${ld.clinic}`,
        start: `${ld.date}T00:00:00`,
        end: `${ld.date}T23:59:59`,
        display: "background",
        backgroundColor: "rgba(255, 0, 0, 0.3)",
        extendedProps: { clinic: ld.clinic },
      });
    });
    lockedTimes.forEach((lt) => {
      blockedEvents.push({
        id: `locked-time-${lt.date}-${lt.startTime}-${lt.endTime}-${lt.clinic}`,
        start: `${lt.date}T${lt.startTime}:00`,
        end: `${lt.date}T${lt.endTime}:00`,
        display: "background",
        backgroundColor: "rgba(128, 128, 128, 0.3)",
        extendedProps: { clinic: lt.clinic },
      });
    });
    return blockedEvents;
  };

  const calendarEvents = useMemo(() => {
    return [
      ...filteredEvents.map((event) => ({
        id: event.id,
        title: event.title,
        start: event.start,
        end: event.end,
        description: event.description,
        location: event.location,
        backgroundColor:
          event.alertStatus === "active"
            ? "#FFC0CB"
            : disciplinaColors[event.category || ""] || "#3b82f6",
        textColor: "#ffffff",
        extendedProps: {
          category: event.category,
          pacienteNome: event.pacienteNome,
          prontuario: event.prontuario,
          alunoNome: event.alunoNome,
          alunoRA: event.alunoRA,
          presenceStatus: event.presenceStatus,
          validatePresence: event.validatePresence,
          patientId: event.patientId,
          matricula: event.matricula,
          clinic: event.category,
          alertStatus: event.alertStatus,
        },
      })),
      ...generateBlockedEvents(),
    ];
  }, [filteredEvents, lockedDays, lockedTimes]);

  const loadPatientOptions = useCallback(
    debounce(async (inputValue: string) => {
      if (!inputValue) return [];
      try {
        const response = await api.get("/api/pacientes/search", { params: { q: inputValue } });
        const data: PatientSearchResult[] = response.data;
        const options = data.map((patient) => ({
          value: patient.id,
          label: `${patient.nome} (${patient.matricula})`,
          clinic: patient.clinic,
        }));
        return options;
      } catch (error) {
        console.error("Erro ao buscar pacientes:", error);
        return [];
      }
    }, 300),
    []
  );

  const handlePatientChange = async (
    option: { value: string; label: string; clinic?: string; matricula?: string } | null,
    actionMeta: any
  ) => {
    if (actionMeta.action === "create-option" && option) {
      const [nome, matricula] = option.label.split("(");
      const trimmedMatricula = matricula?.replace(")", "").trim() || "";
      const pacienteNomeCompleto = `${nome.trim()} (${trimmedMatricula})`;
      setSelectedPatientOption({
        value: "",
        label: pacienteNomeCompleto,
        matricula: trimmedMatricula,
        clinic: "",
      });
      setFormData({
        ...formData,
        pacienteNome: pacienteNomeCompleto,
        matricula: trimmedMatricula,
        patientId: "",
        clinic: "",
      });
    } else {
      setSelectedPatientOption(option);
      if (option) {
        const [nome, matricula] = option.label.split("(");
        const trimmedMatricula = matricula?.replace(")", "").trim() || "";
        const pacienteNomeCompleto = `${nome.trim()} (${trimmedMatricula})`;
        setFormData({
          ...formData,
          pacienteNome: pacienteNomeCompleto,
          matricula: trimmedMatricula,
          patientId: option.value,
          clinic: option.clinic || "",
        });
      } else {
        setFormData({ ...formData, pacienteNome: "", matricula: "", patientId: "", clinic: "" });
      }
    }
  };

  useEffect(() => {
    if (isEditing) {
      if (selectedEvent?.patientId) {
        const fetchPatient = async () => {
          try {
            const response = await api.get("/api/pacientes/search", {
              params: { q: selectedEvent.patientId },
            });
            const patients: PatientSearchResult[] = response.data;
            const patient = patients.find((p) => p.id === selectedEvent.patientId);
            if (patient) {
              setSelectedPatientOption({
                value: patient.id,
                label: `${patient.nome} (${patient.matricula})`,
                clinic: patient.clinic || "",
                matricula: patient.matricula || "",
              });
            } else {
              setSelectedPatientOption({
                value: "",
                label: selectedEvent.pacienteNome || "",
                clinic: selectedEvent.clinic || "",
                matricula: selectedEvent.matricula || "",
              });
            }
          } catch (error) {
            console.error("Erro ao buscar paciente para edição:", error);
            setSelectedPatientOption({
              value: "",
              label: selectedEvent.pacienteNome || "",
              clinic: selectedEvent.clinic || "",
              matricula: selectedEvent.matricula || "",
            });
          }
        };
        fetchPatient();
      } else if (selectedEvent?.pacienteNome) {
        setSelectedPatientOption({
          value: "",
          label: selectedEvent.pacienteNome || "",
          clinic: selectedEvent.clinic || "",
          matricula: selectedEvent.matricula || "",
        });
      } else {
        setSelectedPatientOption(null);
      }
    }
  }, [isEditing, selectedEvent]);

  useEffect(() => {
    if (formData.dataSolicitada) {
      const blockedClinics = lockedDays
        .filter((ld) => ld.date === formData.dataSolicitada)
        .map((ld) => ld.clinic);
      const blockedClinicsTime = lockedTimes
        .filter(
          (lt) =>
            lt.date === formData.dataSolicitada &&
            formData.horarioSolicitado &&
            formData.horarioSolicitado >= lt.startTime &&
            formData.horarioSolicitado < lt.endTime
        )
        .map((lt) => lt.clinic);
      const allBlockedClinics = Array.from(new Set([...blockedClinics, ...blockedClinicsTime]));
      setBlockedClinicsForDate(allBlockedClinics);
    }
  }, [formData.dataSolicitada, formData.horarioSolicitado, lockedDays, lockedTimes]);

  const isSameDay = (date1: Date, date2: Date): boolean => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const handleCreateEventFromList = () => {
    setIsEditing(false);
    setSelectedEvent(null);
    setFormData({
      dataSolicitada: selectedDate || "",
      periodo: selectedPeriod ? selectedPeriod.value : "",
      createAlert: false,
    });
    setOriginalFormData({});
    setSelectedPatientOption(null);
    setModalIsOpen(true);
  };

  const getPeriodValue = (periodo: string | undefined) => {
    if (!periodo) return null;
    const found = [
      { value: "MATUTINO", label: "Matutino" },
      { value: "VESPERTINO", label: "Vespertino" },
      { value: "NOTURNO", label: "Noturno" },
    ].find((option) => option.value === periodo);
    return found || null;
  };

  const ListView: React.FC<{
    events: EventData[];
    selectedDate: string | null;
    selectedPeriod: { value: string; label: string } | null;
    onCreateEvent: () => void;
  }> = ({ events, selectedDate, selectedPeriod, onCreateEvent }) => {
    const eventsByCategory = useMemo(() => {
      let eventsOnSelectedDate = events;
      if (selectedDate) {
        const selectedDateObj = new Date(selectedDate + "T00:00:00");
        eventsOnSelectedDate = eventsOnSelectedDate.filter((event) =>
          isSameDay(new Date(event.start), selectedDateObj)
        );
      }
      if (selectedPeriod) {
        eventsOnSelectedDate = eventsOnSelectedDate.filter((event) => {
          const eventStart = new Date(event.start);
          const hour = eventStart.getHours();
          if (selectedPeriod.value === "MATUTINO") return hour >= 7 && hour < 13;
          else if (selectedPeriod.value === "VESPERTINO") return hour >= 13 && hour < 18;
          else if (selectedPeriod.value === "NOTURNO") return hour >= 18 && hour < 23;
          return true;
        });
      }
      eventsOnSelectedDate.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
      const grouped = eventsOnSelectedDate.reduce((acc: { [key: string]: EventData[] }, event) => {
        const category = event.category || "Sem Disciplina";
        if (!acc[category]) acc[category] = [];
        acc[category].push(event);
        return acc;
      }, {});
      return grouped;
    }, [events, selectedDate, selectedPeriod]);

    const getPresenceIcon = (presenceStatus: string | undefined) => {
      if (presenceStatus === "present")
        return <MdCheckCircle className="text-green-500" title="Presente" size={20} />;
      else if (presenceStatus === "absent")
        return <MdCancel className="text-red-500" title="Ausente" size={20} />;
      else if (presenceStatus === "FJ")
        return <MdAssignment className="text-purple-500" title="Falta Justificada" size={20} />;
      else
        return (
          <AiOutlineReload className="text-yellow-500 animate-spin" title="Não Validado" size={20} />
        );
    };

    const getAlertIcon = (alertStatus: string | undefined) => {
      if (alertStatus === "active")
        return <FiAlertTriangle className="text-pink-500 ml-1" title="Alerta Ativado" size={20} />;
      return null;
    };

    return (
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Lista de Eventos</h2>
          <button
            onClick={onCreateEvent}
            className="flex items-center px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
          >
            <AiOutlinePlus className="mr-2" />
            Criar Evento
          </button>
        </div>
        {Object.keys(eventsByCategory).length === 0 ? (
          <p className="text-gray-600 text-center">Nenhum evento encontrado.</p>
        ) : (
          Object.keys(eventsByCategory).map((category) => (
            <div key={category} className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">{category}</h2>
              <div className="space-y-4">
                {eventsByCategory[category].map((event) => (
                  <div
                    key={event.id}
                    className={`p-4 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer flex flex-col ${
                      event.alertStatus === "active" ? "bg-pink-200" : "bg-white"
                    }`}
                    onClick={() => handleEventClick(event)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-bold text-gray-700 flex items-center">
                        {getPresenceIcon(event.presenceStatus)}
                        {event.alertStatus === "active" && getAlertIcon(event.alertStatus)}
                        <span className="ml-2">{event.title}</span>
                      </h3>
                      <span
                        className="inline-block px-2 py-1 rounded text-white text-sm"
                        style={{ backgroundColor: disciplinaColors[category] || "#3b82f6" }}
                      >
                        {category}
                      </span>
                    </div>
                    <p className="text-gray-600">
                      <strong>Aluno:</strong> {event.alunoNome}
                    </p>
                    <p className="text-gray-600">
                      <strong>Paciente:</strong> {event.pacienteNome}
                    </p>
                    <p className="text-gray-600">
                      <strong>Horário:</strong>{" "}
                      {new Date(event.start).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      -{" "}
                      {new Date(event.end).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    {event.description && (
                      <p className="text-gray-600">
                        <strong>Descrição:</strong> {event.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  const handleRefresh = async () => {
    await fetchEvents();
  };

  const filteredLockedDays = useMemo(() => {
    return lockedDays.filter((ld) => {
      if (lockSearchDate && ld.date !== lockSearchDate) return false;
      if (lockSearchClinic && !ld.clinic.toLowerCase().includes(lockSearchClinic.toLowerCase()))
        return false;
      return true;
    });
  }, [lockedDays, lockSearchDate, lockSearchClinic]);

  const filteredLockedTimes = useMemo(() => {
    return lockedTimes.filter((lt) => {
      if (lockSearchDate && lt.date !== lockSearchDate) return false;
      if (lockSearchClinic && !lt.clinic.toLowerCase().includes(lockSearchClinic.toLowerCase()))
        return false;
      return true;
    });
  }, [lockedTimes, lockSearchDate, lockSearchClinic]);

  return (
    <div className="w-full h-screen bg-gray-100 flex flex-col">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg transition-all">
        <div className="max-w-9xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between">
          <h1 className="text-3xl font-bold flex-shrink-0">Calendário da Clínica</h1>
          <div className="flex flex-wrap items-center space-x-2 space-y-2 md:space-y-0">
            <Select
              options={disciplinaOptions}
              value={selectedDisciplina}
              onChange={(option) => setSelectedDisciplina(option)}
              isClearable
              placeholder="Disciplina"
              className="w-40 md:w-48 text-black"
              styles={{
                ...customStyles,
                menu: (provided) => ({ ...provided, zIndex: 50 }),
              }}
            />
            <input
              type="date"
              onChange={(e) => {
                const date = e.target.value ? e.target.value : null;
                setSelectedDate(date);
              }}
              value={selectedDate || ""}
              className="px-3 py-2 rounded border text-black"
            />
            <Select
              options={[
                { value: "MATUTINO", label: "Matutino" },
                { value: "VESPERTINO", label: "Vespertino" },
                { value: "NOTURNO", label: "Noturno" },
              ]}
              value={selectedPeriod}
              onChange={(option) => setSelectedPeriod(option)}
              isClearable
              placeholder="Período"
              className="w-32 md:w-40 text-black"
              styles={{
                ...customStyles,
                menu: (provided) => ({ ...provided, zIndex: 50 }),
              }}
            />
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded transition duration-200"
            >
              Limpar
            </button>
            <button
              onClick={() => setIsListView(!isListView)}
              className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded transition duration-200"
            >
              {isListView ? "Ver Calendário" : "Ver Lista"}
            </button>
            <button
              onClick={() => setManageLockOpen(!manageLockOpen)}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded transition duration-200"
            >
              Gerenciar Bloqueio
            </button>
            <button
              onClick={() => setViewLocksModalOpen(true)}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded transition duration-200"
            >
              Bloqueios Ativos
            </button>
            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded flex items-center transition duration-200"
            >
              <AiOutlineReload className="mr-2" />
              Atualizar
            </button>
          </div>
        </div>
      </header>
      {manageLockOpen && (
        <div className="p-4 bg-white shadow mt-4 mx-4 rounded-lg transition-all">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Gerenciar Bloqueios</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Bloquear Dia Específico</h3>
              <div className="flex flex-col space-y-4">
                <Select
                  options={disciplinaOptions}
                  value={selectedClinicsForBlockDay}
                  onChange={(options) => setSelectedClinicsForBlockDay(options)}
                  isMulti
                  placeholder="Clínicas"
                  styles={customStyles}
                />
                <input
                  type="date"
                  value={newLockedDate}
                  onChange={(e) => setNewLockedDate(e.target.value)}
                  className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleAddLockedDay}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Bloquear
                </button>
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Bloquear Horário Específico</h3>
              <form onSubmit={handleAddLockedTime} className="flex flex-col space-y-4">
                <Select
                  options={disciplinaOptions}
                  value={selectedClinicsForBlockTime}
                  onChange={(options) => setSelectedClinicsForBlockTime(options)}
                  isMulti
                  placeholder="Clínicas"
                  styles={customStyles}
                />
                <input
                  type="date"
                  value={newLockedTimeDate}
                  onChange={(e) => setNewLockedTimeDate(e.target.value)}
                  className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="time"
                    value={newLockedTimeStart}
                    onChange={(e) => setNewLockedTimeStart(e.target.value)}
                    required
                    className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span>até</span>
                  <input
                    type="time"
                    value={newLockedTimeEnd}
                    onChange={(e) => setNewLockedTimeEnd(e.target.value)}
                    required
                    className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Bloquear
                </button>
              </form>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Bloquear Período de Datas</h3>
              <form onSubmit={handleAddLockedPeriod} className="flex flex-col space-y-4">
                <Select
                  options={disciplinaOptions}
                  value={selectedClinicsForBlockPeriod}
                  onChange={(options) => setSelectedClinicsForBlockPeriod(options)}
                  isMulti
                  placeholder="Clínicas"
                  styles={customStyles}
                />
                <div className="flex flex-col space-y-2">
                  <label className="font-semibold text-gray-700">Início:</label>
                  <input
                    type="date"
                    value={newLockedPeriodStart}
                    onChange={(e) => setNewLockedPeriodStart(e.target.value)}
                    className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex flex-col space-y-2">
                  <label className="font-semibold text-gray-700">Fim:</label>
                  <input
                    type="date"
                    value={newLockedPeriodEnd}
                    onChange={(e) => setNewLockedPeriodEnd(e.target.value)}
                    className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Bloquear Período
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
      <div className="flex-1 p-4 overflow-auto">
        {isListView ? (
          <ListView
            events={filteredEvents}
            selectedDate={selectedDate}
            selectedPeriod={selectedPeriod}
            onCreateEvent={handleCreateEventFromList}
          />
        ) : (
          <FullCalendar
            plugins={[timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "timeGridWeek,timeGridDay",
            }}
            ref={calendarRef}
            events={calendarEvents}
            eventContent={renderEventContent}
            eventClick={handleEventClick}
            selectable={true}
            select={handleDateSelect}
            height="100%"
            contentHeight="auto"
            aspectRatio={1}
            locale={ptBrLocale}
            slotMinTime="07:00:00"
            slotMaxTime="23:00:00"
            slotEventOverlap={false}
            slotDuration="00:30:00"
            slotLabelInterval="00:30"
            dayMaxEvents={false}
            eventMaxRows={10}
            expandRows={true}
          />
        )}
      </div>
      <Modal
        isOpen={viewLocksModalOpen}
        onRequestClose={() => setViewLocksModalOpen(false)}
        contentLabel="Bloqueios Ativos"
        className="max-w-4xl w-full mx-4 md:mx-auto mt-10 bg-white p-6 rounded-2xl shadow-2xl flex flex-col"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
        ariaHideApp={false}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">Bloqueios Ativos</h2>
          <button
            onClick={() => setViewLocksModalOpen(false)}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <MdCancel size={24} />
          </button>
        </div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setLocksActiveTab("days")}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors 
          ${
            locksActiveTab === "days"
              ? "bg-indigo-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
            >
              Dias Bloqueados
            </button>
            <button
              onClick={() => setLocksActiveTab("times")}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors 
          ${
            locksActiveTab === "times"
              ? "bg-indigo-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
            >
              Horários Bloqueados
            </button>
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4 w-full md:w-auto">
            <input
              type="date"
              value={lockSearchDate}
              onChange={(e) => setLockSearchDate(e.target.value)}
              className="w-full md:w-auto px-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Filtrar por clínica..."
              value={lockSearchClinic}
              onChange={(e) => setLockSearchClinic(e.target.value)}
              className="w-full md:w-auto px-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex-1 border-t pt-4">
          {locksActiveTab === "days" ? (
            filteredLockedDays.length === 0 ? (
              <p className="text-gray-600 text-center py-4">Nenhum dia bloqueado encontrado.</p>
            ) : (
              <div className="overflow-x-auto overflow-y-auto max-h-80">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-4 py-2 border-b text-sm font-semibold text-left">Data</th>
                      <th className="px-4 py-2 border-b text-sm font-semibold text-left">Clínica</th>
                      <th className="px-4 py-2 border-b text-sm font-semibold text-left">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLockedDays.map((ld) => (
                      <tr key={ld.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 border-b text-sm">{ld.date}</td>
                        <td className="px-4 py-2 border-b text-sm">{ld.clinic}</td>
                        <td className="px-4 py-2 border-b">
                          <button
                            onClick={() => handleUnlockDay(ld.id)}
                            className="text-red-500 hover:text-red-700 font-semibold text-sm"
                          >
                            Desbloquear
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : filteredLockedTimes.length === 0 ? (
            <p className="text-gray-600 text-center py-4">Nenhum horário bloqueado encontrado.</p>
          ) : (
            <div className="overflow-x-auto overflow-y-auto max-h-80">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 border-b text-sm font-semibold text-left">Data</th>
                    <th className="px-4 py-2 border-b text-sm font-semibold text-left">Clínica</th>
                    <th className="px-4 py-2 border-b text-sm font-semibold text-left">Início</th>
                    <th className="px-4 py-2 border-b text-sm font-semibold text-left">Fim</th>
                    <th className="px-4 py-2 border-b text-sm font-semibold text-left">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLockedTimes.map((lt) => (
                    <tr key={lt.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border-b text-sm">{lt.date}</td>
                      <td className="px-4 py-2 border-b text-sm">{lt.clinic}</td>
                      <td className="px-4 py-2 border-b text-sm">{lt.startTime}</td>
                      <td className="px-4 py-2 border-b text-sm">{lt.endTime}</td>
                      <td className="px-4 py-2 border-b">
                        <button
                          onClick={() => handleUnlockTime(lt.id)}
                          className="text-red-500 hover:text-red-700 font-semibold text-sm"
                        >
                          Desbloquear
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>
      {modalIsOpen && (
        <Modal
          isOpen={modalIsOpen}
          onRequestClose={() => {
            setModalIsOpen(false);
            setSelectedEvent(null);
            setFormData({});
            setOriginalFormData({});
            setIsEditing(false);
            setSelectedPatientOption(null);
          }}
          contentLabel={isEditing ? "Editar Evento" : "Criar Novo Evento"}
          className="max-w-4xl w-full mx-4 md:mx-auto mt-10 bg-white p-8 rounded-2xl shadow-2xl overflow-auto"
          overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          ariaHideApp={false}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">
              {isEditing ? "Editar Evento" : "Criar Novo Evento"}
            </h2>
            <button
              onClick={() => {
                setModalIsOpen(false);
                setSelectedEvent(null);
                setFormData({});
                setOriginalFormData({});
                setIsEditing(false);
                setSelectedPatientOption(null);
              }}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <MdCancel size={28} />
            </button>
          </div>
          <form onSubmit={handleFormSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-1 font-semibold text-gray-700">Nome do Aluno:</label>
                <input
                  type="text"
                  value={formData.alunoNome || ""}
                  onChange={(e) => setFormData({ ...formData, alunoNome: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block mb-1 font-semibold text-gray-700">Nome do Paciente:</label>
                <AsyncCreatableSelect
                  cacheOptions
                  loadOptions={loadPatientOptions}
                  defaultOptions
                  value={selectedPatientOption}
                  onChange={handlePatientChange}
                  placeholder="Digite o nome ou matrícula do paciente"
                  isClearable
                  className="react-select-container"
                  classNamePrefix="react-select"
                  styles={customStyles}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-1 font-semibold text-gray-700">Data Solicitada:</label>
                <input
                  type="date"
                  value={formData.dataSolicitada || ""}
                  onChange={(e) => setFormData({ ...formData, dataSolicitada: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block mb-1 font-semibold text-gray-700">Período:</label>
                <Select
                  options={[
                    { value: "MATUTINO", label: "Matutino" },
                    { value: "VESPERTINO", label: "Vespertino" },
                    { value: "NOTURNO", label: "Noturno" },
                  ]}
                  value={getPeriodValue(formData.periodo)}
                  onChange={(option) =>
                    setFormData({ ...formData, periodo: option ? option.value : "" })
                  }
                  isClearable
                  placeholder="Selecione um período"
                  className="react-select-container"
                  classNamePrefix="react-select"
                  styles={customStyles}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-1 font-semibold text-gray-700">Disciplina:</label>
                {blockedClinicsForDate.length > 0 && (
                  <div className="mb-2 text-red-500">
                    Clínicas Bloqueadas: {blockedClinicsForDate.join(", ")}
                  </div>
                )}
                <Select
                  options={filteredDisciplinaOptions}
                  value={
                    disciplinaOptions.find((option) => option.value === formData.category) || null
                  }
                  onChange={(option) =>
                    setFormData({ ...formData, category: option ? option.value : "" })
                  }
                  isClearable
                  placeholder="Selecione uma disciplina"
                  className="react-select-container"
                  classNamePrefix="react-select"
                  styles={customStyles}
                />
              </div>
              <div>
                <label className="block mb-1 font-semibold text-gray-700">Horário Agendado:</label>
                <input
                  type="time"
                  value={formData.horarioSolicitado || ""}
                  onChange={(e) => setFormData({ ...formData, horarioSolicitado: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="createAlert"
                  checked={formData.createAlert || false}
                  onChange={(e) => setFormData({ ...formData, createAlert: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="createAlert" className="ml-2 block text-gray-700">
                  Criar Alerta
                </label>
              </div>
              {formData.createAlert && (
                <Select
                  options={[
                    { value: "active", label: "Ativar Alerta" },
                    { value: "inactive", label: "Desativar Alerta" },
                  ]}
                  value={
                    formData.alertStatus
                      ? {
                          value: formData.alertStatus,
                          label:
                            formData.alertStatus === "active"
                              ? "Ativar Alerta"
                              : "Desativar Alerta",
                        }
                      : null
                  }
                  onChange={(option) =>
                    setFormData({
                      ...formData,
                      alertStatus: option ? (option.value as "active" | "inactive") : undefined,
                    })
                  }
                  isClearable
                  placeholder="Selecione uma opção"
                  className="react-select-container mt-2"
                  classNamePrefix="react-select"
                  styles={customStyles}
                />
              )}
            </div>
            {isEditing && (
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="validatePresence"
                  checked={formData.validatePresence || false}
                  onChange={(e) =>
                    setFormData({ ...formData, validatePresence: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="validatePresence" className="ml-2 block text-gray-700">
                  Validar Presença
                </label>
              </div>
            )}
            {isEditing && formData.validatePresence && (
              <div className="flex justify-center space-x-4 mt-4">
                <button
                  type="button"
                  onClick={() => handleValidatePresence(formData.id!, "present")}
                  className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <MdCheckCircle className="mr-2" size={20} />
                  Presente
                </button>
                <button
                  type="button"
                  onClick={() => handleValidatePresence(formData.id!, "absent")}
                  className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
                >
                  <MdCancel className="mr-2" size={20} />
                  Ausente
                </button>
                <button
                  type="button"
                  onClick={() => handleValidatePresence(formData.id!, "FJ")}
                  className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
                >
                  <MdAssignment className="mr-2" size={20} />
                  FJ
                </button>
              </div>
            )}
            <div>
              <label className="block mb-1 font-semibold text-gray-700">Descrição:</label>
              <textarea
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              ></textarea>
            </div>
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => {
                  setModalIsOpen(false);
                  setSelectedEvent(null);
                  setFormData({});
                  setOriginalFormData({});
                  setIsEditing(false);
                  setSelectedPatientOption(null);
                }}
                className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {isEditing ? <AiOutlineEdit className="mr-2" /> : <AiOutlinePlus className="mr-2" />}
                {isEditing ? "Salvar Alterações" : "Criar Evento"}
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleDeleteEvent}
                  className="flex items-center px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
                >
                  <MdCancel className="mr-2" size={20} />
                  Excluir Evento
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
      <style jsx>{`
        .fc-daygrid-day-background {
          background-color: rgba(255, 0, 0, 0.3) !important;
        }
        .fc-timegrid-slot.fc-timegrid-slot-background {
          background-color: rgba(128, 128, 128, 0.3) !important;
        }
        .fc-event {
          font-size: 12px !important;
          padding: 2px !important;
          height: auto !important;
          min-height: 15px !important;
          white-space: normal !important;
        }
        .fc-event-title {
          white-space: normal !important;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </div>
  );
};

export default CalendarPage;
