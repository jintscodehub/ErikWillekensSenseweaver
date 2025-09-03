import React from "react";
import { Plus, Database, Trash, HelpCircle } from "lucide-react";
import { SearchBar } from "./SearchBar";

export const TopBar = ({
  onAddNode,
  onExportData,
  onImportData,
  onClearData,
  onHelp,
}) => {
  return (
    <div
      className="bg-white border-b border-gray-200 py-2 px-4 
    flex items-center gap-4"
    >
      {/* <div className="flex items-center space-x-2">
        <button
          onClick={onAddNode}
          className="flex items-center px-3 py-1.5 bg-primary-600 text-white 
          rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 
          focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          <Plus size={18} className="mr-1" />
          <span>New Node</span>
        </button>
      </div> */}
      <div className="flex-1">
        <SearchBar />
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={onExportData}
          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          title="Export Data"
        >
          <Database size={18} />
        </button>

        <button
          onClick={onImportData}
          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          title="Import Data"
        >
          <Database size={18} />
        </button>

        <button
          onClick={onClearData}
          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          title="Clear All Data"
        >
          <Trash size={18} />
        </button>

        <button
          onClick={onHelp}
          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          title="Help"
        >
          <HelpCircle size={18} />
        </button>
      </div>
    </div>
  );
};
