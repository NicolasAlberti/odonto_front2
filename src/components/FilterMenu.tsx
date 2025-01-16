import { useState, Fragment } from "react";
import { Menu, Transition } from "@headlessui/react";
import { AiOutlineFilter } from "react-icons/ai";

interface HeaderMenuProps {
  onDisciplinaChange: (value: any) => void;
  selectedDisciplina: any;
  onDateChange: (value: string) => void;
  selectedDate: string | null;
  onPeriodChange: (value: any) => void;
  selectedPeriod: any;
  onClearFilters: () => void;
  onToggleListView: () => void;
  isListView: boolean;
  onManageLockToggle: () => void;
  onViewLocks: () => void;
  onRefresh: () => void;
}

const FilterMenu: React.FC<HeaderMenuProps> = (props) => {
  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-800">Calendário da Clínica</h2>
        <div className="flex items-center space-x-4">
          <Menu as="div" className="relative inline-block text-left">
            <Menu.Button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-md shadow hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition">
              <AiOutlineFilter className="mr-2" /> Filtros
            </Menu.Button>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-300"
              enterFrom="opacity-0 translate-y-2"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-2"
            >
              <Menu.Items className="absolute right-0 mt-2 w-80 origin-top-right bg-white border border-gray-200 divide-y divide-gray-200 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                <div className="p-4 space-y-4">
                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">Disciplina:</label>
                    {/* Componente Select para disciplina */}
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">Data:</label>
                    <input
                      type="date"
                      value={props.selectedDate || ""}
                      onChange={(e) => props.onDateChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">Período:</label>
                    {/* Componente Select para período */}
                  </div>
                  <div className="grid grid-cols-1 gap-2 mt-4">
                    <button
                      onClick={props.onToggleListView}
                      className="w-full px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-md shadow hover:from-purple-700 hover:to-pink-700 transition"
                    >
                      {props.isListView ? "Ver Calendário" : "Ver Lista"}
                    </button>
                    <button
                      onClick={props.onManageLockToggle}
                      className="w-full px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-md shadow hover:from-green-600 hover:to-green-700 transition"
                    >
                      Gerenciar Bloqueio
                    </button>
                    <button
                      onClick={props.onViewLocks}
                      className="w-full px-3 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-md shadow hover:from-purple-600 hover:to-indigo-700 transition"
                    >
                      Bloqueios Ativos
                    </button>
                    <button
                      onClick={props.onRefresh}
                      className="w-full px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-md shadow hover:from-blue-600 hover:to-blue-700 transition"
                    >
                      Atualizar
                    </button>
                    <button
                      onClick={props.onClearFilters}
                      className="w-full px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-md shadow hover:from-red-600 hover:to-red-700 transition"
                    >
                      Limpar Filtros
                    </button>
                  </div>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>
    </header>
  );
};

export default FilterMenu;
