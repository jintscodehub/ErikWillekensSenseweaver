import React, { useState, useRef } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useStore } from "../../store";
import { TopBar } from "../TopBar";
import { NodeList } from "../NodeList";
import { NodeDetails } from "../NodeDetails";
import { Modal } from "../Modal";
import { AlertCircle } from "lucide-react";
import "./OutLiner.css";

function OutLiner() {
  const { nodes, relationships } = useStore();

  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  const handleExportData = () => {
    const data = {
      nodes,
      relationships,
    };

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "outliner-data.json";
    document.body.appendChild(a);
    a.click();

    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleImportData = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result);

        if (data.nodes && data.relationships) {
          localStorage.setItem("nodes", JSON.stringify(data.nodes));
          localStorage.setItem(
            "relationships",
            JSON.stringify(data.relationships)
          );
          window.location.reload();
        } else {
          alert("Invalid data format");
        }
      } catch (error) {
        alert("Error parsing the file");
      }
    };

    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClearData = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all data? This action cannot be undone."
      )
    ) {
      localStorage.removeItem("nodes");
      localStorage.removeItem("relationships");
      window.location.reload();
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col h-screen bg-gray-100">
        <TopBar
          onExportData={handleExportData}
          onImportData={handleImportData}
          onClearData={handleClearData}
          onHelp={() => setIsHelpModalOpen(true)}
        />
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          <div className="w-full md:w-1/2 lg:w-3/5 p-4 overflow-auto">
            <NodeList />
          </div>

          <div className="w-full md:w-1/2 lg:w-2/5 bg-gray-50 p-4 overflow-auto border-t md:border-t-0 md:border-l border-gray-200">
            <NodeDetails />
          </div>
        </div>

        <Modal
          isOpen={isHelpModalOpen}
          onClose={() => setIsHelpModalOpen(false)}
        >
          <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">
              How to Use the Outliner
            </h2>

            <div className="space-y-3 text-sm">
              <div>
                <h3 className="font-medium text-gray-800">Nodes</h3>
                <p className="text-gray-600">
                  Nodes are the basic units of information. Each node can have
                  children, creating a hierarchical structure.
                </p>
              </div>

              <div>
                <h3 className="font-medium text-gray-800">Relationships</h3>
                <p className="text-gray-600">
                  Nodes can be related to each other in various ways (e.g., "is
                  part of", "contains", "relates to"). These relationships work
                  in both directions.
                </p>
              </div>

              <div>
                <h3 className="font-medium text-gray-800">Basic Actions</h3>
                <ul className="list-disc list-inside text-gray-600 ml-2">
                  <li>Click on a node to view its details</li>
                  <li>Click the + button to add a child node</li>
                  <li>Click the link button to create a relationship</li>
                  <li>Drag and drop nodes to reorganize</li>
                  <li>Use the search bar to find nodes</li>
                </ul>
              </div>

              <div className="p-3 bg-primary-50 rounded-md border border-primary-100 flex items-start">
                <AlertCircle
                  size={18}
                  className="text-primary-600 mt-0.5 mr-2 flex-shrink-0"
                />
                <p className="text-primary-800">
                  Data is stored locally in your browser. Use the export/import
                  functions to back up or transfer your data.
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setIsHelpModalOpen(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          style={{ display: "none" }}
          accept=".json"
        />
      </div>
    </DndProvider>
  );
}

export default OutLiner;
