import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Check, X, Link, ArrowRight, ArrowLeft, Plus } from "lucide-react";
import { useStore } from "../store";

export const NodeDetailsForm = ({
  position,
  sourceId,
  targetId: propTargetId,
  initialShowFullForm = false,
  onSubmit,
  onCancel,
  onCreateNewNodeRequest,
}) => {
  const { nodes, nodeTypesList } = useStore();
  const node = nodes[sourceId];
  const [nodeDescription, setNodeDescription] = useState(
    node?.description || ""
  );
  // const [nodeType, setNodeType] = useState(node?.nodeType || "");
  const [isNodeType, setIsNodeType] = useState(node?.isNodeType || false);
  const [selectedTargetIds, setSelectedTargetIds] = useState([]);
  const [type, setType] = useState("isFoundedBy");
  const [categoryType, setCategoryType] = useState("");
  const [relationDescription, setRelationDescription] = useState("");
  const [relationDirection, setRelationDirection] = useState("outgoing");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFullForm, setShowFullForm] = useState(initialShowFullForm);
  const inputRef = useRef(null);
  const selectRef = useRef(null);

  useEffect(() => {
    // Focus the input when the form appears
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    // Update targetId when prop changes (from newly created node)
    if (propTargetId) {
      setSelectedTargetIds([propTargetId]);
      const selectedNode = nodes[propTargetId];
      if (selectedNode) {
        setSearchTerm(selectedNode.title);
        setShowFullForm(true);
      }
    }
  }, [propTargetId, nodes]);

  const sourceNode = nodes[sourceId];
  const potentialTargets = Object.values(nodes).filter(
    (node) =>
      node.id !== sourceId &&
      node.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedTargetIds.length === 0) return;

    onSubmit({
      targetId: selectedTargetIds,
      type,
      categoryType,
      isNodeType,
      nodeDescription,
      relationDescription,
      direction: relationDirection,
    });
  };

  const handleTargetSelect = (nodeId) => {
    setSelectedTargetIds((prev) => {
      if (prev.includes(nodeId)) {
        // Remove if already selected
        return prev.filter((id) => id !== nodeId);
      } else {
        // Add if not selected
        return [...prev, nodeId];
      }
    });

    // Update search term to show the first selected node's title
    if (selectedTargetIds.length === 0) {
      const selectedNode = nodes[nodeId];
      setSearchTerm(selectedNode.title);
    }

    if (!showFullForm) {
      setShowFullForm(true);
    }
  };

  const handleCreateNewNode = (nodeType) => {
    if (onCreateNewNodeRequest) {
      const currentRelationshipData = {
        type,
        categoryType,
        description: relationDescription,
        direction: relationDirection,
      };

      onCreateNewNodeRequest(
        nodeType,
        position,
        sourceId,
        currentRelationshipData
      );
    }
  };

  const getRelationshipLabel = (type) => {
    switch (type) {
      case "isFoundedBy":
        return "is founded by";
      case "isFounderOf":
        return "is founder of";
      case "isPartOf":
        return "is part of";
      case "contains":
        return "contains";
      case "relatesTo":
        return "relates to";
      case "dependsOn":
        return "depends on";
      case "supports":
        return "supports";
      default:
        return type;
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute z-10"
      style={{
        left: position.x,
        top: position.y,
        minWidth: "380px",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white rounded-lg shadow-lg border-2 border-primary-200 p-3">
        <div className="mb-2 text-xs text-gray-500 flex items-center">
          <Link size={12} className="mr-1 text-primary-600" />
          Adding details to:{" "}
          <span className="font-medium text-gray-700 ml-1">
            "{sourceNode?.title}"
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2">
          {/* <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                className="w-full px-2 py-1 text-sm border-0 border-b border-gray-300 focus:outline-none focus:border-primary-500 bg-transparent"
                placeholder="Search for target node..."
                autoComplete="off"
                disabled={!!propTargetId}
              />
              {!propTargetId && (
                <div className="absolute right-0 top-0 h-full flex items-center">
                  <div className="w-0.5 h-4 bg-primary-500 animate-pulse"></div>
                </div>
              )}
            </div> */}

          {searchTerm && potentialTargets.length > 0 && !propTargetId && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="max-h-32 overflow-y-auto border border-gray-200 rounded"
            >
              {potentialTargets.slice(0, 5).map((node) => (
                <div
                  key={node.id}
                  className={`flex items-center px-2 py-1 text-sm hover:bg-gray-100 transition-colors ${
                    selectedTargetIds.includes(node.id) ? "bg-primary-50" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedTargetIds.includes(node.id)}
                    onChange={() => handleTargetSelect(node.id)}
                    className="mr-2 h-3 w-3 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span
                    className={
                      selectedTargetIds.includes(node.id)
                        ? "text-primary-700 font-medium"
                        : ""
                    }
                  >
                    {node.title}
                  </span>
                </div>
              ))}
            </motion.div>
          )}

          {(showFullForm || propTargetId) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-2"
            >
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Describe (optional):
                </label>
                <textarea
                  value={nodeDescription}
                  onChange={(e) => setNodeDescription(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                  rows={2}
                  placeholder="Enter additional details..."
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is-node-type"
                  checked={isNodeType}
                  onChange={(e) => setIsNodeType(e.target.checked)}
                  className="h-3 w-3 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="is-node-type"
                  className="ml-2 block text-xs text-gray-700"
                >
                  This node represents a new Node Type
                </label>
              </div>

              {isNodeType && (
                <div className="p-2 bg-blue-50 rounded-md border border-blue-200">
                  <p className="text-xs text-blue-800">
                    <strong>Note:</strong> This node will be available as a Node
                    Type option for future nodes.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Template
                </label>
                <select
                  ref={selectRef}
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary-500"
                >
                  <option value="isFoundedBy">is founded by</option>
                  <option value="isFounderOf">is founder of</option>
                  <option value="isPartOf">is part of</option>
                  <option value="contains">contains</option>
                  <option value="relatesTo">relates to</option>
                  <option value="dependsOn">depends on</option>
                  <option value="supports">supports</option>
                </select>
              </div>
              {/* <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Relationship Category
                </label>
                <select
                  value={categoryType}
                  onChange={(e) => setCategoryType(e.target.value)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary-500"
                >
                  <option value="">Select category...</option>
                  {nodeTypesList.map((nodeType) => (
                    <option key={nodeType} value={nodeType}>
                      {nodeType}
                    </option>
                  ))}
                </select>
              </div> */}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Relation Description
                </label>
                <textarea
                  value={relationDescription}
                  onChange={(e) => setRelationDescription(e.target.value)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary-500 resize-none"
                  rows={2}
                  placeholder="Describe the relationship..."
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 flex items-center">
                  Relation Direction
                  {relationDirection === "outgoing" ? (
                    <ArrowRight size={14} className="ml-2 text-primary-600" />
                  ) : (
                    <ArrowLeft size={14} className="ml-2 text-secondary-600" />
                  )}
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="outgoing"
                      checked={relationDirection === "outgoing"}
                      onChange={(e) => setRelationDirection(e.target.value)}
                      className="mr-1 h-3 w-3 text-primary-600"
                    />
                    <span className="text-xs">Outgoing</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="incoming"
                      checked={relationDirection === "incoming"}
                      onChange={(e) => setRelationDirection(e.target.value)}
                      className="mr-1 h-3 w-3 text-secondary-600"
                    />
                    <span className="text-xs">Incoming</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Target Node
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onKeyDown={handleKeyDown}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary-500"
                    placeholder="Search for target node..."
                    autoComplete="off"
                    disabled={!!propTargetId}
                  />
                  {!propTargetId && (
                    <div className="absolute right-0 top-0 h-full flex items-center">
                      <div className="w-0.5 h-4 bg-primary-500 animate-pulse"></div>
                    </div>
                  )}
                </div>

                {/* No nodes found message */}
                {searchTerm &&
                  potentialTargets.length === 0 &&
                  !propTargetId && (
                    <div className="text-center py-2">
                      <p className="text-gray-500 text-sm mb-2">
                        No nodes found matching "{searchTerm}". <br />
                        Create a new one instead.{" "}
                      </p>

                      <div className="flex space-x-2 mt-1 justify-center">
                        <button
                          type="button"
                          onClick={() => handleCreateNewNode("parent")}
                          className="p-1 text-primary-600 hover:text-primary-700 transition-colors 
                    rounded-full hover:bg-gray-100 flex items-center"
                        >
                          <Plus size={14} />
                          <span className="ml-1 text-sm">new node</span>
                        </button>
                      </div>
                    </div>
                  )}

                {/* Search Results */}
                {searchTerm && potentialTargets.length > 0 && !propTargetId && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="max-h-32 overflow-y-auto border border-gray-300 rounded mt-2"
                  >
                    {potentialTargets.slice(0, 5).map((node) => (
                      <div
                        key={node.id}
                        className={`flex items-center px-2 py-1 text-sm hover:bg-gray-100 transition-colors ${
                          selectedTargetIds.includes(node.id)
                            ? "bg-primary-50"
                            : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedTargetIds.includes(node.id)}
                          onChange={() => handleTargetSelect(node.id)}
                          className="mr-2 h-3 w-3 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span
                          className={
                            selectedTargetIds.includes(node.id)
                              ? "text-primary-700 font-medium"
                              : ""
                          }
                        >
                          {node.title}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Selected Targets Preview */}
              {selectedTargetIds.length > 0 && (
                <div className="text-xs text-gray-600 p-2 bg-gray-50 rounded mt-2">
                  <strong>"{sourceNode?.title}"</strong>{" "}
                  {getRelationshipLabel(type)}{" "}
                  {selectedTargetIds.length > 1
                    ? "multiple nodes"
                    : `"${nodes[selectedTargetIds[0]]?.title}"`}
                  {selectedTargetIds.length > 1 && (
                    <div className="mt-1">
                      Selected:{" "}
                      {selectedTargetIds
                        .map((id) => nodes[id]?.title)
                        .join(", ")}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Always visible Create New Node Buttons */}

          <div className="flex justify-end space-x-1 mt-2">
            <button
              type="button"
              onClick={onCancel}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Cancel (Esc)"
            >
              <X size={14} />
            </button>
            <button
              type="submit"
              disabled={selectedTargetIds.length === 0}
              className="p-1 text-primary-600 hover:text-primary-700 disabled:text-gray-300 transition-colors"
              title="Create Relationship (Enter)"
            >
              <Check size={14} />
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
