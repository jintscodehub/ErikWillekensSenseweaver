import React from "react";
import { useDrag, useDrop } from "react-dnd";
import { motion } from "framer-motion";
import { ChevronRight, ChevronDown, Edit, Trash, Plus } from "lucide-react";
import { useStore } from "../store";

export const NodeItem = ({ node, level, onAddChild, onEdit, onAddDetails }) => {
  const {
    nodes,
    relationships,
    selectedNodeId,
    toggleNodeExpansion,
    deleteNode,
    moveNode,
    setSelectedNodeId,
  } = useStore();

  const [{ isDragging }, drag] = useDrag(() => ({
    type: "NODE",
    item: { id: node.id, type: "NODE" },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: "NODE",
    canDrop: (item) => {
      if (item.id === node.id) return false;
      let currentParent = node.parentId;
      while (currentParent) {
        if (currentParent === item.id) return false;
        currentParent = nodes[currentParent]?.parentId || null;
      }
      return true;
    },
    drop: (item) => {
      moveNode(item.id, node.id);
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop(),
    }),
  }));

  const handleSelect = (e) => {
    e.stopPropagation();
    setSelectedNodeId(selectedNodeId === node.id ? null : node.id);
  };

  const handleAddDetails = (e) => {
    e.stopPropagation();
    const nodeElement = e.currentTarget.closest(".node-item");
    const rect = nodeElement.getBoundingClientRect();
    const containerRect = nodeElement.closest(".mt-2").getBoundingClientRect();
    const targetY =
      rect.bottom -
      containerRect.top +
      nodeElement.closest(".mt-2").scrollTop +
      4;

    const x = rect.right - containerRect.left - 500; // Position to the right
    const y =
      rect.top - containerRect.top + nodeElement.closest(".mt-2").scrollTop;

    if (onAddDetails) {
      onAddDetails(node.id, { x, y });
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    const nodeElement = e.currentTarget.closest(".node-item");
    const rect = nodeElement.getBoundingClientRect();
    const containerRect = nodeElement.closest(".mt-2").getBoundingClientRect();
    const x = rect.left - containerRect.left + level * 24 + 8;
    const y =
      rect.top - containerRect.top + nodeElement.closest(".mt-2").scrollTop;

    if (onEdit) {
      onEdit(node, { x, y });
    }
  };

  const nodeRelationships = Object.values(relationships).filter(
    (rel) => rel.sourceId === node.id || rel.targetId === node.id
  );

  const isSelected = selectedNodeId === node.id;

  const hasChildren =
    Array.isArray(node.children) &&
    node.children.some(
      (childId) => nodes[childId] // confirm the child exists in store
    );

  const backgroundColor =
    isOver && canDrop
      ? "bg-primary-100"
      : isSelected
      ? "bg-primary-50"
      : "bg-white";

  return (
    <div className={`${isDragging ? "opacity-50" : "opacity-100"} node-item`}>
      <motion.div
        ref={(node) => drag(drop(node))}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`mb-1 rounded-md ${backgroundColor} hover:bg-gray-50 cursor-pointer transition-all`}
        id={`node-${node.id}`}
      >
        <div
          className="flex items-center p-2 rounded-md group"
          style={{ paddingLeft: `${level * 16 + 8}px` }}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleNodeExpansion(node.id);
              }}
              className="mr-1 p-1 rounded-full hover:bg-gray-200 transition-colors"
            >
              {node.isExpanded ? (
                <ChevronDown size={16} className="text-gray-500" />
              ) : (
                <ChevronRight size={16} className="text-gray-500" />
              )}
            </button>
          )}

          {!hasChildren && <div className="w-6 h-6"></div>}

          <div
            className="flex-grow font-medium truncate"
            onClick={handleSelect}
          >
            {node.title}
          </div>

          <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleEdit}
              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
              title="Edit node"
            >
              <Edit size={16} className="text-gray-500" />
            </button>

            <button
              onClick={handleAddDetails}
              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
              title="Add Details"
            >
              <Plus size={16} className="text-gray-500" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(node.id);
              }}
              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
              title="Delete node"
            >
              <Trash size={16} className="text-gray-500" />
            </button>
          </div>
        </div>

        {isSelected && nodeRelationships.length > 0 && (
          <div
            className="bg-gray-50 py-1 px-2 mb-1 ml-8 mr-2 rounded text-sm animate-fade-in"
            style={{ marginLeft: `${level * 16 + 24}px` }}
          >
            <div className="text-xs font-medium text-gray-500 mb-1">
              Relationships:
            </div>
            {nodeRelationships.map((rel) => {
              const isSource = rel.sourceId === node.id;
              const otherNodeId = isSource ? rel.targetId : rel.sourceId;
              const otherNode = nodes[otherNodeId];
              if (!otherNode) return null;

              return (
                <div key={rel.id} className="flex items-center text-xs py-1">
                  <span className="mr-1">
                    {isSource ? "This node" : otherNode.title}
                  </span>
                  <span className="text-primary-600 font-medium mx-1">
                    {isSource
                      ? rel.type === "isFoundedBy"
                        ? "is founded by"
                        : rel.type === "isFounderOf"
                        ? "is founder of"
                        : rel.type === "isPartOf"
                        ? "is part of"
                        : rel.type === "contains"
                        ? "contains"
                        : rel.type === "relatesTo"
                        ? "relates to"
                        : rel.type === "dependsOn"
                        ? "depends on"
                        : rel.type === "supports"
                      : "supports"}
                  </span>
                  <span className="ml-1">
                    {isSource ? otherNode.title : "this node"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {node.isExpanded &&
        Array.isArray(node.children) &&
        node.children.some((childId) => nodes[childId]) && (
          <div className="ml-4">
            {node.children.map((childId) => {
              const childNode = nodes[childId];
              if (!childNode) return null;

              return (
                <NodeItem
                  key={childId}
                  node={childNode}
                  level={level + 1}
                  onAddChild={onAddChild}
                  onEdit={onEdit}
                  onAddDetails={onAddDetails}
                />
              );
            })}
          </div>
        )}
    </div>
  );
};
