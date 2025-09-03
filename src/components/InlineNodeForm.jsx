import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Check, X, Plus, ChevronRight, ChevronDown, Trash } from "lucide-react";
import { useStore } from "../store";
import { nanoid } from "nanoid";

import {
  NODE_TYPE_OPTIONS,
  getFlattenedNodeTypeOptions,
} from "../utils/constants";

/**
 * Helper: find a node type definition anywhere in the NODE_TYPE_OPTIONS tree.
 * Returns the node type object (with .children if present) or null.
 */
const findNodeTypeInTree = (value, tree = NODE_TYPE_OPTIONS) => {
  for (const node of tree) {
    if (node.value === value) return node;
    if (node.children) {
      const found = findNodeTypeInTree(value, node.children);
      if (found) return found;
    }
  }
  return null;
};
// Ensure newly added nodes have the UI fields the app expects
const seedNode = (optionOrLabel) => {
  // console.log("optionOrLabel:", optionOrLabel);
  const id = optionOrLabel?.id || nanoid();
  const nodeData = findNodeTypeInTree(
    optionOrLabel.value || optionOrLabel.nodeType
  );
  // console.log("nodeData:", nodeData);
  const label =
    nodeData?.label ||
    (typeof optionOrLabel === "string"
      ? optionOrLabel
      : nodeData?.value ||
        optionOrLabel.label ||
        optionOrLabel.title ||
        "Unnamed");
  return {
    id,
    value: optionOrLabel?.value || label.toLowerCase().replace(/\s+/g, "-"),
    label,
    childNodes: optionOrLabel?.childNodes
      ? optionOrLabel.childNodes.map(seedNode) // recursion fixes nested too
      : [],
  };
};
// 🔁 Reusable recursive subnode renderer (uses path keys like "0-1-2")
const SubNode = ({
  subNode,
  index,
  parentPath = "",
  toggleSubNodeExpansion,
  toggleSubNodeDropdown,
  expandedSubNodes,
  subNodeDropdown,
  customSubNodeValues,
  setCustomSubNodeValues,
  addNestedSubNode,
  addCustomNestedChildNode,
  removeSubNode,
  removeNestedSubNode,
}) => {
  const path = parentPath ? `${parentPath}-${index}` : `${index}`;

  // Use tree search so nested types are found even if type is nested
  const typeDef = findNodeTypeInTree(subNode.value);
  const typeChildren = typeDef?.children || [];
  const canHaveTypeChildren =
    typeChildren.length == 0 || typeChildren.length > 0;

  const loggedRef = useRef(false);
  useEffect(() => {
    if (!loggedRef.current) {
      // console.log("SeedNode: ", seedNode);
      console.log("SubNode: ", subNode);
      loggedRef.current = true;
    }
  }, []);

  return (
    <div className="relative bg-gray-50 rounded text-sm">
      {/* Header: Chevron + label + actions */}
      <div className="flex items-center justify-between px-2 py-1">
        <div className="flex items-center">
          {/* Show chevron only if this node currently has rendered childNodes */}
          {Array.isArray(subNode.childNodes) &&
          subNode.childNodes.length > 0 ? (
            <button
              type="button"
              onClick={() => toggleSubNodeExpansion(path)}
              className="p-1 mr-1 text-gray-600 hover:text-gray-800 transition-colors"
            >
              {expandedSubNodes[path] ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
            </button>
          ) : (
            // alignment placeholder when no chevron
            <span className="w-4 inline-block" />
          )}
          <span>{subNode.label}</span>
        </div>

        <div className="flex items-center">
          {/* Plus (open dropdown) when this type can have children */}
          {canHaveTypeChildren && (
            <button
              type="button"
              onClick={() => toggleSubNodeDropdown(path)}
              className="p-1 mr-1 text-primary-600 hover:text-primary-700 transition-colors rounded-full hover:bg-gray-100"
              title={`Add child to ${subNode.label}`}
            >
              <Plus size={14} />
            </button>
          )}

          {/* Remove */}
          <button
            type="button"
            onClick={() => removeSubNode(path)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Remove"
          >
            <Trash size={14} />
          </button>
        </div>
      </div>

      {/* SubNode Dropdown */}
      {subNodeDropdown[path] && (
        <div className="absolute z-30 mt-1 w-64 bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
          <div className="flex items-center justify-between px-2 py-1 border-b border-gray-200">
            <div className="text-xs font-medium text-gray-500">
              What is this space/node?
            </div>
            <button
              type="button"
              onClick={() => toggleSubNodeDropdown(path, false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Close"
            >
              ×
            </button>
          </div>

          <div className="p-2">
            {/* Predefined children options (based on typeDef.children) */}
            {typeChildren.map((option) => (
              <div
                key={option.value}
                className="flex items-center justify-between py-1"
              >
                <span className="text-sm">{option.label}</span>
                <button
                  type="button"
                  onClick={() => addNestedSubNode(path, option)}
                  className="p-1 text-primary-600 hover:text-primary-700 transition-colors rounded-full hover:bg-gray-100"
                  title={`Add ${option.label}`}
                >
                  <Plus size={14} />
                </button>
              </div>
            ))}

            {/* Custom input */}
            <div className="flex items-center justify-between py-1 mt-2">
              <div className="flex-1 flex items-center">
                <input
                  type="text"
                  value={customSubNodeValues[path] || ""}
                  onChange={(e) =>
                    setCustomSubNodeValues((prev) => ({
                      ...prev,
                      [path]: e.target.value,
                    }))
                  }
                  placeholder="Custom..."
                  className="w-full text-sm px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-primary-500"
                />
                <button
                  type="button"
                  onClick={() => addCustomNestedChildNode(path)}
                  disabled={!customSubNodeValues[path]?.trim()}
                  className="p-1 ml-1 text-primary-600 hover:text-primary-700 disabled:text-gray-300 transition-colors rounded-full hover:bg-gray-100"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Children recursion */}
      {Array.isArray(subNode.childNodes) &&
        subNode.childNodes.length > 0 &&
        expandedSubNodes[path] && (
          <div className="ml-6 mt-1 border-l-2 border-gray-200 pl-2 pb-2">
            {subNode.childNodes.map((nestedChild, childIndex) => (
              <SubNode
                key={childIndex}
                subNode={nestedChild}
                index={childIndex}
                parentPath={path}
                toggleSubNodeExpansion={toggleSubNodeExpansion}
                toggleSubNodeDropdown={toggleSubNodeDropdown}
                expandedSubNodes={expandedSubNodes}
                subNodeDropdown={subNodeDropdown}
                customSubNodeValues={customSubNodeValues}
                setCustomSubNodeValues={setCustomSubNodeValues}
                addNestedSubNode={addNestedSubNode}
                addCustomNestedChildNode={addCustomNestedChildNode}
                removeSubNode={removeNestedSubNode}
                removeNestedSubNode={removeNestedSubNode}
              />
            ))}
          </div>
        )}
    </div>
  );
};
// const seedNode = (optionOrLabel) => {
//   const id = optionOrLabel?.id || nanoid();
//   if (typeof optionOrLabel === "string") {
//     const label = optionOrLabel.trim();
//     return {
//       id,
//       value: label.toLowerCase().replace(/\s+/g, "-"),
//       label,
//       childNodes: [],
//     };
//   }
//   // option object
//   return {
//     id,
//     value: optionOrLabel.value,
//     label: optionOrLabel.label,
//     childNodes: optionOrLabel.childNodes || [],
//   };
// };

export const InlineNodeForm = ({
  position,
  parentId,
  level,
  node,
  onSubmit,
  onCancel,
}) => {
  const { nodes } = useStore();
  const [title, setTitle] = useState(node?.title || "");
  const [nodeType, setNodeType] = useState(node?.nodeType || "");
  const [showFullForm, setShowFullForm] = useState(!!node || false);
  const [showNodeTypeDropdown, setShowNodeTypeDropdown] = useState(false);
  // top-level nodes stored as seeded shapes (see addSubNode below)
  const [addedSubNodes, setAddedSubNodes] = useState(
    node?.childNodes ? node.childNodes.map(seedNode) : []
  );
  // maps keyed by path strings like "0" or "0-1" or "0-1-2"
  const [expandedSubNodes, setExpandedSubNodes] = useState({});
  const [subNodeDropdown, setSubNodeDropdown] = useState({});
  const [customSubNodeValues, setCustomSubNodeValues] = useState({});
  const [customSubNodeValue, setCustomSubNodeValue] = useState("");
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const loggedRef = useRef(false);
  useEffect(() => {
    if (!loggedRef.current) {
      // console.log("SeedNode: ", seedNode);
      console.log("Passed node from NodeItem via Edit: ", node);
      loggedRef.current = true;
    }
  }, []);
  // ---- Path-based toggle helpers ----
  const toggleSubNodeExpansion = (path) => {
    setExpandedSubNodes((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const toggleSubNodeDropdown = (path, force) => {
    setSubNodeDropdown((prev) => ({
      ...prev,
      [path]: typeof force === "boolean" ? force : !prev[path],
    }));
  };

  // Add top-level subnode (from flattened list or custom input)
  const addSubNode = (option) => {
    const seeded = {
      ...seedNode(option),
      // no local UI flags are strictly necessary here because we store Dropdown/expanded maps separately
    };
    setAddedSubNodes((prev) => [...prev, seeded]);
    setShowNodeTypeDropdown(false);
  };

  const addCustomSubNode = () => {
    if (!customSubNodeValue.trim()) return;
    const seeded = seedNode(customSubNodeValue);
    setAddedSubNodes((prev) => [...prev, seeded]);
    setCustomSubNodeValue("");
    setShowNodeTypeDropdown(false);
  };

  // Add nested child to node at path (path like "0" or "0-1" or "0-1-2")
  const addNestedSubNode = (path, childOption) => {
    const indices = path.split("-").map(Number);
    setAddedSubNodes((prev) => {
      const updated = JSON.parse(JSON.stringify(prev)); // deep clone
      // Navigate to the node object at the path
      let nodeRef = null;
      for (let i = 0; i < indices.length; i++) {
        nodeRef =
          i === 0 ? updated[indices[i]] : nodeRef.childNodes[indices[i]];
      }
      if (!nodeRef.childNodes) nodeRef.childNodes = [];
      // Seed the child so it has childNodes when needed later
      const seededChild = seedNode(childOption);
      nodeRef.childNodes.push(seededChild);
      return updated;
    });

    // close dropdown and expand parent
    toggleSubNodeDropdown(path, false);
    setExpandedSubNodes((prev) => ({ ...prev, [path]: true }));
  };

  // Add custom nested child value at path
  const addCustomNestedChildNode = (path) => {
    const customValue = customSubNodeValues[path];
    if (!customValue?.trim()) return;
    addNestedSubNode(path, {
      value: customValue.toLowerCase().replace(/\s+/g, "-"),
      label: customValue,
    });
    // clear custom field for the path
    setCustomSubNodeValues((prev) => ({ ...prev, [path]: "" }));
    toggleSubNodeDropdown(path, false);
  };

  // Remove node at path (handles top-level and deeper)
  const removeSubNode = (path) => {
    const indices = path.split("-").map(Number);
    setAddedSubNodes((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      if (indices.length === 1) {
        updated.splice(indices[0], 1);
        return updated;
      }
      // find parent
      let parent = updated[indices[0]];
      for (let i = 1; i < indices.length - 1; i++) {
        parent = parent.childNodes[indices[i]];
      }
      parent.childNodes.splice(indices[indices.length - 1], 1);
      return updated;
    });
  };

  // alias (keeps your original naming)
  const removeNestedSubNode = removeSubNode;

  // ---- form handlers ----
  const handleTitleChange = (e) => {
    const title = e.target.value;
    setTitle(title);
    if (title.trim() && !node && !showFullForm) {
      setShowFullForm(true);
    } else if (!title) {
      setShowFullForm(false);
    }
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (title.trim()) {
        handleSubmit(e);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit({
      id: node?.id,
      title,
      // nodeDescription: nodeDescription.trim() ? nodeDescription : undefined,
      nodeType: nodeType || undefined,
      // isNodeType,
      parentId: parentId || null,
      childNodes: addedSubNodes.length > 0 ? addedSubNodes : undefined,
    });
  };

  // Root dropdown outside-click close (keeps your original behavior)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNodeTypeDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const parentNode = parentId ? nodes[parentId] : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute z-20"
      style={{ left: position.x, top: position.y, minWidth: "350px" }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white rounded-lg shadow-lg border-2 border-primary-200 p-3">
        <div className="flex items-center justify-between">
          {node ? (
            <div className="mb-2 text-xs text-gray-500">
              Editing:{" "}
              <span className="font-medium text-gray-700">"{node.title}"</span>
            </div>
          ) : parentNode ? (
            <div className="mb-2 text-xs text-gray-500">
              Adding child to:{" "}
              <span className="font-medium text-gray-700">
                "{parentNode.title}"
              </span>
            </div>
          ) : (
            <div className="block text-sm font-medium text-gray-700 mb-1">
              Create Your Node (Main Space)
            </div>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors hover:bg-red-100"
          >
            <X size={14} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-2">
          {/* Title Input */}
          <div className="relative">
            <label className="block text-sm font-normal text-gray-400 mb-1">
              Title:
            </label>

            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={handleTitleChange}
              onKeyDown={handleKeyDown}
              className="w-full px-2 py-1 text-sm border-0 border-b border-gray-300 focus:outline-none focus:border-primary-500 bg-transparent"
              placeholder={
                node
                  ? "Edit title..."
                  : parentNode
                  ? "Child node title..."
                  : "Name your space/node"
              }
              autoComplete="off"
            />
            {/* Root dropdown */}
            {showNodeTypeDropdown && (
              <div
                ref={dropdownRef}
                className="absolute z-30 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-y-auto"
              >
                <div className="p-2">
                  <div className="text-xs font-medium text-gray-500 mb-2">
                    What is this space/node?
                  </div>

                  {getFlattenedNodeTypeOptions().map((option) => {
                    const hasChildrenArray = NODE_TYPE_OPTIONS.find(
                      (nodetype) => nodetype.value === option.value
                    )?.children;
                    return (
                      <div
                        key={option.value}
                        className="flex items-center justify-between py-1"
                      >
                        <span className="text-sm">
                          {hasChildrenArray
                            ? `:: ${option.label}`
                            : option.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => addSubNode(option)}
                          className="p-1 text-primary-600 hover:text-primary-700 transition-colors rounded-full hover:bg-gray-100"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    );
                  })}

                  {/* Custom */}
                  <div className="flex items-center justify-between py-1 mt-2">
                    <div className="flex-1 flex items-center">
                      <input
                        type="text"
                        value={customSubNodeValue}
                        onChange={(e) => setCustomSubNodeValue(e.target.value)}
                        placeholder="Custom..."
                        className="w-full text-sm px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-primary-500"
                      />
                      <button
                        type="button"
                        onClick={addCustomSubNode}
                        disabled={!customSubNodeValue.trim()}
                        className="p-1 ml-1 text-primary-600 hover:text-primary-700 disabled:text-gray-300 transition-colors rounded-full hover:bg-gray-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          {showFullForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-2"
            >
              {/* Subnodes */}
              {addedSubNodes.length > 0 && (
                <div className="mt-2">
                  <div className="space-y-1">
                    {addedSubNodes.map((subNode, index) => (
                      <SubNode
                        key={index}
                        subNode={subNode}
                        index={index}
                        toggleSubNodeExpansion={toggleSubNodeExpansion}
                        toggleSubNodeDropdown={toggleSubNodeDropdown}
                        expandedSubNodes={expandedSubNodes}
                        subNodeDropdown={subNodeDropdown}
                        customSubNodeValues={customSubNodeValues}
                        setCustomSubNodeValues={setCustomSubNodeValues}
                        addNestedSubNode={addNestedSubNode}
                        addCustomNestedChildNode={addCustomNestedChildNode}
                        removeSubNode={removeSubNode}
                        removeNestedSubNode={removeNestedSubNode}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Add Subnode Button + Form Actions */}

              <div className="flex items-center justify-between mt-3 mb-2">
                {node ? (
                  <div></div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setShowNodeTypeDropdown(!showNodeTypeDropdown)
                    }
                    className="p-1 text-primary-600 hover:text-primary-700 transition-colors 
                    rounded-full hover:bg-gray-100 flex items-center"
                  >
                    <Plus size={14} />
                    <span className="ml-1 text-sm">
                      Add a Subspace (Subnode)
                    </span>
                  </button>
                )}
                <div className="flex space-x-1">
                  <button
                    type="submit"
                    disabled={!title.trim()}
                    className="p-1 text-primary-600 hover:bg-gray-100 hover:text-primary-700 disabled:text-gray-300 transition-colors"
                  >
                    <Check size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {!showFullForm && !node && !title.trim() && (
            <div className="text-xs text-gray-400 mt-1">
              Type to continue • or press Esc to cancel.
            </div>
          )}
        </form>
      </div>
    </motion.div>
  );
};
